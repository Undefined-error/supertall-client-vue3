import request from '@/utils/request'

// 查询长期服役振型列表
export function listMode(query) {
  return request({
    url: '/system/mode/list',
    method: 'get',
    params: query
  })
}

// 查询长期服役振型详细
export function getMode(id) {
  return request({
    url: '/system/mode/' + id,
    method: 'get'
  })
}

// 新增长期服役振型
export function addMode(data) {
  return request({
    url: '/system/mode',
    method: 'post',
    data: data
  })
}

// 修改长期服役振型
export function updateMode(data) {
  return request({
    url: '/system/mode',
    method: 'put',
    data: data
  })
}

// 删除长期服役振型
export function delMode(id) {
  return request({
    url: '/system/mode/' + id,
    method: 'delete'
  })
}


/**
 * 查询长期服役振型Echarts整合后的数据
 * @returns {*}
 */
export function getServiceVibrationModeEcharts() {
  return request({
    url: '/system/mode/getServiceVibrationModeEcharts',
    method: 'get'
  })
}
