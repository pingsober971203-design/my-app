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

// 自适应将重复点（坐标完全相同）散开
// 圆形散开
const adjustCircularPosition = (lng, lat, index) => {
  const R = 0.0001; // 半径偏移约 1m
  const angle = index * (Math.PI / 6); // 每个点间隔 30°
  const offsetLng = lng + R * Math.cos(angle);
  const offsetLat = lat + R * Math.sin(angle);
  return [offsetLng, offsetLat];
}

export const adjustPosition = (position, map) => {
  const [lng, lat] = position;
  const key = `${lng},${lat}`;

  if (!map[key]) map[key] = 0;
  const index = map[key]++;
  // 第一个不偏移
  if (index === 0) return [lng, lat];

  return adjustCircularPosition(lng, lat, index);
}

/**
 * 姓名脱敏工具函数
 * @param {string} name - 原始姓名
 * @returns {string} - 脱敏后的姓名
 */
export const maskName = (name) => {
  if (!name || typeof name !== 'string') return '';

  const len = name.length;
  // 1. 如果是一个字（罕见）或空，直接返回
  if (len <= 1) return name;

  // 2. 如果是两个字：保留第一个，第二个变 *
  if (len === 2) {
    return name[0] + '*';
  }
  // 3. 如果是三个字及以上：保留头尾，中间全部替换为 *
  // 使用 repeat 根据中间字符的长度来生成对应数量的星号
  const firstChar = name[0];
  const lastChar = name[len - 1];
  const middleMask = '*'.repeat(len - 2);

  return firstChar + middleMask + lastChar;
}