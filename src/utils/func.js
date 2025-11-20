export default getDistanceFromTwoPoint =  (start,end) => {
  const distance = AMap.GeometryUtil.distance(start, end)
  return (distance/1000).toFixed(2)
}