import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

interface ApiKeyInputProps {
  onApiKeyChange: (apiKey: string) => void;
  currentApiKey: string;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ onApiKeyChange, currentApiKey }) => {
  const { theme } = useTheme();
  const [apiKey, setApiKey] = useState<string>(currentApiKey || '');
  const [isEditing, setIsEditing] = useState<boolean>(!currentApiKey);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);

  useEffect(() => {
    setApiKey(currentApiKey);
  }, [currentApiKey]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      toast.error('请输入有效的API Key');
      return;
    }
    
    onApiKeyChange(apiKey);
    setIsEditing(false);
    toast.success('API Key已保存');
  };

  const handleCancel = () => {
    setApiKey(currentApiKey);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl overflow-hidden shadow-md border ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'} p-4 mb-4`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-md font-medium flex items-center">
          <i className="fa-solid fa-key mr-2 text-indigo-500"></i>
          通义千问 API 配置
        </h3>
        {!isEditing && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-xs rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-700 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 dark:text-indigo-400 transition-colors duration-200"
          >
            <i className="fa-solid fa-pen-to-square mr-1"></i>
            编辑
          </motion.button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">API Key</label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="请输入通义千问API Key"
                className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400"
              >
                <i className={showApiKey ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
              </button>
            </div>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            <p>
              <i className="fa-solid fa-circle-info mr-1"></i>
              提示：您可以在 <a href="https://dashscope.aliyun.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 underline">阿里云通义千问官网</a> 获取免费API Key
            </p>
          </div>

          <div className="flex justify-end space-x-2 mt-3">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors duration-200"
            >
              保存
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full ${currentApiKey ? 'bg-green-500' : 'bg-red-500'} mr-2`}></div>
            <span className="text-sm">
              {currentApiKey ? 'API Key已配置' : '未配置API Key'}
            </span>
          </div>
          {currentApiKey && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowApiKey(!showApiKey)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            >
              {showApiKey ? apiKey : `••••••••${apiKey.slice(-4)}`}
            </motion.button>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default ApiKeyInput;