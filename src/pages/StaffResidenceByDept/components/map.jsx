import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { message, Upload, Icon, Anchor } from 'antd';
import { request } from 'umi';
import styles from "../index.less";
import { initMapLoader } from '../../../utils/mapConfig'
import { pointsOfStaffLive, data } from '../../../const/points_staffLive';
import star from '../../../assets/star.png'
import placeholder from '../../../assets/placeholder.png'

class AdvancedMap extends Component {
  static propTypes = {
    position: PropTypes.object,
    plugins: PropTypes.array,
  };

  static defaultProps = {

    position: {
      lng: 116.389246,
      lat: 39.88091,
    },
    plugins: ["ToolBar", 'Scale']
  };

  constructor(props) {
    super(props);
  }

  map = null  // 初始化地图
  layer = null // 初始化图层
  infoWindow = null // 
  pointsOfStaffLive = [] // 人员分布点位
  centerPoint = 'C5' // 中心点，默认是'C5'，分行是 'provinceBranch'

  componentDidMount() {
    this.initMap(this.props.position)
    this.addDistanceProps(data.processed_data, {
      'C5': [114.302467, 30.544649], // 软开
      'provinceBranch': [114.302467, 30.544649], // 分行
    })
  }

  componentDidUpdate(preProps) {
    if (preProps.position !== this.props.position)
      this.initMap(this.props.position)
  }

  // 页面加载或者上传成功后，获取点位数据
  fetchPoints = async () => {
    try {
      const response = await request('/api/pointsOfStaffLive')
      if (response && response.success) {
        this.setState({
          pointsOfStaffLive: response.data || []
        })
      }
    } catch (error) {
      console.log(error);
    }
  }

  // 获取两个坐标点之间的距离
  getDistanceFromTwoPoint = (start, end) => {
    const distance = AMap.GeometryUtil.distance(start, end)
    return (distance / 1000).toFixed(2)
  }

  // 为每个节点添加到指定点（分行/软开）的距离
  addDistanceProps = (pointArr, specifiedLocations) => {
    pointArr.map(item => {
      Object.entries(specifiedLocations).forEach(([locationName, endLocation]) => {
        item[locationName] = this.getDistanceFromTwoPoint(item.position, endLocation)
      })
    })
  }

  // 筛选当前满足条件的点
  filterPoints = (pointArr, condition) => {
    if (this.centerPoint === 'provinceBranch') {
      return pointArr.filter(item => item.provinceBranch >= condition[0] && item.provinceBranch < condition[1])
    } else if (this.centerPoint === 'C5') {
      return pointArr.filter(item => item.c5 >= condition[0] && item.provinceBranch < condition[1])
    }
  }


  initMap = (position) => {
    let { lng, lat } = position
    initMapLoader({
      plugins: ["AMap.Scale", "AMap.Marker", "AMap.ToolBar", "AMap.IndoorMap", "AMap.MassMarks", "AMap.LabelsLayer", "AMap.LabelMarker", "AMap.InfoWindow"]
    }).then((AMap) => {
      this.map = new AMap.Map('mapContainer', {
        zoom: 11,
        viewMode: "3D",
        center: [lng, lat], //黄鹤楼地址
        features: ['bg', 'road']
      })
      this.createLayers();
    }).catch(e => {
      console.log(e);
    })
  }

  // 使用 layer的方式创建海量点标记和标签
  createLayers = () => {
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
    this.createMarker()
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
  createMarker = () => {
    // 依次处理交行和招行的数据点, 并添加进layer
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    // pointsOfStaffLive.map(item => {
    data.processed_data.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        icon: {
          image: placeholder,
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
        extData: this.getDistanceFromTwoPoint(item.position, [114.403287, 30.474296])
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
      console.log(marker._originOpts.extData);

    })

    const C5placeLoctionMaker = new AMap.LabelMarker({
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
    markers.push(C5placeLoctionMaker)

    this.layer.add(markers)
    console.log('人员数量：', markers.length);
  }

  render() {
    return (
      <div id="mapContainer" className={styles.container} style={{ height: '800px' }} >
      </div>
    );
  }
}

export default AdvancedMap;
