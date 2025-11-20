const isRevertNum = (num) => {
  let numToStr = String(num).split("")
  let newNum = Number([...numToStr].reverse().join(""))
  console.log(numToStr, typeof (newNum), typeof (num));

  return num === newNum
}

console.log(isRevertNum(1234321));
