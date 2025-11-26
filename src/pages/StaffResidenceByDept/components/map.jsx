import React, { Component } from 'react';
import { message, Anchor } from 'antd';
import { request } from 'umi';
import styles from "../index.less";
import { initMapLoader } from '../../../utils/mapConfig'
import { data } from '../../../const/points_staffLive';
import star from '../../../assets/star.png'
import placeholderRed from '../../../assets/placeholderRed.png'
import placeholderBlue from '../../../assets/placeholderBlue.png'
import { getDistanceFromTwoPoint } from '../../../utils/func'

class AdvancedMap extends Component {

  constructor(props) {
    super(props);
  }

  map = null  // 初始化地图
  layer = null // 初始化图层
  infoWindow = null // 
  pointsOfStaffLive = [] // 人员分布点位
  centerPoint = 'softDpt' // 中心点，默认是'softDpt'，分行是 'provinceBranch'

  // 为每个节点添加到指定点（分行/软开）的距离
  addDistanceProps = (pointArr, specifiedLocations) => {
    pointArr.map(item => {
      Object.entries(specifiedLocations).forEach(([locationName, endLocation]) => {
        item[locationName] = getDistanceFromTwoPoint(item.position, endLocation)
      })
    })
    this.setState({
      pointsOfStaffLive: pointArr
    })
  }

  // 筛选当前满足条件的点
  filterPoints = (pointArr, condition) => {
    const { centerLocation } = this.props
    if (centerLocation === 'isSoftDpt') {
      return pointArr.filter(item => item.softDpt >= condition[0] && item.softDpt < condition[1])
    } else if (centerLocation === 'isProvinceBranch') {
      return pointArr.filter(item => item.provinceBranch >= condition[0] && item.provinceBranch < condition[1])
    }
  }

  componentDidMount() {
    this.initMap(this.props.centerLocation, this.props.filterRange)
    // 为每个点增加两个距离属性，在使用接口后，记得把它放在请求数据的setState的第二个参数里
    this.addDistanceProps(data.processed_data, {
      'softDpt': [114.403287, 30.474296], // 软开
      'provinceBranch': [114.2811, 30.601991], // 分行
    })
  }

  getLocation = (centerLocation) => {
    if (centerLocation === 'isSoftDpt') {
      return { lng: 114.403287, lat: 30.474296 }
    } else if (centerLocation === 'isProvinceBranch') {
      return { lng: 114.302467, lat: 30.544649 }
    } else return { lng: 114.302467, lat: 30.544649 }
  }

  componentDidUpdate(preProps) {
    const { centerLocation, filterRange } = this.props
    const location = this.props.centerLocation === 'isSoftDpt' ? '软件园C5' : '交通银行湖北省分行'

    if (preProps.centerLocation !== centerLocation || preProps.filterRange !== filterRange) {
      message.success(`地图已更新,当前中心点位于：${location}`)
      this.initMap(centerLocation, filterRange)
    }

  }

  // 页面加载或者上传成功后，获取点位数据
  fetchPoints = async () => {
    try {
      const response = await request('/api/upload')
      if (response && response.success) {
        this.setState({
          pointsOfStaffLive: response.data || []
        })
      }
    } catch (error) {
      console.log(error);
    }
  }

  initMap = (centerLocation, filterRange) => {
    console.log('初始化了地图');

    const position = this.getLocation(centerLocation)

    let { lng, lat } = position
    initMapLoader({
      plugins: ["AMap.Scale", "AMap.Marker", "AMap.ToolBar", "AMap.IndoorMap", "AMap.MassMarks", "AMap.LabelsLayer", "AMap.LabelMarker", "AMap.InfoWindow"]
    }).then((AMap) => {
      this.map = new AMap.Map('mapContainer', {
        zoom: this.props.isfilterFarDistance ? 11 : 12,
        viewMode: "3D",
        center: [lng, lat], // 中心位置地址
        features: ['bg', 'road']
      })
      this.createLayers(filterRange);
    }).catch(e => {
      console.log(e);
    })
  }

  // 使用 layer的方式创建海量点标记和标签
  createLayers = (filterRange) => {
    // 创建 AMap.LabelsLayer 图层
    this.layer = new AMap.LabelsLayer({
      zooms: [2, 20],
      zIndex: 1000,
      collision: false,
    });
    // 将图层添加到地图
    this.map.add(this.layer);

    this.infoWindow = new AMap.InfoWindow({
      content: '',  // 初始内容为空
      offset: new AMap.Pixel(16, -22),  // 设置弹窗的位置，使其显示在标记点的右侧
      isCustom: true,  // 自定义样式
      closeWhenClickMap: false,  // 点击地图时不关闭
      autoMove: true  // 自动调整位置
    })
    this.createMarker(filterRange)
  }

  textStyle = {
    fontSize: 12,
    fontWeight: 'normal',
    fillColor: 'rgb(10, 28, 189)',
    fold: true,
    backgroundColor: 'rgba(255, 255, 255,0.5)',
    // borderColor: 'rgb(72, 80, 123)',
    // borderWidth: 1,
    // padding: '2, 5',
  };
  // 创建标记点
  createMarker = (filterRange) => {
    // 依次处理交行和招行的数据点, 并添加进layer
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    const res = this.filterPoints(this.state.pointsOfStaffLive, filterRange)

    res.map(item => {
      // data.processed_data.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        icon: {
          image: this.props.isfilterFarDistance ? placeholderRed : placeholderBlue,
          size: [25, 25],
          anchor: 'center'
        },
        text: {
          content: item.name,
          direction: "left", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
          offset: [-2, 0], //在 direction 基础上的偏移量
          //文字样式
          style: this.textStyle
        },
      })

      // 监听鼠标悬浮事件
      marker.on('mouseover', (e) => {
        const content = `
        <div style="width: 200px; padding: 6px; background-color: white; border: 1px solid #ccc; border-radius: 5px;">
            <div style="font-weight: bold;padding-bottom: 3px">${item.name}</div>
            <div>${item.address}</div>
        </div>`;
        this.infoWindow.setContent(content)
        this.infoWindow.open(this.map, e.target.getPosition());
      });

      // 监听鼠标离开事件
      marker.on('mouseout', (e) => {
        this.infoWindow.close(this.map, e.target.getPosition()) // 鼠标离开时隐藏第二个标记
      });
      markers.push(marker)

    })

    // 添加软开和分行本部两个节点
    const softDptMaker = new AMap.LabelMarker({
      position: [114.403287, 30.474296],
      icon: {
        image: star,
        size: [25, 25],
        anchor: 'center'
      },
      text: {
        content: '软开本部',
        direction: "top", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
        offset: [-2, 0], //在 direction 基础上的偏移量
        //文字样式
        style: styles.textStyle
      },
    })
    const provinceBranchMaker = new AMap.LabelMarker({
      position: [114.2811, 30.601991],
      icon: {
        image: star,
        size: [25, 25],
        anchor: 'center'
      },
      text: {
        content: '分行',
        direction: "bottom", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
        offset: [-2, 0], //在 direction 基础上的偏移量
        //文字样式
        style: styles.textStyle
      },
    })
    markers.push(softDptMaker, provinceBranchMaker)

    this.layer.add(markers)
    console.log('筛选后人员数量：', markers.length);
  }

  render() {
    return (
      <div id="mapContainer" className={styles.container} style={{ height: '800px' }} >
      </div>
    );
  }
}

export default AdvancedMap;
