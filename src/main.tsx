import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from 'sonner';
import App from "./App";
import "./index.css";

// 确保DOM元素存在再渲染
const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <BrowserRouter>
        <App />
        <Toaster />
      </BrowserRouter>
    </StrictMode>
  );
} else {
  console.error("根元素未找到，无法渲染应用");
  // 如果根元素不存在，创建一个备用元素
  const fallbackRoot = document.createElement("div");
  fallbackRoot.id = "fallback-root";
  fallbackRoot.className = "min-h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white";
  document.body.appendChild(fallbackRoot);
  
  const fallbackContent = document.createElement("div");
  fallbackContent.innerHTML = `
    <div class="text-center">
      <h1 class="text-2xl font-bold mb-4">应用加载中...</h1>
      <p>如果您看到此消息时间过长，请刷新页面重试</p>
    </div>
  `;
  fallbackRoot.appendChild(fallbackContent);
  
  // 尝试延迟后再次查找根元素
  setTimeout(() => {
    const newRootElement = document.getElementById("root");
    if (newRootElement) {
      document.body.removeChild(fallbackRoot);
      createRoot(newRootElement).render(
        <StrictMode>
          <BrowserRouter>
            <App />
            <Toaster />
          </BrowserRouter>
        </StrictMode>
      );
    }
  }, 1000);
}
