import AMapLoader from '@amap/amap-jsapi-loader';

// 高德地图全局配置
export const mapConfig = {
  key: 'd479095c601769a86be74bbfcf41d6a2', // 只用改一处
  version: '2.0',
  plugins: ['AMap.PlaceSearch'], // 公共插件
  // 其他公共配置项
};

// 地图初始化函数
export const initMapLoader = (customConfig = {}) => {
  return AMapLoader.load({
    ...mapConfig,
    ...customConfig, // 允许组件自定义覆盖
  });
};
