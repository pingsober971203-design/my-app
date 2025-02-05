import { defineConfig } from "umi";

export default defineConfig({
  routes: [
    { path: "/", component: "index" },
    { path: "/docs", component: "docs" },
    { path: "/test/", component: "test/index" },
  ],
  npmClient: 'npm',
  plugins: ['@umijs/plugins/dist/antd'],
  antd: {}
});
