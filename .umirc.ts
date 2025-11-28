import { defineConfig } from "umi";

export default defineConfig({
  routes: [ // 配置式路由
    {
      path: "/",
      component: "@/pages/Map/index",
      name: '地图分布总览'
    },
    {
      path: "/test",
      component: "@/pages/test/index",
      name: '武汉软开辐射异地'
    },
    {
      path: "/StaffResidenceByDept",
      component: "@/pages/StaffResidenceByDept/index",
      name: '软开部门人员居住情况'
    },
  ],
  npmClient: 'npm',
  // Umi 4 Base版本没有各种插件，需要手动引入
  plugins: ['@umijs/plugins/dist/antd', '@umijs/plugins/dist/layout', '@umijs/plugins/dist/request'],
  antd: {
    dark: false
  },
  layout: {
    title: '地图工具',
    locale: false, // 默认开启，如无需菜单国际化可关闭
  },
  proxy: {
    // 1. 凡是 /api 开头的请求，转发给你的本地后端服务 (Node/Java/Python等)
    '/api': {
      target: 'http://localhost:8090', // 你的后端服务地址
      changeOrigin: true,
      // pathRewrite: { '^/api': '' },    // 如果后端接口不带 /api 前缀，则去掉
    },
  },
  request: {

  },
});
