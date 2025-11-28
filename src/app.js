// src/app.js
import { message } from 'antd';

// Umi 4 的 request 配置
export const request = {
  timeout: 10000, // 10秒超时

  // 错误处理配置
  errorConfig: {
    errorHandler: (error) => {
      const { response } = error;
      if (response && response.status) {
        message.error(`请求错误 ${response.status}: ${response.url}`);
      } else if (!response) {
        message.error('网络异常，无法连接到服务器');
      }
    },
  },

  // 请求拦截器 (可选)
  requestInterceptors: [
    (url, options) => {
      // 1. 获取已有的 headers，如果没有则初始化为空对象
      const headers = options.headers || {};

      // 2. 将新的 header 合并进去
      // 注意：使用扩展运算符 ...headers 保留原有的 header (如 Content-Type)
      const newHeaders = {
        ...headers,
        'ngrok-skip-browser-warning': 'any-value', // 这里写 'any-value' 或者 'true' 都可以
        // 你也可以在这里加 token
      };
      // 3. 打印一下日志，方便调试（可选）

      // 4. 返回修改后的 url 和 options
      return {
        url,
        options: {
          ...options,
          headers: newHeaders,
        },
      };
    },
  ],

  // 响应拦截器
  responseInterceptors: [
    (response) => {
      // 拦截响应数据
      return response;
    },
  ],
};