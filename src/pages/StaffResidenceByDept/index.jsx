import React, { Component } from 'react';
import { Col, Button, Row, Slider, Segmented, Space, Checkbox, Upload, message } from 'antd';
import AdvancedMap from './components/map';
import { HomeOutlined, InsertRowBelowOutlined, UploadOutlined } from '@ant-design/icons';
import { uploadAndParseFile, queryDptLiveInfo } from '../../services/api';

class Index extends Component {
  constructor(props) {
    super(props);
    this.state = {
      centerLocation: 'isSoftDpt', // 软开：isSoftDpt, 分行：isProvinceBranch
      range: [0, 50], // 展示的距离范围
      filterRange: [0, 50], // 传递给地图子组件的下 
      isfilterFarDistance: false, // 是否查看居住距离远的同事
      loading: false // 上传文件时的 loading 状态
    }
  }

  handleUIChange = (value) => {
    this.setState({
      range: value
    })
  }

  componentDidMount() {
    this.queryDptLiveInfo()
  }

  queryDptLiveInfo = async () => {
    const res = await queryDptLiveInfo()
    if (res && res.success) {
      const newData = res.processed_data
      // 1. 更新 State，触发 componentDidUpdate
      this.setState({
        pointList: newData,
      });
      message.success('查询成功');
    } else {
      message.error('获取地图数据源失败，请上传员工居住信息');
    }
  }

  handleRangeChange = () => {
    this.setState({
      filterRange: this.state.range
    })
  }

  // 快捷筛选居住距离远的同事
  filterFarDistanceColleagues = () => {
    const { isfilterFarDistance } = this.state
    // 当前的操作是选中
    if (!isfilterFarDistance) {
      this.setState({
        filterRange: [18, 50],
        range: [18, 50],
        isfilterFarDistance: true
      })
      // 当前的操作是取消选中
    } else {
      this.setState({
        filterRange: [0, 50],
        range: [0, 50],
        isfilterFarDistance: false
      })
    }
  }

  // 改变地图中心点，并且重置选择项（距离，是否展示住得远员工）
  handleCenterChange = (value) => {
    this.setState({
      centerLocation: value,
      filterRange: [0, 50],
      isfilterFarDistance: false,
      range: [0, 50]
    })
  }

  // --- 上传文件解析 ---
  handleUpload = async ({ file, onSuccess, onError }) => {

    this.setState({ loading: true });
    const formData = new FormData();
    formData.append('file', file);
    try {
      // 调用后端解析接口
      const res = await uploadAndParseFile(file);
      if (res && res.success) {
        const newData = res.processed_data
        // 1. 更新 State，触发 componentDidUpdate
        this.setState({
          pointList: newData,
          loading: false
        });
        // 2. 持久化存储（覆盖本地数据）
        localStorage.setItem('temp_map_data', JSON.stringify(newData));

        message.success('解析成功，地图已更新');
        onSuccess('ok');
      } else {
        throw new Error(res.msg || '解析异常');
      }
    } catch (err) {
      console.error(err);
      this.setState({ loading: false });
      message.error('上传失败，请检查文件格式');
      onError(err);
    }
  };

  render() {
    const { filterRange, centerLocation, range, isfilterFarDistance, loading, pointList } = this.state;
    return (
      <div style={{ width: '100%', height: '500px' }}>
        <Row gutter={20} align="middle" style={{ marginBottom: 24, padding: '10px 0' }}>
          <Col span={5}>
            <Space size="middle">
              <span>请选择中心点：</span>
              <Segmented
                value={this.state.centerLocation}
                shape="round"
                options={[
                  { value: 'isSoftDpt', icon: <InsertRowBelowOutlined />, label: '软开' },
                  { value: 'isProvinceBranch', icon: <HomeOutlined />, label: '分行' },
                ]}
                onChange={this.handleCenterChange}
              />
            </Space>
          </Col>
          <Col span={10}>
            {/* <Space size="small" style={{ width: '100%' }}> */}
            {/* 距离标签，显示实时拖动的 range */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ whiteSpace: 'nowrap', flex: 0.35 }}>
                距离范围：
                <b style={{ color: '#1890ff' }}>{range[0]} km - {range[1]} km</b>
              </span>
              {/* Slider 占据剩余空间 */}
              <Slider
                style={{ flex: 0.5 }}
                range // 开启双滑块模式
                min={0}
                max={50} // 这里必须设置一个合理的上限
                step={0.5} // 步长，支持小数
                defaultValue={[0, 50]}
                onChange={this.handleUIChange}
                value={range}
              />
              <Button
                type="primary"
                style={{ flex: 0.1, marginLeft: 20 }}
                onClick={this.handleRangeChange}
              >
                筛选
              </Button>
            </div>

            {/* </Space> */}
          </Col>
          <Col span={4}>
            <Space size="middle">
              <span>仅展示居住距离远的员工：</span>
              <Checkbox
                onChange={this.filterFarDistanceColleagues}
                checked={isfilterFarDistance}
              />
            </Space>
          </Col>
          <Col span={4}>
            <Upload
              customRequest={this.handleUpload}
              showUploadList={false}
              accept=".json,.xlsx,.csv" // 根据你后端支持的格式写
            >
              <Button icon={<UploadOutlined />} loading={loading}>上传员工居住信息</Button>
            </Upload>
          </Col>
        </Row>
        <br />
        <AdvancedMap
          centerLocation={centerLocation}
          filterRange={filterRange}
          isfilterFarDistance={isfilterFarDistance}
          pointList={pointList}
        />
      </div>
    );
  }
}

export default Index;