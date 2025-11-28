// src/services/map.js
import { request } from 'umi';

/**
 * 接口：上传文件并解析
 * 说明：将文件发给后端，后端解析并写入 map-data.json
 */
export async function uploadAndParseFile(file) {
  const formData = new FormData();
  formData.append('file', file, file.name);

  // 发送到 /api/upload proxy 转发给 http://localhost:8090/upload
  return request('/api/upload', {
    method: 'POST',
    data: formData,
    // requestType: 'form', // 声明这是表单上传
  });
}

export async function queryDptLiveInfo() {
  // 发送到 /api/upload proxy 转发给 http://localhost:8090/query
  return request('/api/query', {
    method: 'GET',
  });
}

