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
    // {
    //   path: "/test",
    //   name: '测试页',
    //   routes: [
    //     {
    //       path: "/test",
    //       component: "@/pages/test/index",
    //       name: '测试页1'
    //     },
    //     {
    //       path: "/test/list",
    //       component: "@/pages/test/list",
    //       name: '测试页2'
    //     },
    //   ]
    // },
  ],
  npmClient: 'npm',
  plugins: ['@umijs/plugins/dist/antd', '@umijs/plugins/dist/layout'],
  antd: {
    dark: false
  },
  layout: {
    title: '武汉市交行、招行布局',
    locale: false, // 默认开启，如无需菜单国际化可关闭
  },
});
