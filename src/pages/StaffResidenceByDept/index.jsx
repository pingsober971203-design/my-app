import React, { Component } from 'react';
import { Col, Input, Row } from 'antd';

import SearchAddress from './components/searchAddress'
import AdvancedMap from './components/map';

class Index extends Component {
  constructor(props) {
    super(props);
    this.state = {
      position: {
        lng: 114.302467, 
        lat: 30.544649,
      },
      addressName: ''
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

  render() {
    const { position, addressName } = this.state;
    return (
      <div style={{ width: '100%', height: '500px' }}>
        <Row gutter={24}>
          <Col span={8}>
            <SearchAddress
              changePosition={this.changePosition}
              changeAddressName={this.changeAddressName}
              addressName={addressName}
            />
          </Col>
        </Row>
        <br />
        <AdvancedMap
          position={position}
          changePosition={this.changePosition}
          changeAddressName={this.changeAddressName}
        />
      </div>
    );
  }
}

export default Index;