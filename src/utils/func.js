/**
 * 计算两个坐标点之间的距离
 * @param {Array} start - 起点 [经度, 纬度]
 * @param {Array} end   - 终点 [经度, 纬度]
 * @returns {number} 距离 (单位: 千米 km)
 */
export const getDistanceFromTwoPoint = (start, end) => {

  const [lat1, lng1] = start
  const [lat2, lng2] = end
  // 地球半径，平均约为 6371km
  const R = 6371;

  // 将角度转换为弧度
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance.toFixed(2); // 返回距离，单位是千米
}
