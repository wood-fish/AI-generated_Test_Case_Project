import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

interface PrdInputProps {
  onPrdSubmit: (content: string) => void;
  onFeishuLinkSubmit: (link: string) => void;
  isProcessing: boolean;
}

const PrdInput: React.FC<PrdInputProps> = ({ onPrdSubmit, onFeishuLinkSubmit, isProcessing }) => {
  const { theme } = useTheme();
  const [prdText, setPrdText] = useState<string>('');
  const [feishuLink, setFeishuLink] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'text' | 'link' | 'image'>('text');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // 处理文本区域变化
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrdText(e.target.value);
  };

  // 处理链接输入变化
  const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeishuLink(e.target.value);
  };

  // 处理文本提交
  const handleTextSubmit = () => {
    if (!prdText.trim()) {
      toast.error('请输入PRD内容');
      return;
    }
    onPrdSubmit(prdText);
  };

  // 处理链接提交
  const handleLinkSubmit = () => {
    if (!feishuLink.trim()) {
      toast.error('请输入飞书文档链接');
      return;
    }
    onFeishuLinkSubmit(feishuLink);
  };

  // 处理图片解析
  const handleImageProcess = () => {
    // 这里仅做模拟，实际项目中可以实现图片OCR功能
    toast.info('正在解析图片内容...');
    setTimeout(() => {
      toast.success('图片内容已提取（模拟），可以生成测试用例了');
    }, 1000);
  };

  // 处理粘贴事件
  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text');
    
    try {
      // 尝试解析为URL
      new URL(text);
      setActiveTab('link');
      setFeishuLink(text);
      toast.info('检测到链接，已自动切换到链接输入模式');
    } catch (error) {
      // 不是URL，作为文本处理
      setPrdText(prev => prev + text);
    }
  };

  // 处理拖拽文件
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      
      // 检查文件类型
      if (file.type.includes('image/')) {
        toast.info('检测到图片文件，正在处理...');
        setActiveTab('image');
        // 这里仅做模拟，实际项目中可以实现图片OCR功能
        setTimeout(() => {
          toast.success('图片内容已提取（模拟），可以生成测试用例了');
        }, 1000);
      } else if (file.type.includes('pdf') || file.type.includes('text/')) {
        toast.info('检测到文档文件，正在读取内容...');
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string || '';
          setPrdText(content);
          setActiveTab('text');
          toast.success('文档内容已读取');
        };
        reader.onerror = () => {
          toast.error('文件读取失败');
        };
        reader.readAsText(file);
      } else {
        toast.error('不支持的文件类型');
      }
    }
  };

  // 处理快捷键
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'Enter':
          e.preventDefault();
          if (activeTab === 'text') {
            handleTextSubmit();
          } else if (activeTab === 'link') {
            handleLinkSubmit();
          }
          break;
        case 'v':
          // 粘贴事件在handlePaste中处理
          break;
        default:
          break;
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 标签页切换 - 更商业化的设计 */}
      <div className="flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center ${
            activeTab === 'text'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-file-lines mr-2"></i>粘贴PRD文本
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('link')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center ${
            activeTab === 'link'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-link mr-2"></i>飞书文档链接
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('image')}
          className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center ${
            activeTab === 'image'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm border border-gray-200 dark:border-gray-600'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <i className="fa-solid fa-image mr-2"></i>非文本内容解析
        </button>
      </div>

      {/* 输入区域 */}
      <div className="relative" onKeyDown={handleKeyDown}>
        {activeTab === 'text' ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className={`relative rounded-xl overflow-hidden shadow-md border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} ${isDragging ? 'ring-2 ring-dashed ring-indigo-500' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <textarea
              value={prdText}
              onChange={handleTextChange}
              onPaste={handlePaste}
              placeholder="请在此粘贴PRD全文内容，或者拖拽文件到此处..."
              className="w-full min-h-[200px] p-4 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 resize-none"
              disabled={isProcessing}
            />
            {isDragging && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-indigo-500/10 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="text-center p-8">
                  <i className="fa-solid fa-cloud-arrow-up text-4xl text-indigo-500 mb-2"></i>
                  <p className="text-indigo-700 dark:text-indigo-300">松开鼠标以上传文件</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : activeTab === 'link' ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={feishuLink}
                onChange={handleLinkChange}
                placeholder="请输入飞书文档链接"
                className="flex-1 p-3 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                disabled={isProcessing}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLinkSubmit}
                disabled={isProcessing}
                className={`px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors duration-200 flex items-center shadow-md ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isProcessing ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    获取中...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-download mr-2"></i>
                    获取内容
                  </>
                )}
              </motion.button>
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              <i className="fa-solid fa-circle-info mr-1"></i>
              目前仅支持公开可访问的飞书文档链接
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-xl overflow-hidden shadow-md border border-gray-200 dark:border-gray-700"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className={`h-[200px] flex flex-col items-center justify-center border-2 border-dashed ${isDragging ? 'border-indigo-500' : 'border-gray-300 dark:border-gray-600'} rounded-xl transition-colors duration-300`}>
              <i className={`fa-solid fa-image text-5xl mb-3 ${isDragging ? 'text-indigo-500' : 'text-gray-400'}`}></i>
              <p className={`mb-2 ${isDragging ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400'}`}>
                {isDragging ? '松开鼠标以上传图片' : '拖拽图片到此处或点击上传'}
              </p>
              <label className="cursor-pointer">
                <span className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors duration-200">
                  选择图片
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    const file = e.target.files[0];
                    toast.info('检测到图片文件，正在处理...');
                    // 这里仅做模拟，实际项目中可以实现图片OCR功能
                    setTimeout(() => {
                      toast.success('图片内容已提取（模拟），可以生成测试用例了');
                    }, 1000);
                  }
                }} />
              </label>
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                支持JPG、PNG、WEBP等常见图片格式，大小不超过10MB
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* 文本输入模式的提交按钮 */}
      {activeTab === 'text' && (
        <div className="flex justify-end">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleTextSubmit}
            disabled={isProcessing}
            className={`px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors duration-200 flex items-center shadow-md ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isProcessing ? (
              <>
                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                生成中...
              </>
            ) : (
              <>
                <i className="fa-solid fa-vial mr-2"></i>
                生成测试用例
              </>
            )}
          </motion.button>
        </div>
      )}
    </div>
  );
};

export default PrdInput;