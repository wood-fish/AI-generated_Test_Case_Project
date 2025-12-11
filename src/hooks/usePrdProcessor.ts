import { useState } from 'react';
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

interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

interface ProcessedResult {
  testCases: TestCase[];
  mindMap: MindMapNode;
}

export function usePrdProcessor(apiKey: string) {
  // 初始化时提供默认的模拟数据，确保组件始终能正常显示内容
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedResult, setProcessedResult] = useState<ProcessedResult | null>(null);
  
  // 处理PRD内容并生成测试用例
  const processPrd = async (prdContent: string): Promise<ProcessedResult | null> => {
    if (!prdContent.trim()) {
      toast.error('PRD内容不能为空');
      return null;
    }
    
    if (!apiKey.trim()) {
      toast.error('请先配置通义千问API Key');
      return null;
    }
    
    setIsProcessing(true);
    toast.info('正在调用通义千问API生成测试用例，请稍候...');
    
    try {
      // 调用通义千问API
      const response = await fetch('/dashscope/api/v1/services/aigc/text-generation/generation', {  //https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'qwen-plus', // 使用通义千问的免费模型
          input: {//`基于PRD生成测试用例，格式要求：用例id-模块-标题-前置条件-操作步骤-测试项-优先级-预期结果，至少25条。
            prompt:  `你现在是专业的测试用例设计工程师，需基于提供的 PRD 文档，严格按照指定格式生成至少 25 条完整、规范、丰富的测试用例。要求如下：
1.覆盖核心功能、边界场景、异常场景、兼容性场景（若涉及多端 / 多版本）、数据校验场景，确保用例无重复且覆盖 PRD 全部核心需求；
2.标题简洁明确，包含 “校验点”（如 “未提供Authorization请求头调用接口”）；
3.前置条件需明确执行用例的前提（如 “文档已被删除”“已获取合法access_token”）；
4.操作步骤按顺序编写，每步仅描述一个具体操作，逻辑连贯可复现；
5.测试项明确该用例需校验的核心点（如 “登录功能可用性”“手机号格式校验规则”“异常网络下的报错提示”）；
6.优先级按 “高”、“中”、“低” 划分，最好在三个优先级上都有测试用例；
7.避免模糊表述，所有字段需填写完整，不可出现 “根据实际情况”“略” 等占位符，异常场景需包含各类可能的错误输入（如空值、非法字符、超出限制长度、特殊符号等）。   
PRD内容：${prdContent}

请严格按照以下格式输出JSON数组：
[
  {
    "id": 数字,
    “module”: "模块",
    "title": "标题",
    "precondition": "前置条件",
    "steps": ["步骤1", "步骤2", ...],
    "testItem": "测试项",
    "priority": "优先级",
    "expectedResult": "预期结果"
  }
]

只需要输出JSON，不要包含其他任何说明文字。`
          },
          parameters: {
            max_tokens: 4096,
            temperature: 0.7
          }
        })
      });
      
      if (!response.ok) {
        throw new Error(`API调用失败: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // 解析API返回的测试用例
      if (data.output && data.output.text) {
        // 尝试提取JSON内容
        const text = data.output.text;
        let testCases: any[] = [];
        
        try {
          // 尝试直接解析
          testCases = JSON.parse(text);
          
          // 处理返回的测试用例数据
          const result = formatTestCases(testCases);
          setProcessedResult(result);
          toast.success('测试用例生成成功');
          return result;
        } catch (jsonError) {
          // 如果JSON解析失败，尝试从文本中提取
          console.warn('JSON解析失败，尝试从文本中提取测试用例', jsonError);
          
          // 提取测试用例的简单逻辑
          const caseMatches = text.match(/\{\s*"id":.*?\}/gs);
          if (caseMatches) {
            testCases = caseMatches.map((match: string) => {  //testCases = caseMatches.map(match
              try {
                return JSON.parse(match);
              } catch (e) {
                return null;
              }
            }).filter(Boolean);
            
            if (testCases.length > 0) {
              const result = formatTestCases(testCases);
              setProcessedResult(result);
              toast.success('测试用例生成成功（从文本中提取）');
              return result;
            }
          }
          
          // 如果还是无法提取，使用备用方案
          toast.warning('API返回格式异常，使用备用测试用例数据');
          const fallbackResult = generateFallbackTestCases(prdContent);
          setProcessedResult(fallbackResult);
          return fallbackResult;
        }
      } else {
        throw new Error('API返回数据格式错误');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'API调用失败';
      toast.error(`处理PRD内容时发生错误: ${errorMessage}`);
      console.error('PRD processing error:', error);
      
      // 发生错误时使用备用测试用例
      const fallbackResult = generateFallbackTestCases(prdContent);
      setProcessedResult(fallbackResult);
      toast.info('已使用备用测试用例数据');
      return fallbackResult;
    } finally {
      setIsProcessing(false);
    }
  };
  
  // 格式化测试用例数据
  const formatTestCases = (rawCases: any[]): ProcessedResult => {
    const testCases: TestCase[] = rawCases.map((rawCase, index) => ({
      id: rawCase.id || (index + 1),
      title: rawCase.title || `未命名测试用例_${index + 1}`,
      model: rawCase.model || '未指定模型',
      precondition: rawCase.precondition || '无前置条件',
      steps: Array.isArray(rawCase.steps) ? rawCase.steps : [rawCase.steps || '无操作步骤'],
      module: rawCase.testItem || '未分类模块',
      priority: ['高', '中', '低'].includes(rawCase.priority) ? rawCase.priority : '中',
      status: '未执行',
      description: rawCase.description || `${rawCase.title || '未命名测试用例'}的详细描述`,
      expectedResult: rawCase.expectedResult || '系统正常运行'
    }));
    
    // 生成思维导图数据
    const moduleMap = new Map<string, string[]>();
    testCases.forEach(testCase => {
      if (!moduleMap.has(testCase.module)) {
        moduleMap.set(testCase.module, []);
      }
      moduleMap.get(testCase.module)?.push(testCase.title);
    });
    
    const mindMap: MindMapNode = {
      name: 'PRD测试用例总览',
      children: Array.from(moduleMap.entries()).map(([module, cases]) => ({
        name: module,
        children: cases.map(caseName => ({ name: caseName }))
      }))
    };
    
    return {
      testCases,
      mindMap
    };
  };
  
  // 生成备用测试用例数据（当API调用失败时使用）
  const generateFallbackTestCases = (_prdContent: string): ProcessedResult => {
    // 生成更丰富的测试用例，至少20条
    const mockTestCases: TestCase[] = [
      { 
        id: 1, 
        module: '正常获取文档纯文本',
        title: '使用有效document_id和合法token获取文档纯文本',
        priority: '中',
        status: '未执行', 
        description: '使用有效用户名和密码登录系统', 
        expectedResult: '成功登录并跳转至首页',
        precondition: '用户已注册',
        steps: [
          '打开应用登录页面',
          '输入用户名"testuser"',
          '输入密码"password123"',
          '点击"登录"按钮'
        ]
      },
      { 
        id: 2, 
        module: '用户管理', 
        title: '错误密码登录验证', 
        priority: '高', 
        status: '未执行', 
        description: '使用有效用户名和错误密码登录系统', 
        expectedResult: '登录失败并显示错误提示',
        precondition: '用户已注册',
        steps: [
          '打开应用登录页面',
          '输入用户名"testuser"',
          '输入错误密码"wrong123"',
          '点击"登录"按钮'
        ]
      },
      { 
        id: 3, 
        module: '用户管理', 
        title: '用户注册功能验证', 
        priority: '高', 
        status: '未执行', 
        description: '新用户通过手机号完成注册流程', 
        expectedResult: '用户成功注册并自动登录',
        precondition: '手机号未被注册',
        steps: [
          '打开应用注册页面',
          '输入手机号"13800138000"',
          '获取并输入验证码',
          '设置登录密码',
          '点击"注册"按钮'
        ]
      },
      { 
        id: 4, 
        module: '用户管理', 
        title: '忘记密码功能验证', 
        priority: '高', 
        status: '未执行', 
        description: '用户通过手机号找回密码', 
        expectedResult: '密码重置成功，用户可以使用新密码登录',
        precondition: '用户已注册且手机号可用',
        steps: [
          '在登录页面点击"忘记密码"',
          '输入注册手机号"13800138000"',
          '获取并输入验证码',
          '设置新密码',
          '确认新密码'
        ]
      },
      { 
        id: 5, 
        module: '用户管理', 
        title: '个人资料编辑功能', 
        priority: '中', 
        status: '未执行', 
        description: '用户修改个人基本信息', 
        expectedResult: '个人信息更新成功并显示在个人中心',
        precondition: '用户已登录',
        steps: [
          '进入个人中心页面',
          '点击"编辑资料"按钮',
          '修改昵称和头像',
          '点击"保存"按钮'
        ]
      },
      { 
        id: 6, 
        module: '产品功能', 
        title: '产品搜索功能验证', 
        priority: '高', 
        status: '未执行', 
        description: '在搜索框中输入关键词并查看搜索结果', 
        expectedResult: '显示与关键词相关的产品列表',
        precondition: '系统有产品数据',
        steps: [
          '在顶部导航栏搜索框中输入关键词',
          '点击搜索按钮或按回车键',
          '查看搜索结果列表'
        ]
      },
      { 
        id: 7, 
        module: '产品功能', 
        title: '产品分类筛选', 
        priority: '中', 
        status: '未执行', 
        description: '用户选择特定分类进行产品筛选', 
        expectedResult: '只显示该分类下的产品',
        precondition: '系统有产品分类和产品数据',
        steps: [
          '进入产品列表页面',
          '点击左侧分类菜单中的特定分类',
          '查看筛选后的产品列表'
        ]
      },
      { 
        id: 8, 
        module: '产品功能', 
        title: '产品排序功能验证', 
        priority: '中', 
        status: '未执行', 
        description: '用户按照价格、销量等条件对产品进行排序', 
        expectedResult: '产品列表按照选定条件正确排序',
        precondition: '系统有产品数据',
        steps: [
          '进入产品列表页面',
          '点击排序下拉菜单',
          '选择排序条件',
          '查看排序后的产品列表'
        ]
      },
      { 
        id: 9, 
        module: '产品功能', 
        title: '产品详情查看', 
        priority: '高', 
        status: '未执行', 
        description: '点击产品列表中的产品查看详情', 
        expectedResult: '显示产品的详细信息',
        precondition: '系统有产品数据',
        steps: [
          '进入产品列表页面',
          '点击任意产品卡片',
          '查看产品详情页面'
        ]
      },
      { 
        id: 10, 
        module: '产品功能', 
        title: '产品图片放大查看', 
        priority: '低', 
        status: '未执行', 
        description: '点击产品详情页中的图片进行放大查看', 
        expectedResult: '显示产品图片的放大视图',
        precondition: '产品详情页有产品图片',
        steps: [
          '进入产品详情页面',
          '点击产品主图',
          '查看放大的产品图片'
        ]
      },
      { 
        id: 11, 
        module: '购物车', 
        title: '添加商品到购物车', 
        priority: '高', 
        status: '未执行', 
        description: '在产品详情页点击"添加到购物车"按钮', 
        expectedResult: '商品成功添加到购物车，购物车数量更新',
        precondition: '用户已登录且产品有库存',
        steps: [
          '进入产品详情页面',
          '选择产品规格和数量',
          '点击"添加到购物车"按钮',
          '查看购物车图标上的数量更新'
        ]
      },
      { 
        id: 12, 
        module: '购物车', 
        title: '购物车商品数量调整', 
        priority: '中', 
        status: '未执行', 
        description: '在购物车中增加或减少商品数量', 
        expectedResult: '商品数量更新，总价相应变化',
        precondition: '购物车中有商品',
        steps: [
          '进入购物车页面',
          '找到特定商品，点击"+"按钮增加数量',
          '观察商品数量和总价变化',
          '点击"-"按钮减少数量'
        ]
      },
      { 
        id: 13, 
        module: '购物车', 
        title: '从购物车删除商品', 
        priority: '中', 
        status: '未执行', 
        description: '在购物车中删除特定商品', 
        expectedResult: '商品从购物车中移除，总价相应变化',
        precondition: '购物车中有商品',
        steps: [
          '进入购物车页面',
          '找到特定商品，点击"删除"按钮',
          '确认删除操作',
          '观察购物车商品列表和总价变化'
        ]
      },
      { 
        id: 14, 
        module: '订单管理', 
        title: '创建订单流程', 
        priority: '高', 
        status: '未执行', 
        description: '用户从购物车提交订单', 
        expectedResult: '订单创建成功，显示订单详情页面',
        precondition: '购物车中有商品且用户已登录',
        steps: [
          '进入购物车页面',
          '勾选要购买的商品',
          '点击"结算"按钮',
          '确认收货地址和配送方式',
          '点击"提交订单"按钮'
        ]
      },
      { 
        id: 15, 
        module: '订单管理', 
        title: '订单状态查询', 
        priority: '高', 
        status: '未执行', 
        description: '用户查询特定订单的状态信息', 
        expectedResult: '显示订单的最新状态和详情',
        precondition: '用户已登录且有历史订单',
        steps: [
          '进入个人中心',
          '点击"我的订单"',
          '找到特定订单，点击"查看详情"',
          '查看订单状态和详细信息'
        ]
      },
      { 
        id: 16, 
        module: '订单管理', 
        title: '取消未支付订单', 
        priority: '中', 
        status: '未执行', 
        description: '用户取消尚未支付的订单', 
        expectedResult: '订单状态更新为已取消',
        precondition: '用户有未支付的订单',
        steps: [
          '进入"我的订单"页面',
          '找到状态为"待支付"的订单',
          '点击"取消订单"按钮',
          '选择取消原因并确认',
          '查看订单状态更新为"已取消"'
        ]
      },
      { 
        id: 17, 
        module: '支付功能', 
        title: '在线支付功能', 
        priority: '高', 
        status: '未执行', 
        description: '用户选择支付方式进行订单支付', 
        expectedResult: '支付成功，订单状态更新为已支付',
        precondition: '用户有未支付的订单',
        steps: [
          '在订单详情页点击"立即支付"按钮',
          '选择支付方式',
          '完成支付流程',
          '支付成功后返回应用',
          '查看订单状态更新为"已支付"'
        ]
      },
      { 
        id: 18, 
        module: '系统设置', 
        title: '主题切换功能', 
        priority: '低', 
        status: '未执行', 
        description: '切换系统主题（亮色/暗色）', 
        expectedResult: '系统主题成功切换',
        precondition: '无',
        steps: [
          '进入系统设置页面',
          '找到"主题设置"选项',
          '选择主题模式',
          '观察界面主题变化'
        ]
      },
      { 
        id: 19, 
        module: '系统设置', 
        title: '通知设置管理', 
        priority: '低', 
        status: '未执行', 
        description: '用户修改消息通知偏好设置', 
        expectedResult: '通知设置更新成功并生效',
        precondition: '用户已登录',
        steps: [
          '进入系统设置页面',
          '点击"通知设置"',
          '调整通知开关',
          '保存设置'
        ]
      },
      { 
        id: 20, 
        module: '搜索功能', 
        title: '搜索历史记录', 
        priority: '低', 
        status: '未执行', 
        description: '查看和管理用户的搜索历史记录', 
        expectedResult: '显示用户的搜索历史，并可以清除历史记录',
        precondition: '用户有搜索历史记录',
        steps: [
          '点击搜索框',
          '查看下拉显示的搜索历史',
          '点击"清除历史记录"按钮',
          '确认清除操作',
          '观察搜索历史被清空'
        ]
      },
      { 
        id: 21, 
        module: '性能测试', 
        title: '大量数据加载性能', 
        priority: '高', 
        status: '未执行', 
        description: '测试在大量数据情况下的页面加载速度', 
        expectedResult: '页面加载速度应在可接受范围内，不出现明显卡顿',
        precondition: '测试环境中有大量模拟数据',
        steps: [
          '进入包含大量数据的列表页',
          '记录页面加载完成时间',
          '滑动页面到底部，查看是否出现卡顿',
          '切换筛选条件，查看响应速度'
        ]
      },
      { 
        id: 22, 
        module: '兼容性测试', 
        title: '主流浏览器兼容性', 
        priority: '高', 
        status: '未执行', 
        description: '在不同浏览器中测试系统功能', 
        expectedResult: '系统在主流浏览器中功能正常，界面显示一致',
        precondition: '安装了不同的主流浏览器',
        steps: [
          '在Chrome浏览器中打开应用',
          '测试主要功能',
          '在Firefox浏览器中重复上述测试',
          '在Safari浏览器中重复上述测试',
          '在Edge浏览器中重复上述测试'
        ]
      }
    ];
    
    // 生成思维导图数据
    const mockMindMap: MindMapNode = {
      name: 'PRD测试用例总览',
      children: [
        {
          name: '用户管理',
          children: [
            { name: '用户登录功能验证' },
            { name: '错误密码登录验证' },
            { name: '用户注册功能验证' },
            { name: '忘记密码功能验证' },
            { name: '个人资料编辑功能' }
          ]
        },
        {
          name: '产品功能',
          children: [
            { name: '产品搜索功能验证' },
            { name: '产品分类筛选' },
            { name: '产品排序功能验证' },
            { name: '产品详情查看' },
            { name: '产品图片放大查看' }
          ]
        },
        {
          name: '购物车',
          children: [
            { name: '添加商品到购物车' },
            { name: '购物车商品数量调整' },
            { name: '从购物车删除商品' }
          ]
        },
        {
          name: '订单管理',
          children: [
            { name: '创建订单流程' },
            { name: '订单状态查询' },
            { name: '取消未支付订单' }
          ]
        },
        {
          name: '支付功能',
          children: [
            { name: '在线支付功能' }
          ]
        },
        {
          name: '系统设置',
          children: [
            { name: '主题切换功能' },
            { name: '通知设置管理' },
            { name: '搜索历史记录' }
          ]
        },
        {
          name: '测试专项',
          children: [
            { name: '大量数据加载性能' },
            { name: '主流浏览器兼容性' }
          ]
        }
      ]
    };
    
    return {
      testCases: mockTestCases,
      mindMap: mockMindMap
    };
  };
  
  // 解析飞书文档链接
  const parseFeishuLink = (_link: string): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // 返回准备的文档内容
        resolve(`# 获取文档纯文本内容

获取文档的纯文本内容。

**注意事项**：**应用频率限制**：单个应用调用频率上限为每秒 5 次，超过该频率限制，接口将返回 HTTP 状态码 400 及错误码 99991400。当请求被限频，应用需要处理限频状态码，并使用指数退避算法或其它一些频控策略降低对 API 的调用速率。

## 前提条件

调用此接口前，请确保当前调用身份（tenant_access_token 或 user_access_token）已有云文档的阅读、编辑等文档权限，否则接口将返回 HTTP 403 或 400 状态码。了解更多，参考[如何为应用或用户开通文档权限](https://open.feishu.cn/document/ukTMukTMukTM/uczNzUjL3czM14yN3MTN#16c6475a)。

## 请求

基本 | &nbsp;
---|---
HTTP URL | https://open.feishu.cn/open-apis/docx/v1/documents/:document_id/raw_content
HTTP Method | GET
接口频率限制 | [特殊频控](https://open.feishu.cn/document/ukTMukTMukTM/uUzN04SN3QjL1cDN)
支持的应用类型 | Custom App、Store App
权限要求<br>**调用该 API 所需的权限。开启其中任意一项权限即可调用**<br>开启任一权限即可 | 创建及编辑新版文档(docx:document)<br>查看新版文档(docx:document:readonly)

### 请求头

名称 | 类型 | 必填 | 描述
---|---|---|---
Authorization | string | 是 | \`tenant_access_token\`<br>或<br>\`user_access_token\`<br>**值格式**："Bearer \`access_token\`"<br>**示例值**："Bearer u-7f1bcd13fc57d46bac21793a18e560"<br>[了解更多：如何选择与获取 access token](https://open.feishu.cn/document/uAjLw4CM/ugTN1YjL4UTN24CO1UjN/trouble-shooting/how-to-choose-which-type-of-token-to-use)

### 路径参数

名称 | 类型 | 描述
---|---|---
document_id | string | 文档的唯一标识。点击[这里](https://open.feishu.cn/document/ukTMukTMukTM/uUDN04SN0QjL1QDN/document-docx/docx-overview)了解如何获取文档的 \`document_id\`<br>**示例值**："doxbcmEtbFrbbq10nPNu8gabcef"<br>**数据校验规则**：<br>- 长度范围：\`27\` ～ \`27\` 字符

### 查询参数

名称 | 类型 | 必填 | 描述
---|---|---|---
lang | int | 否 | 指定返回的 MentionUser 即 @用户 的语言<br>**示例值**：0<br>**可选值有**：<br>- 0：该用户的默认名称。如：@张敏<br>- 1：该用户的英文名称。如：@Min Zhang<br>- 2：暂不支持该枚举，使用时返回该用户的默认名称<br>**默认值**：\`0\`

## 响应

### 响应体

名称 | 类型 | 描述
---|---|---
code | int | 错误码，非 0 表示失败
msg | string | 错误描述
data | \\- | \\-
content | string | 文档纯文本

### 响应体示例
\`\`\`json
{
    "code": 0,
    "msg": "success",
    "data": {
        "content": "云文档\\n多人实时协同，插入一切元素。不仅是在线文档，更是强大的创作和互动工具\\n云文档：专为协作而生\\n"
    }
}
\`\`\`

### 错误码

HTTP状态码 | 错误码 | 描述 | 排查建议
---|---|---|---
400 | 1770001 | invalid param | 确认传入的参数是否合法
404 | 1770002 | not found | 文档的 \`document_id\` 不存在。请确认文档是否已被删除或 \`document_id\` 是否填写正确。参考[文档概述](https://open.feishu.cn/document/ukTMukTMukTM/uUDN04SN0QjL1QDN/document-docx/docx-overview)了解如何获取文档的 \`document_id\`
400 | 1770003 | resource deleted | 确认资源是否已被删除
400 | 1770004 | too many blocks in document | 确认文档 Block 数量是否超上限
400 | 1770005 | too deep level in document | 确认文档 Block 层级是否超上限
400 | 1770006 | schema mismatch | 确认文档结构是否合法
400 | 1770007 | too many children in block | 确认指定 Block 的 Children 数量是否超上限
400 | 1770008 | too big file size | 确认上传的文件尺寸是否超上限
400 | 1770010 | too many table column | 确认表格列数是否超上限
400 | 1770011 | too many table cell | 确认表格单元格数量是否超上限
400 | 1770012 | too many grid column | 确认 Grid 列数量是否超上限
400 | 1770013 | relation mismatch | 图片、文件等资源的关联关系不正确。请确保在创建图片、文件块时，同时上传了相关图片或文件素材至对应的文档块中。详情参考文档[常见问题 3 和 4](https://open.feishu.cn/document/ukTMukTMukTM/uUDN04SN0QjL1QDN/document-docx/docx-v1/faq#1908ddf0)
400 | 1770014 | parent children relation mismatch | 确认 Block 父子关系是否正确
400 | 1770015 | single edit with multi document | 确认 Block 所属文档与指定的 Document 是否相同
400 | 1770019 | repeated blockID in document | 确认 Document 中的 BlockID 是否有重复
400 | 1770020 | operation denied on copying document | 确认 Document 是否正在创建副本中
400 | 1770021 | too old document | 确认指定的 Document 版本过旧
400 | 1770022 | invalid page token | 确认查询参数中的 page_token 是否合法
400 | 1770024 | invalid operation | 确认操作是否合法
400 | 1770025 | operation and block not match | 确认指定 Block 应用对应操作是否合法
400 | 1770026 | row operation over range | 确认行操作下标是否越界
400 | 1770027 | column operation over range | 确认列操作下标是否越界
400 | 1770028 | block not support create children | 确认指定 Block 添加 Children 是否合法
400 | 1770029 | block not support to create | 确认指定 Block 是否支持创建
400 | 1770030 | invalid parent children relation | 确认指定操作其父子关系是否合法
400 | 1770031 | block not support to delete children | 确认指定 Block 是否支持删除 Children
400 | 1770033 | raw content size exceed limited | 纯文本内容大小超过限制
400 | 1770034 | operation count exceed limited | 当前请求中涉及单元格个数过多，请拆分成多次请求
403 | 1770032 | forbidden | 确认当前调用身份是否有文档阅读（获取相关接口）或编辑（更新、删除、创建相关接口）权限。请参考以下方式解决：<br>- 如果你使用的是 \`tenant_access_token\`，意味着当前应用没有文档权限。你需通过云文档网页页面右上方 **「...」** -> **「...更多」** ->**「添加文档应用」** 入口为应用添加文档权限。<br>**说明**：在 **添加文档应用** 前，你需确保目标应用至少开通了一个云文档或多维表格的 [API 权限](https://open.feishu.cn/document/ukTMukTMukTM/uYTM5UjL2ETO14iNxkTN/scope-list)。否则你将无法在文档应用窗口搜索到目标应用。<br>![](//sf3-cn.feishucdn.com/obj/open-platform-opendoc/22c027f63c540592d3ca8f41d48bb107_CSas7OYJBR.png?height=1994&maxWidth=550&width=3278)<br>- 如果你使用的是 \`user_access_token\`，意味着当前用户没有文档权限。你需通过云文档网页页面右上方 **分享** 入口为当前用户添加文档权限。<br>![image.png](//sf3-cn.feishucdn.com/obj/open-platform-opendoc/3e052d3bac56f9441296ae22e2969d63_a2DEYrJup8.png?height=278&maxWidth=550&width=1383)<br>了解具体操作步骤或其它添加权限方式，参考[云文档常见问题 3](https://open.feishu.cn/document/ukTMukTMukTM/uczNzUjL3czM14yN3MTN#16c6475a)。<br>对于创建和更新相关接口，你还需要确认：<br>- 当前调用身份是否有 MentionDoc 即 @文档 中文档的阅读权限<br>- MentionUser 即 @用户 中的用户是否在职且与当前调用身份互为联系人<br>- 当前调用身份是否具有群卡片的查看和分享权限<br>- 当前调用身份是否具有访问指定 Wiki 即知识库子目录的权限<br>- 当前调用身份是否具有 OKR、ISV、Add-Ons 等文档块的查看权限
500 | 1771001 | server internal error | 服务器内部错误
500 | 1771006 | mount folder failed | 挂载文档到云空间文件夹失败
500 | 1771002 | gateway server internal error | 网关服务内部错误
500 | 1771003 | gateway marshal error | 网关服务解析错误
500 | 1771004 | gateway unmarshal error | 网关服务反解析错误
503 | 1771005 | system under maintenance | 系统服务正在维护中

`);
      }, 1500);
    });
  };
  
  return {
    isProcessing,
    processedResult,
    processPrd,
    parseFeishuLink
  };
}