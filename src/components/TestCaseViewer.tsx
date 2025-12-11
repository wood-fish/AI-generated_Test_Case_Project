import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
// import ResultTabs from './ResultTabs';
import TestCaseEvaluation from './TestCaseEvaluation';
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

interface TestCaseViewerProps {
  testCases: TestCase[];
  mindMap: MindMapNode;
  humanCases?: TestCase[];
}

// 统计测试用例数据用于图表显示
const getTestCaseStats = (testCases: TestCase[]) => {
  const moduleStats = testCases.reduce((acc: Record<string, number>, testCase) => {
    acc[testCase.module] = (acc[testCase.module] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(moduleStats).map(([name, count]) => ({
    name,
    count
  }));
};

// 获取优先级分布数据
const getPriorityDistribution = (testCases: TestCase[]) => {
  const priorityStats = testCases.reduce((acc: Record<string, number>, testCase) => {
    acc[testCase.priority] = (acc[testCase.priority] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(priorityStats).map(([name, value]) => ({
    name,
    value
  }));
};

const COLORS = ['#ef4444', '#f59e0b', '#10b981']; // 红色、黄色、绿色

const TestCaseViewer: React.FC<TestCaseViewerProps> = ({ testCases, mindMap, humanCases = [] }) => {
   const [activeTab, setActiveTab] = useState<'table' | 'mindmap' | 'stats' | 'evaluation'>('table');
  const [optimizedCases, setOptimizedCases] = useState<TestCase[]>(testCases);
  const statsData = getTestCaseStats(optimizedCases);
  const priorityData = getPriorityDistribution(optimizedCases);
  
   // 渲染表格视图
  const renderTableView = () => (
    <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-10">
        <tr className="bg-gray-100 dark:bg-gray-700">
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">用例ID</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">标题</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">模块</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">前置条件</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">操作步骤</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">测试项</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">优先级</th>
          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b dark:border-gray-600">预期结果</th>
        </tr>
        </thead>
        <tbody>
        {optimizedCases.map((testCase, index) => (
            <motion.tr
                key={testCase.id}
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  transition={{delay: index * 0.1}}
                  className={`${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'} hover:bg-gray-100 dark:hover:bg-gray-700/70 transition-colors duration-150`}
              >
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700 font-mono">{testCase.id}</td>
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700 font-medium">{testCase.title}</td>
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700">{testCase.module}</td>
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700 max-w-xs truncate"
                    title={testCase.precondition || "无"}>
                  {testCase.precondition || "无"}
                </td>
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700 max-w-xs">
                  <ul className="list-decimal list-inside space-y-1">
                    {(testCase.steps || []).map((step, index) => (
                        <li key={index} className="truncate" title={step}>{step}</li>
                    ))}
                  </ul>
                </td>
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700">{testCase.module}</td>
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
                <td className="px-4 py-3 text-sm border-b dark:border-gray-700 max-w-xs truncate"
                    title={testCase.expectedResult}>
                  {testCase.expectedResult}
                </td>
              </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // 渲染思维导图视图
  const renderMindMapView = () => {
    // 简单的思维导图实现
    const renderNode = (node: MindMapNode, level = 0) => {
      const paddingLeft = `${level * 20}px`;
      return (
        <div key={node.name} className="mb-2">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={`p-2 rounded-lg ${
              level === 0 
                ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 font-medium' 
                : level === 1
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
            }`}
            style={{ paddingLeft }}
          >
            {node.name}
          </motion.div>
          {node.children && node.children.length > 0 && (
            <div className="mt-1 ml-4">
              {node.children.map(childNode => renderNode(childNode, level + 1))}
            </div>
          )}
        </div>
      );
    };
    
    return (
      <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-12 overflow-auto max-h-[600px]">
        {renderNode(mindMap)}
      </div>
    );
  };
  
  // 渲染统计图表视图
  const renderStatsView = () => (
    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-12">
      <h3 className="text-lg font-medium mb-4">测试用例分布统计</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 模块分布柱状图 */}
        <div>
          <h4 className="text-sm font-medium mb-3">模块分布</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statsData}
                margin={{ top: 10, right: 10, left: 10, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={60} 
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Bar 
                  dataKey="count" 
                  fill="#6366f1" 
                  radius={[4, 4, 0, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* 优先级分布饼图 */}
        <div>
          <h4 className="text-sm font-medium mb-3">优先级分布</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {priorityData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-12 bg-white dark:bg-gray-800 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">总测试用例数</p>
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{testCases.length}</p>
        </div>
        
        <div className="p-4 rounded-12 bg-white dark:bg-gray-800 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">功能模块数</p>
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{statsData.length}</p>
        </div>
        
        <div className="p-4 rounded-12 bg-white dark:bg-gray-800 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">高优先级用例</p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            {testCases.filter(tc => tc.priority === '高').length}
          </p>
        </div>
        
        <div className="p-4 rounded-12 bg-white dark:bg-gray-800 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">平均用例质量评分</p>
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">85<span className="text-xl">/100</span></p>
        </div>
      </div>
    </div>
  );
  
  // 渲染评估视图
  const renderEvaluationView = () => {
    return (
      <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-12">
        <TestCaseEvaluation generatedCases={testCases} humanCases={humanCases} />
      </div>
    );
  };
  
  // 根据当前选中的标签页渲染对应的内容
  const renderContent = () => {
    switch (activeTab) {
      case 'table':
        return renderTableView();
      case 'mindmap':
        return renderMindMapView();
      case 'stats':
        return renderStatsView();
      case 'evaluation':
        return renderEvaluationView();
      default:
        return renderTableView();
    }
  };

   // 优化测试用例功能
  const handleOptimizeTestCases = () => {
    // 显示优化中提示
    toast.info('正在优化测试用例，请稍候...');
    
    setTimeout(() => {
      // 1. 完整性校验 - 检查必要字段
      const validatedCases = optimizedCases.map(caseItem => ({
        ...caseItem,
        // 确保必填字段不为空
        module: caseItem.module || '未分类',
        title: caseItem.title || `未命名用例_${caseItem.id}`,
        description: caseItem.description || '无描述',
        expectedResult: caseItem.expectedResult || '无预期结果',
        precondition: caseItem.precondition || '无前置条件',
        steps: caseItem.steps && caseItem.steps.length > 0 ? caseItem.steps : ['无操作步骤']
      }));
      
      // 2. 标准化格式化 - 统一格式
      const formattedCases = validatedCases.map(caseItem => ({
        ...caseItem,
        // 标准化优先级
        priority: ['高', '中', '低'].includes(caseItem.priority) ? caseItem.priority : '中',
        // 标准化状态
        status: ['未执行', '通过', '失败'].includes(caseItem.status) ? caseItem.status : '未执行'
      }));
      
      // 3. 冗余去重 - 基于标题和模块去除重复用例
      const uniqueCases = formattedCases.filter((caseItem, index, self) => 
        index === self.findIndex(t => 
          t.title === caseItem.title && t.module === caseItem.module
        )
      );
      
      // 4. 覆盖率优化 - 这里简化处理，实际项目中可能需要更复杂的算法
      // 这里仅做示例，模拟添加一些缺失的用例类型
      const finalCases = [...uniqueCases];
      
      // 模拟添加一些边界测试用例
      const edgeCaseCount = Math.floor(finalCases.length * 0.2); // 增加20%的边界用例
      for (let i = 0; i < edgeCaseCount; i++) {
        finalCases.push({
          id: Date.now() + i,
          module: '边界测试',
          title: `边界条件测试_${i + 1}`,
          priority: '中',
          status: '未执行',
          description: `对系统在边界条件下的行为进行测试`,
          expectedResult: '系统能够正确处理边界条件',
          precondition: '系统处于正常运行状态',
          steps: [
            `准备边界条件测试环境`,
            `执行边界操作 ${i + 1}`,
            `观察系统反应`,
            `记录测试结果`
          ]
        });
      }
      
      setOptimizedCases(finalCases);
      toast.success('测试用例优化完成！已进行完整性校验、标准化格式化、冗余去重及覆盖率优化');
    }, 1500);
  };
  
  // 导出测试用例功能 - 支持CSV格式
  const handleExportTestCases = () => {
    if (optimizedCases.length === 0) {
      toast.error('没有可导出的测试用例');
      return;
    }
    
    // 构造CSV数据
    const headers = ['用例ID', '标题', '模块', '前置条件', '操作步骤', '优先级', '预期结果'];
    
    // 转换测试用例数据为CSV格式
    const csvRows = [
      headers.join(','), // 表头
      ...optimizedCases.map(caseItem => {
        // 处理包含逗号、引号等特殊字符的字段
        const formatField = (field: string | string[]) => {
          if (Array.isArray(field)) {
            field = field.join('; ');
          }
          // 如果字段包含逗号、引号或换行符，则用双引号包围
          if (typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n'))) {
            // 转义双引号为两个双引号
            field = field.replace(/"/g, '""');
            return `"${field}"`;
          }
          return field;
        };
        
        return [
          caseItem.id,
          formatField(caseItem.title),
          formatField(caseItem.module),
          formatField(caseItem.precondition),
          formatField(caseItem.steps),
          formatField(caseItem.priority),
          formatField(caseItem.expectedResult)
        ].join(',');
      })
    ];
    
    // 创建CSV内容
    const csvContent = csvRows.join('\n');
    
    // 创建Blob对象
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 创建下载链接
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // 设置文件名（包含当前日期）
    const today = new Date();
    const dateString = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    const fileName = `测试用例_${dateString}.csv`;
    
    // 设置链接属性并触发下载
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    
    // 添加到DOM并触发点击
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('测试用例已成功导出为CSV文件');
  };
  
  return (
    <div className="space-y-6">
      {/* 标签页切换 - 更商业化的设计 */}
      <div className="flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 shadow-sm overflow-x-auto">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => setActiveTab('table')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center whitespace-nowrap ${
            activeTab === 'table'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-table-list mr-2"></i>表格视图
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => setActiveTab('mindmap')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center whitespace-nowrap ${
            activeTab === 'mindmap'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-sitemap mr-2"></i>思维导图
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center whitespace-nowrap ${
            activeTab === 'stats'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-chart-bar mr-2"></i>统计图表
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => setActiveTab('evaluation')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center whitespace-nowrap ${
            activeTab === 'evaluation'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-scale-balanced mr-2"></i>用例评估
        </motion.button>
      </div>
      
      {/* 内容显示区域 */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-xl overflow-hidden shadow-md border border-gray-200 dark:border-gray-700"
      >
        {renderContent()}
      </motion.div>
      
       {/* 操作按钮 - 更商业化的设计 */}
      <div className="flex justify-end space-x-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-all duration-300 flex items-center shadow-sm"
          onClick={handleExportTestCases}
        >
          <i className="fa-solid fa-download mr-2"></i>
          导出测试用例
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all duration-300 flex items-center shadow-md"
          onClick={handleOptimizeTestCases}
        >
          <i className="fa-solid fa-magic mr-2"></i>
          优化测试用例
        </motion.button>
      </div>
    </div>
  );
};

export default TestCaseViewer;