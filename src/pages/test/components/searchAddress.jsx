import React, { Component } from 'react';
import { Select, Checkbox } from 'antd';
import { initMapLoader } from '../../../utils/mapConfig'

const { Option } = Select;
const { Group } = Checkbox
window._AMapSecurityConfig = {
  securityJsCode: "51c5d0f8116ceabd667063d078c45c8a",
};
class SearchAddress extends Component {
  constructor(props) {
    super(props);
    this.state = {
      positionList: [],
      positionList: [],
      // checkedValues: ['showBocom', 'showCMB', 'showLvl3', 'showLvl0', 'showLvl1', 'showLvl2', 'showLvl4'], // 多选项目
      checkedValues: ['showBocom', 'showCMB'], // 多选项目
    }
  }

  componentDidMount() {
    this.initMap()
  }

  initMap = () => {
    initMapLoader({
          plugins: ["AMap.PlaceSearch"]
        }).catch(e => {
          console.log(e);
        })
  }

  onSearch = (val) => {
    console.log('11111');

    const place = new window.AMap.PlaceSearch({
      pageSize: 10,
      pageIndex: 1,
      city: '黄鹤楼',
    })

    place.search(val, (status, result) => {
      if (status === 'complete' && result.info === 'OK') {
        const { poiList: { pois } } = result
        if (pois && Array.isArray(pois)) {
          this.setState({
            positionList: pois
          })
        }
      }

    })
  }

  debounce = (fn, time) => {
    let timerId = null;
    return function (val) {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      timerId = setTimeout(() => {
        fn.call(this, val)
      }, time)
    }
  }

  // 选中Seleect框中触发回调，改变父组件的position和addressName
  onChange = (id) => {
    const { positionList } = this.state;
    const { changeAddressName, changePosition } = this.props;
    for (const item of positionList) {
      const { name: itemName, id: itemId } = item;
      if (itemId === id) {
        const { location: { lng, lat } } = item;
        const position = { lng, lat };
        changePosition(position)
        changeAddressName(itemName)
      }
    }
  }

  // 处理多选框的值改变
  handleChange = (checkedValues) => {
    this.setState({ checkedValues });
    this.props.changeShow(checkedValues)
  };

  render() {
    const { addressName } = this.props
    const { positionList } = this.state;
    const opitons = [
      {label: '交行网点', value: 'showBocom'},
      {label: '招行网点', value: 'showCMB'},
      {label: '网点介绍', value: 'showDetail'},
      // {label: '展示社区支行', value: 'showLvl3'},
      // {label: '展示普通支行', value: 'showLvl2'},
      // {label: '展示中心支行', value: 'showLvl1'},
      // {label: '展示省分行', value: 'showLvl0'},
    ]
    return (
      <div>
        {/* <p>展示网点名称：</p>
        <Select
          value={addressName}
          style={{ width: 400 }}
          showSearch
          placeholder="请输入地址"
          onSearch={this.debounce((val) => this.onSearch(val), 300)}
          onChange={this.onChange}
          optionFilterProp="children"
        >
          {
            positionList.map(item =>
              <Option key={item.id} value={item.id}>{item.name}</Option>
            )
          }
        </Select> */}
        <div style={{ padding: '20px' }}>
          <Group
            options={opitons}
            value={this.state.checkedValues}
            onChange={this.handleChange}
          />
        </div>
      </div>
    );
  }
}

export default SearchAddress;