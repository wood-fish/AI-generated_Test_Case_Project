import React from 'react';
import { motion } from 'framer-motion';

interface ResultTabsProps {
  activeTab: 'table' | 'mindmap' | 'stats';
  onTabChange: (tab: 'table' | 'mindmap' | 'stats') => void;
}

const ResultTabs: React.FC<ResultTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex rounded-9999 bg-gray-100 dark:bg-gray-700 p-1">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => onTabChange('table')}
        className={`flex-1 py-2 px-4 rounded-9999 text-sm font-medium transition-all duration-200 ${
          activeTab === 'table'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
        }`}
      >
        <i className="fa-solid fa-table-list mr-2"></i>表格视图
      </motion.button>
      
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => onTabChange('mindmap')}
        className={`flex-1 py-2 px-4 rounded-9999 text-sm font-medium transition-all duration-200 ${
          activeTab === 'mindmap'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
        }`}
      >
        <i className="fa-solid fa-sitemap mr-2"></i>思维导图
      </motion.button>
      
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={() => onTabChange('stats')}
        className={`flex-1 py-2 px-4 rounded-9999 text-sm font-medium transition-all duration-200 ${
          activeTab === 'stats'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
        }`}
      >
        <i className="fa-solid fa-chart-bar mr-2"></i>统计图表
      </motion.button>
    </div>
  );
};

export default ResultTabs;