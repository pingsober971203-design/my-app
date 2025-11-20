import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { message } from 'antd';
import { initMapLoader } from '../../../utils/mapConfig'
import styles from "../index.less";
import AMapLoader from '@amap/amap-jsapi-loader';
import { pointsOfCMB_WC, pointsOfBocom_WC, textStyles, infoMationStyle } from '../../../const/points_WC'
import { pointsOfCMB_HS, pointsOfBocom_HS } from '../../../const/points_HS'
import { pointsOfCMB_HY, pointsOfBocom_HY } from '../../../const/points_HY'
import { pointsOfCMB_JH, pointsOfBocom_JH } from '../../../const/points_JH'
import imgCMB from '../../../assets/CMB.png'
import imgBOCOM from '../../../assets/BOCOM.png'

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
  layerOfCMB = null //   招行图层
  layerOfBocom = null // 交行图层
  layerOfCMBDetail = null
  layerOfBocomDetail = null
  infoWindow = null // 

  componentDidMount() {
    this.initMap(this.props.position)
  }

  componentDidUpdate(preProps) {
    const { position, showMode } = this.props
    if (preProps.position !== position) {
      this.initMap(position)
    }
    if (preProps.showMode !== showMode) {
      console.log('showMode是否已经更新：', showMode);
      this.toggleLayer(showMode)
      // this.createMarkerOfCMB()
      // this.createMarkerOfBocom()
      // this.createMarkerOfInfomation()
    }
  }

  initMap = (position) => {
    let { lng, lat } = position
    console.log(2232, lng, lat);

    initMapLoader({
      plugins: ["AMap.Scale", "AMap.Marker", "AMap.ToolBar", "AMap.IndoorMap", "AMap.MassMarks", "AMap.LabelsLayer", "AMap.LabelMarker", "AMap.InfoWindow"]
    }).then((AMap) => {
      this.map = new AMap.Map('mapContainer', {
        zoom: 11,
        viewMode: "2D",
        center: [lng, lat], //黄鹤楼地址
        mapStyle: "amap://styles/6a45d03d7e0d53e7c4c3b6a3d5e1c1b3",
        features: ['bg', 'road', 'building'] // 只保留背景、道路和建筑
      })
      this.initLayers();
    }).catch(e => {
      console.log(e);
    })
  }

  // 切换图层展示
  toggleLayer = (showMode) => {
    if (showMode.includes('showBocom')) {
      this.map.add(this.layerOfBocom)
    } else {
      this.map.remove(this.layerOfBocom)
    }
    if (showMode.includes('showCMB')) {
      this.map.add(this.layerOfCMB)
    } else {
      this.map.remove(this.layerOfCMB)
    }
    if (showMode.includes('showDetail') && showMode.includes('showBocom')) {
      this.map.add(this.layerOfBocomDetail)
    } else {
      this.map.remove(this.layerOfBocomDetail)
    }
    if (showMode.includes('showDetail') && showMode.includes('showCMB')) {
      this.map.add(this.layerOfCMBDetail)
    } else {
      this.map.remove(this.layerOfCMBDetail)
    }
  }

  // 使用 layer的方式创建海量点标记和标签
  initLayers = () => {
    const { showMode } = this.props
    // 创建多个 AMap.LabelsLayer 图层，来分别展示不同层级的
    this.layerOfCMB = new AMap.LabelsLayer({
      zooms: [2, 20],
      zIndex: 1000,
      collision: false,
      allowCollision: false,
    });
    this.layerOfBocom = new AMap.LabelsLayer({
      zooms: [2, 20],
      zIndex: 1000,
      collision: false,
      allowCollision: false,
    });
    this.layerOfCMBDetail = new AMap.LabelsLayer({
      zooms: [2, 20],
      zIndex: 1000,
      collision: false,
      allowCollision: false,
    });
    this.layerOfBocomDetail = new AMap.LabelsLayer({
      zooms: [2, 20],
      zIndex: 1000,
      collision: false,
      allowCollision: false,
    });
    this.infoWindow = new AMap.InfoWindow({
      content: '',  // 初始内容为空
      offset: new AMap.Pixel(16, -22),  // 设置弹窗的位置，使其显示在标记点的右侧
      isCustom: true,  // 自定义样式
      closeWhenClickMap: false,  // 点击地图时不关闭
      autoMove: true  // 自动调整位置
    })
    this.createMarkerOfCMB()
    this.createMarkerOfBocom()
    this.createMarkerOfCMBInfomation()
    this.createMarkerOfBocomInfomation()
    // 根据showMode将图层添加到地图
    if (showMode.includes('showBocom')) {
      this.map.add(this.layerOfBocom);
    }
    if (showMode.includes('showCMB')) {
      this.map.add(this.layerOfCMB);
    }
    if (showMode.includes('showDetail') && showMode.includes('showBocom')) {
      this.map.add(this.layerOfBocomDetail)
    }
    if (showMode.includes('showDetail') && showMode.includes('showCMB')) {
      this.map.add(this.layerOfCMBDetail)
    }
  }

  // 创建招行标记点
  createMarkerOfCMB = () => {
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    let pointsOfCMB = pointsOfCMB_HS.concat(pointsOfCMB_WC, pointsOfCMB_HY, pointsOfCMB_JH)

    pointsOfCMB.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        // rank: 1, //避让优先级
        icon: {
          image: imgCMB,
          size: [17, 25],
          anchor: "center",
        },
        // text: {
        //   content: item.name,
        //   direction: "bottom", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
        //   offset: [-2, 0], //在 direction 基础上的偏移量
        //   //文字样式
        //   style: textStyles[0]
        // },
        visible: this.showMarker(item.lvl)
      })
      markers.push(marker)

      // 监听鼠标悬浮事件
      marker.on('mouseover', (e) => {
        const content = `
        <div style="width: 200px; padding: 6px; background-color: white; border: 1px solid #ccc; border-radius: 5px;">
            <div style="font-weight: bold;padding-bottom: 3px">${item.name}</div>
            <div>${item.des}</div>
        </div>`;
        this.infoWindow.setContent(content)
        this.infoWindow.open(this.map, e.target.getPosition());
      });

      // 监听鼠标离开事件
      marker.on('mouseout', (e) => {
        this.infoWindow.close(this.map, e.target.getPosition()) // 鼠标离开时隐藏第二个标记
      });
    })

    this.layerOfCMB.add(markers)
    console.log('招行的标记点数：', pointsOfCMB.length);
  }

  // 创建交行标记点
  createMarkerOfBocom = () => {
    // 依次处理交行和招行的数据点, 并添加进layer
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    let pointsOfBocom = pointsOfBocom_HS.concat(pointsOfBocom_WC, pointsOfBocom_HY, pointsOfBocom_JH)

    pointsOfBocom.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        // rank: 1, //避让优先级
        icon: {
          image: imgBOCOM,
          size: [25, 25],
          anchor: "center",
        },
        visible: this.showMarker(item.lvl)
      })

      // 监听鼠标悬浮事件
      marker.on('mouseover', (e) => {
        const content = `
        <div style="width: 200px; padding: 6px; background-color: white; border: 1px solid #ccc; border-radius: 5px;">
            <div style="font-weight: bold;padding-bottom: 3px">${item.name}（${this.showBranchlvl(item.lvl)}）</div>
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

    this.layerOfBocom.add(markers)
    console.log('交行标记点数:', pointsOfBocom.length)
  }

  // 创建招行标记点详细信息
  createMarkerOfCMBInfomation = () => {
    // 依次处理交行和招行的数据点, 并添加进layer
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    let pointsOfCMB = pointsOfCMB_HS.concat(pointsOfCMB_WC, pointsOfCMB_HY, pointsOfCMB_JH)

    pointsOfCMB.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        text: {
          content: `${item.name}:${item.des}`,
          direction: "bottom", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
          offset: [0, 12], //在 direction 基础上的偏移量
          //文字样式
          style: infoMationStyle
        },
        visible: this.showMarker(item.lvl)
      })
      markers.push(marker)
    })


    this.layerOfCMBDetail.add(markers)
  }

  // 创建交行标记点详细信息
  createMarkerOfBocomInfomation = () => {
    // 依次处理交行和招行的数据点, 并添加进layer
    // 注意，不同类型的maker即使zIndex一样，也会相互覆盖。
    let markers = []

    let pointsOfBocom = pointsOfBocom_HS.concat(pointsOfBocom_WC, pointsOfBocom_HY, pointsOfBocom_JH)

    pointsOfBocom.map(item => {
      let marker = new AMap.LabelMarker({
        zIndex: 1,
        position: item.position,
        text: {
          content: item.name,
          direction: "bottom", //文字方向，有 icon 时为围绕文字的方向，没有 icon 时，则为相对 position 的位置
          offset: [0, 12], //在 direction 基础上的偏移量
          //文字样式
          style: infoMationStyle
        },
        visible: this.showMarker(item.lvl)
      })
      markers.push(marker)
    })
    this.layerOfBocomDetail.add(markers)
  }

  // 展示网点等级
  showBranchlvl = (lvl) => {
    switch (true) {
      case lvl === 0:
        return '省分行'
      case lvl === 1:
        return '中心支行'
      case lvl === 2:
        return '普通支行'
      case lvl === 3:
        return '社区支行'
      case lvl === 4:
        return '非中心支行但规模较大'
      default:
        break;
    }
  }

  // 根据当前选择情况决定该点是否展示
  showMarker = (lvl) => {
    const { showMode } = this.props
    const EUM = {
      0: 'showLvl0',
      1: 'showLvl1',
      2: 'showLvl2',
      3: 'showLvl3',
      4: 'showLvl4',

    }
    console.log(EUM[lvl], showMode.includes(EUM[lvl]));

    return showMode.includes(EUM[lvl])
  }

  render() {
    return (
      <div id="mapContainer" className={styles.container} style={{ height: '800px' }} >
      </div>
    );
  }
}

export default AdvancedMap;
