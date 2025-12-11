import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PrdInput from '@/components/PrdInput';
import TestCaseViewer from '@/components/TestCaseViewer';
import { Empty } from '@/components/Empty';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';
import HumanTestCaseInput from '@/components/HumanTestCaseInput';
import { usePrdProcessor } from '@/hooks/usePrdProcessor';
import ApiKeyInput from '@/components/ApiKeyInput';

// 定义测试用例类型
interface TestCase {
  id: number;
  module: string;
  title: string;
  priority: string;
  status: string;
  description: string;
  expectedResult: string;
  precondition: string;
  steps: string[];
}

// 模拟人工测试用例数据
const mockHumanTestCases: TestCase[] = [
  {
    "id": Date.now() + 1,
    "module": "获取文档纯文本内容",
    "title": "正常获取文档纯文本（默认lang参数）",
    "priority": "高",
    "status": "未执行",
    "description": "使用合法token、有效document_id，不指定lang参数，调用接口获取文档纯文本",
    "expectedResult": "返回HTTP 200状态码，code为0，msg为\"success\"，data.content包含文档纯文本内容",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id为27字符的有效标识；3. 文档未被删除且结构合法",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "不添加查询参数lang",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 2,
    "module": "获取文档纯文本内容",
    "title": "指定lang参数为1获取英文@用户名称",
    "priority": "中",
    "status": "未执行",
    "description": "使用合法token、有效document_id，指定lang=1，获取包含英文@用户名称的文档纯文本",
    "expectedResult": "返回HTTP 200状态码，code为0，msg为\"success\"，data.content中@用户显示英文名称（如@Min Zhang）",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id有效且文档包含@用户内容；3. 文档结构合法",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "查询参数添加lang=1",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 3,
    "module": "获取文档纯文本内容",
    "title": "document_id长度非法（不足27字符）",
    "priority": "高",
    "status": "未执行",
    "description": "使用合法token，传入长度小于27字符的document_id，调用接口",
    "expectedResult": "返回HTTP 400状态码，code为1770001，msg为\"invalid param\"",
    "precondition": "调用身份已开通文档阅读权限",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabc/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 4,
    "module": "获取文档纯文本内容",
    "title": "lang参数为不支持的2（默认返回中文名称）",
    "priority": "中",
    "status": "未执行",
    "description": "使用合法token、有效document_id，指定lang=2（暂不支持），调用接口",
    "expectedResult": "返回HTTP 200状态码，code为0，msg为\"success\"，@用户显示默认中文名称（如@张敏）",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id有效且文档包含@用户内容",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "查询参数添加lang=2",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 5,
    "module": "获取文档纯文本内容",
    "title": "token无效（未携带或非法）",
    "priority": "高",
    "status": "未执行",
    "description": "不携带Authorization头或携带非法token，调用接口",
    "expectedResult": "返回HTTP 403或400状态码，提示权限验证失败",
    "precondition": "document_id为有效标识",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头不添加Authorization或添加无效值：Bearer invalid_token_123",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 6,
    "module": "获取文档纯文本内容",
    "title": "调用身份无文档阅读权限",
    "priority": "高",
    "status": "未执行",
    "description": "使用未开通文档阅读权限的token，调用接口",
    "expectedResult": "返回HTTP 403状态码，code为1770032，msg为\"forbidden\"",
    "precondition": "1. token合法有效；2. document_id为有效标识；3. 调用身份未被授予docx:document或docx:document:readonly权限",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加无文档权限的合法token：Bearer u-7f1bcd13fc57d46bac21793a18e561",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 7,
    "module": "获取文档纯文本内容",
    "title": "document_id不存在（文档已删除）",
    "priority": "高",
    "status": "未执行",
    "description": "使用合法token，传入已删除文档的document_id，调用接口",
    "expectedResult": "返回HTTP 404状态码，code为1770002，msg为\"not found\"",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id为27字符但对应文档已删除",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabced/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 8,
    "module": "获取文档纯文本内容",
    "title": "文档纯文本大小超过限制",
    "priority": "中",
    "status": "未执行",
    "description": "使用合法token，传入纯文本内容超上限的文档document_id，调用接口",
    "expectedResult": "返回HTTP 400状态码，code为1770033，msg为\"raw content size exceed limited\"",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id有效；3. 文档纯文本大小超过接口限制",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "发送请求并接收响应"
    ]
  },
  {
    "id": Date.now() + 9,
    "module": "获取文档纯文本内容",
    "title": "接口调用频率超限（每秒超过5次）",
    "priority": "高",
    "status": "未执行",
    "description": "单个应用1秒内发送6次调用请求，触发频控限制",
    "expectedResult": "第6次请求返回HTTP 400状态码，code为99991400，提示频率超限",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id有效",
    "steps": [
      "构造合法GET请求（含有效token和document_id）",
      "1秒内连续发送6次该请求",
      "记录每次请求的响应结果"
    ]
  },
  {
    "id": Date.now() + 10,
    "module": "获取文档纯文本内容",
    "title": "文档Block数量超上限",
    "priority": "中",
    "status": "未执行",
    "description": "使用合法token，传入Block数量超上限的文档document_id，调用接口",
    "expectedResult": "返回HTTP 400状态码，code为1770004，msg为\"too many blocks in document\"",
    "precondition": "1. 调用身份已开通文档阅读权限；2. document_id有效；3. 文档Block数量超过接口限制",
    "steps": [
      "构造GET请求，URL为https://open.feishu.cn/open-apis/docx/v1/documents/doxbcmEtbFrbbq10nPNu8gabcef/raw_content",
      "请求头添加Authorization: Bearer u-7f1bcd13fc57d46bac21793a18e560",
      "发送请求并接收响应"
    ]
  }
  ];

