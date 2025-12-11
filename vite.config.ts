/** WARNING: DON'T EDIT THIS FILE */
/** WARNING: DON'T EDIT THIS FILE */
/** WARNING: DON'T EDIT THIS FILE */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

function getPlugins() {
  const plugins = [react(), tsconfigPaths()];
  return plugins;
}

export default defineConfig({
  plugins: getPlugins(),
  server: {
    port: 3002, // 确保端口和你的项目一致
    proxy: {
      // 匹配所有以 /dashscope 开头的请求，转发到阿里云API
      '/dashscope': {
        target: 'https://dashscope.aliyuncs.com', // 阿里云API的根域名
        changeOrigin: true, // 关键：让阿里云服务器认为请求来自它自己的域名
        rewrite: (path) => path.replace(/^\/dashscope/, ''), // 重写路径：把 /dashscope-api/api/v1 改成 /api/v1
        secure: true // 若目标是https，需开启（火狐对https代理的校验更严格）
      }
    }
  }
});
