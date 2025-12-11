import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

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

interface HumanTestCaseInputProps {
  onHumanCasesUpdate: (cases: TestCase[]) => void;
  initialCases?: TestCase[];
}

const HumanTestCaseInput: React.FC<HumanTestCaseInputProps> = ({ onHumanCasesUpdate, initialCases = [] }) => {
  const [cases, setCases] = useState<TestCase[]>(initialCases);
  const [editingCase, setEditingCase] = useState<TestCase | null>(null);
  
  // 添加新测试用例
  const handleAddCase = () => {
      const newCase: TestCase = {
        id: Date.now(),
        module: '',
        title: '',
        priority: '中',
        status: '未执行',
        description: '',
        expectedResult: '',
        precondition: '',
        steps: []
      };
    setEditingCase(newCase);
  };
  
  // 保存测试用例
  const handleSaveCase = () => {
    if (!editingCase) return;
    
      if (!editingCase.module || !editingCase.title || !editingCase.description || !editingCase.expectedResult) {
        toast.error('请填写完整的测试用例信息（模块、标题、描述和预期结果为必填项）');
        return;
      }
    
    const updatedCases = [...cases];
    const index = updatedCases.findIndex(c => c.id === editingCase.id);
    
    if (index >= 0) {
      updatedCases[index] = editingCase;
    } else {
      updatedCases.push(editingCase);
    }
    
    setCases(updatedCases);
    onHumanCasesUpdate(updatedCases);
    setEditingCase(null);
    toast.success('测试用例保存成功');
  };
  
  // 删除测试用例
  const handleDeleteCase = (id: number) => {
    const updatedCases = cases.filter(c => c.id !== id);
    setCases(updatedCases);
    onHumanCasesUpdate(updatedCases);
    toast.success('测试用例删除成功');
  };
  
  // 编辑测试用例
  const handleEditCase = (testCase: TestCase) => {
    setEditingCase({ ...testCase });
  };
  
  // 取消编辑
  const handleCancelEdit = () => {
    setEditingCase(null);
  };
  
  // 处理输入变化
  const handleInputChange = (field: keyof TestCase, value: string) => {
    if (!editingCase) return;
    
    setEditingCase({
      ...editingCase,
      [field]: value
    });
  };
  
  // 批量导入测试用例
  const handleBulkImport = () => {
      const sampleCases = [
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
    
    const updatedCases = [...cases, ...sampleCases];
    setCases(updatedCases);
    onHumanCasesUpdate(updatedCases);
    toast.success('批量导入测试用例成功');
  };
  
  return (
    <div className="space-y-6">
      {/* 操作按钮 - 更商业化的设计 */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium flex items-center">
          <i className="fa-solid fa-pen-to-square mr-2 text-indigo-500"></i>
          人工测试用例
        </h3>
        <div className="flex space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBulkImport}
            className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-all duration-300 flex items-center shadow-sm"
          >
            <i className="fa-solid fa-file-import mr-2"></i>
            批量导入
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddCase}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all duration-300 flex items-center shadow-md"
          >
            <i className="fa-solid fa-plus mr-2"></i>
            添加用例
          </motion.button>
        </div>
      </div>
      
      {/* 编辑表单 */}
      {editingCase && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="p-4 rounded-12 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
        >
          <h4 className="text-md font-medium mb-4">{editingCase.id in cases ? '编辑测试用例' : '添加新测试用例'}</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">模块</label>
              <input
                type="text"
                value={editingCase.module}
                onChange={(e) => handleInputChange('module', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                placeholder="输入测试模块名称"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">测试项</label>
              <input
                type="text"
                value={editingCase.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                placeholder="输入测试项标题"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">优先级</label>
              <select
                value={editingCase.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
              >
                <option value="高">高</option>
                <option value="中">中</option>
                <option value="低">低</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">状态</label>
              <select
                value={editingCase.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
              >
                <option value="未执行">未执行</option>
                <option value="通过">通过</option>
                <option value="失败">失败</option>
              </select>
            </div>
          </div>
          
          {/* 新增的前置条件字段 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">前置条件</label>
            <textarea
              value={editingCase.precondition}
              onChange={(e) => handleInputChange('precondition', e.target.value)}
              className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 min-h-[60px]"
              placeholder="输入测试用例的前置条件（可选）"
            />
          </div>
          
          {/* 新增的操作步骤字段 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">操作步骤</label>
            <div className="flex flex-col space-y-2">
              {editingCase.steps.map((step, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <span className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-sm text-gray-600 dark:text-gray-300">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => {
                      const newSteps = [...editingCase.steps];
                      newSteps[index] = e.target.value;
                      setEditingCase({
                        ...editingCase,
                        steps: newSteps
                      });
                    }}
                    className="flex-1 p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                    placeholder={`步骤 ${index + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const newSteps = editingCase.steps.filter((_, i) => i !== index);
                      setEditingCase({
                        ...editingCase,
                        steps: newSteps
                      });
                    }}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  setEditingCase({
                    ...editingCase,
                    steps: [...editingCase.steps, '']
                  });
                }}
                className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <i className="fa-solid fa-plus mr-1"></i> 添加步骤
              </button>
            </div>
          </div>
          
          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">描述</label>
              <textarea
                value={editingCase.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 min-h-[80px]"
                placeholder="输入测试用例描述"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">预期结果</label>
              <textarea
                value={editingCase.expectedResult}
                onChange={(e) => handleInputChange('expectedResult', e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 min-h-[80px]"
                placeholder="输入预期结果"
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleCancelEdit}
              className="px-4 py-2 rounded-12 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200"
            >
              取消
            </button>
            
            <button
              onClick={handleSaveCase}
              className="px-4 py-2 rounded-12 bg-indigo-600 hover:bg-indigo-700 text-white transition-colors duration-200"
            >
              保存
            </button>
          </div>
        </motion.div>
      )}
      
      {/* 测试用例列表 */}
      {cases.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">模块</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">测试项</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">优先级</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">状态</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((testCase) => (
                <motion.tr
                  key={testCase.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0 }}
                  className="hover:bg-gray-100 dark:hover:bg-gray-700/70 transition-colors duration-150"
                >
                  <td className="px-4 py-3 text-sm border-b dark:border-gray-700">{testCase.module}</td>
                  <td className="px-4 py-3 text-sm border-b dark:border-gray-700 font-medium">{testCase.title}</td>
                  <td className="px-4 py-3 text-sm border-b dark:border-gray-700">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      testCase.priority === '高' 
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' 
                        : testCase.priority === '中'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                          : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    }`}>
                      {testCase.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm border-b dark:border-gray-700">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      testCase.status === '未执行' 
                        ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' 
                        : testCase.status === '通过'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    }`}>
                      {testCase.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm border-b dark:border-gray-700">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditCase(testCase)}
                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
                      >
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>
                      <button
                        onClick={() => handleDeleteCase(testCase.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-8 text-center">
          <i className="fa-solid fa-file-circle-exclamation text-4xl text-gray-400 mb-4"></i>
          <p className="text-gray-500 dark:text-gray-400">暂无人工测试用例，请点击"添加用例"或"批量导入"按钮添加</p>
        </div>
      )}
    </div>
  );
};

export default HumanTestCaseInput;