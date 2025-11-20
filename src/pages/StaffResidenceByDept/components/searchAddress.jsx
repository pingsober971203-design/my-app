import React, { Component } from 'react';
import { Select } from 'antd';
import { initMapLoader } from '../../../utils/mapConfig'

const { Option } = Select;
window._AMapSecurityConfig = {
  securityJsCode: "51c5d0f8116ceabd667063d078c45c8a",
};
class SearchAddress extends Component {
  constructor(props) {
    super(props);
    this.state = {
      positionList: [],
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

  render() {
    const { addressName } = this.props
    const { positionList } = this.state;
    return (
      <div>
        <p>请选择您要查看的区域：</p>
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
        </Select>
      </div>
    );
  }
}

export default SearchAddress;