const Home: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [apiKey, setApiKey] = useState<string>('');
  const { isProcessing, processPrd, parseFeishuLink, processedResult } = usePrdProcessor(apiKey);
  const [prdContent, setPrdContent] = useState<string>('');
  const [humanTestCases, setHumanTestCases] = useState<TestCase[]>(mockHumanTestCases);
  const [activeTab, setActiveTab] = useState<'preview' | 'humanCases'>('humanCases'); // 控制上方区域的选项卡
  
  // 从本地存储加载API Key
  useEffect(() => {
    const savedApiKey = localStorage.getItem('qwen_api_key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
    console.log('PRD智能测试用例平台初始化完成，集成通义千问API');
  }, []);
  
  // 保存API Key到本地存储
  useEffect(() => {
    if (apiKey) {
      localStorage.setItem('qwen_api_key', apiKey);
    }
  }, [apiKey]);
  
  // 处理PRD内容提交
  const handlePrdSubmit = async (content: string) => {
    if (!content.trim()) {
      toast.error('请输入有效的PRD内容');
      return;
    }
    
    setPrdContent(content);
    const result = await processPrd(content);
    
    if (result) {
      toast.success('测试用例生成成功');
    }
  };
  
  // 处理飞书文档链接提交
  const handleFeishuLinkSubmit = async (link: string) => {
    if (!link.trim()) {
      toast.error('请输入有效的飞书文档链接');
      return;
    }
    
    try {
      setPrdContent('');
      const content = await parseFeishuLink(link);
      setPrdContent(content);
      toast.success('飞书文档内容获取成功');
    } catch (error) {
      toast.error('获取飞书文档内容失败');
    }
  };
  
  // 处理人工测试用例更新
  const handleHumanCasesUpdate = (cases: TestCase[]) => {
    setHumanTestCases(cases);
  };

  return (
    <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'bg-gradient-to-br from-gray-900 to-gray-800 text-white' : 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-900'}`}>
      {/* 顶部导航 - 更商业化的设计 */}
      <header className={`sticky top-0 z-20 ${theme === 'dark' ? 'bg-gray-800/80' : 'bg-white/80'} backdrop-blur-md border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} shadow-sm transition-all duration-300`}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <motion.h1 
            className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <i className="fa-solid fa-vial-circle-check mr-2"></i>
            PRD智能测试用例平台
          </motion.h1>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-full ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-all duration-300 shadow-sm hover:shadow-md`}
              aria-label={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
            >
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} transition-all duration-300`}></i>
            </button>
            
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`py-1 px-4 rounded-full text-sm font-medium flex items-center ${
                theme === 'dark' 
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' 
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
              }`}
            >
              <i className="fa-solid fa-rocket mr-1"></i> 
              企业版
            </motion.div>
          </div>
        </div>
      </header>

      {/* 主内容区 - 优化布局，将测试用例展示区移至下方 */}
      <main className="flex-grow container mx-auto px-4 py-6">
        <motion.div 
          className="max-w-7xl mx-auto space-y-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* API Key配置区域 */}
          <ApiKeyInput 
            onApiKeyChange={setApiKey} 
            currentApiKey={apiKey} 
          />
          
          {/* 大屏幕：上方两列布局（PRD输入和人工用例） */}
          <div className="hidden lg:grid grid-cols-2 gap-6">
            {/* 左侧：PRD输入区域 */}
            <motion.div 
              className={`rounded-16 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} overflow-hidden flex flex-col h-[450px] border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="p-4 border-b dark:border-gray-700 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
                <h2 className="text-lg font-semibold flex items-center">
                  <i className="fa-solid fa-file-lines mr-2 text-indigo-500"></i>
                  PRD内容输入
                </h2>
              </div>
              <div className="p-4 overflow-auto flex-grow">
                <PrdInput 
                  onPrdSubmit={handlePrdSubmit}
                  onFeishuLinkSubmit={handleFeishuLinkSubmit}
                  isProcessing={isProcessing}
                />
              </div>
            </motion.div>
            
            {/* 右侧：PRD预览和人工用例输入 */}
            <motion.div 
              className={`rounded-16 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} overflow-hidden flex flex-col h-[450px] border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* 选项卡切换预览和人工用例 */}
              <div className="border-b dark:border-gray-700 flex bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
                <button
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-300 ${
                    activeTab === 'preview' 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => setActiveTab('preview')}
                >
                  <i className="fa-solid fa-file-lines mr-1"></i> PRD预览
                </button>
                <button
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-300 ${
                    activeTab === 'humanCases' 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => setActiveTab('humanCases')}
                >
                  <i className="fa-solid fa-pen-to-square mr-1"></i> 人工用例
                </button>
              </div>
              
              <div className="p-4 overflow-auto flex-grow">
                {activeTab === 'preview' && prdContent ? (
                  <div>
                    <h3 className="text-md font-medium mb-3 flex items-center">
                      <i className="fa-solid fa-file-alt mr-2 text-indigo-500"></i>
                      PRD内容预览
                    </h3>
                    <div className={`p-3 rounded-12 overflow-auto max-h-[320px] ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} shadow-inner`}>
                      <pre className="whitespace-pre-wrap font-mono text-sm">{prdContent}</pre>
                    </div>
                  </div>
                ) : (
                  <HumanTestCaseInput 
                    onHumanCasesUpdate={handleHumanCasesUpdate} 
                    initialCases={humanTestCases}
                  />
                )}
              </div>
            </motion.div>
          </div>
          
          {/* 小屏幕：分页显示 - 上方是PRD输入/人工用例切换 */}
          <div className="lg:hidden">
            <div className="flex rounded-9999 bg-gray-100 dark:bg-gray-700 p-1 mb-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-2 px-4 rounded-9999 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'preview'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                onClick={() => setActiveTab('preview')}
              >
                <i className="fa-solid fa-file-lines mr-2"></i>PRD输入
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-2 px-4 rounded-9999 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'humanCases'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                onClick={() => setActiveTab('humanCases')}
              >
                <i className="fa-solid fa-pen-to-square mr-2"></i>人工用例
              </motion.button>
            </div>
            
            {/* 小屏幕内容区 */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`rounded-16 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} p-4 border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'} mb-6`}
            >
              {activeTab === 'preview' ? (
                <PrdInput 
                  onPrdSubmit={handlePrdSubmit}
                  onFeishuLinkSubmit={handleFeishuLinkSubmit}
                  isProcessing={isProcessing}
                />
              ) : (
                <HumanTestCaseInput 
                  onHumanCasesUpdate={handleHumanCasesUpdate} 
                  initialCases={humanTestCases}
                />
              )}
            </motion.div>
          </div>
          
          {/* 测试用例结果展示区 - 位于页面下方，拥有更大显示空间 */}
          <motion.div 
            className={`rounded-16 shadow-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} overflow-hidden border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="p-4 border-b dark:border-gray-700 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
              <h2 className="text-lg font-semibold flex items-center">
                <i className="fa-solid fa-vial mr-2 text-indigo-500"></i>
                测试用例结果
              </h2>
            </div>
            <div className="p-4 overflow-auto min-h-[400px] max-h-[600px]">
              {processedResult ? (
                <TestCaseViewer 
                  testCases={processedResult.testCases} 
                  mindMap={processedResult.mindMap} 
                  humanCases={humanTestCases}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-center">
                  {prdContent ? (
                    <>
                      <motion.div
                        animate={{ 
                          scale: [1, 1.05, 1],
                          rotate: [0, 1, 0, -1, 0]
                        }}
                        transition={{ 
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <i className="fa-solid fa-lightbulb text-5xl text-yellow-500 mb-4"></i>
                      </motion.div>
                      <h3 className="text-lg font-medium mb-2">准备好生成测试用例了吗？</h3>
                      <p className="mb-4 text-gray-500 dark:text-gray-400">点击上方的"生成测试用例"按钮，我们将使用通义千问API为您的PRD文档自动生成全面的测试用例。</p>
                    </>
                  ) : (
                    <Empty />
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* 页脚 - 更商业化的设计 */}
      <footer className={`py-3 ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center items-center space-x-4 mb-2">
            <motion.a 
              href="#" 
              whileHover={{ scale: 1.1 }} 
              className="text-gray-500 hover:text-indigo-500 transition-colors duration-200"
            >
              <i className="fa-brands fa-github text-xl"></i>
            </motion.a>
            <motion.a 
              href="#" 
              whileHover={{ scale: 1.1 }} 
              className="text-gray-500 hover:text-indigo-500 transition-colors duration-200"
            >
              <i className="fa-brands fa-twitter text-xl"></i>
            </motion.a>
            <motion.a 
              href="#" 
              whileHover={{ scale: 1.1 }} 
              className="text-gray-500 hover:text-indigo-500 transition-colors duration-200"
            >
              <i className="fa-brands fa-linkedin text-xl"></i>
            </motion.a>
          </div>
          <p className="text-sm">© 2025 PRD智能测试用例平台 | 基于通义千问大模型技术</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;