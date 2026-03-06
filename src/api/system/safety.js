import request from '@/utils/request'

// 查询结构安全列表
export function listSafety(query) {
  return request({
    url: '/system/safety/list',
    method: 'get',
    params: query
  })
}

// 查询结构安全详细
export function getSafety(id) {
  return request({
    url: '/system/safety/' + id,
    method: 'get'
  })
}

// 新增结构安全
export function addSafety(data) {
  return request({
    url: '/system/safety',
    method: 'post',
    data: data
  })
}

// 修改结构安全
export function updateSafety(data) {
  return request({
    url: '/system/safety',
    method: 'put',
    data: data
  })
}

// 删除结构安全
export function delSafety(id) {
  return request({
    url: '/system/safety/' + id,
    method: 'delete'
  })
}
