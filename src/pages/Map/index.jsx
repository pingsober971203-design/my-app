import React, { Component } from 'react';
import { Col, Input, Row } from 'antd';

import SearchAddress from './components/searchAddress'
import AdvancedMap from './components/advancedMap';

class Index extends Component {
  constructor(props) {
    super(props);
    this.state = {
      position: {
        lng: 114.302467, 
        lat: 30.544649,
      },
      addressName: '',
      showMode: ['showBocom', 'showCMB', 'showLvl3', 'showLvl0', 'showLvl1', 'showLvl2', 'showLvl4'],
    }
  }

  changePosition = (value) => {
    this.setState({
      position: value
    })
  }

  changeAddressName = (value) => {
    this.setState({
      addressName: value
    })
  }

  changeShow = (value) => {
    this.setState({
      showMode: value
    })
  }

  render() {
    const { position, addressName, showMode } = this.state;
    return (
      <div style={{ width: '100%', height: '500px' }}>
        <Row gutter={24}>
          <Col span={8}>
            <SearchAddress
              changePosition={this.changePosition}
              changeAddressName={this.changeAddressName}
              changeShow={this.changeShow}
              addressName={addressName}
            />
          </Col>
        </Row>
        <br />
        <AdvancedMap
          position={position}
          showMode={showMode}
          changePosition={this.changePosition}
          changeAddressName={this.changeAddressName}
        />
      </div>
    );
  }
}

export default Index;