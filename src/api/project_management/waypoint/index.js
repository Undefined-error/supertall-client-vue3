import request from '@/utils/request'

// 查询无人机航点列表
export function listWaypoints(query) {
    return request({
        url: '/system/waypoints/list',
        method: 'get',
        params: query
    })
}

// 查询无人机航点详细
export function getWaypoints(id) {
    return request({
        url: '/system/waypoints/' + id,
        method: 'get'
    })
}

// 新增无人机航点
export function addWaypoints(data) {
    return request({
        url: '/system/waypoints',
        method: 'post',
        data: data
    })
}

// 修改无人机航点
export function updateWaypoints(data) {
    return request({
        url: '/system/waypoints',
        method: 'put',
        data: data
    })
}

// 删除无人机航点
export function delWaypoints(id) {
    return request({
        url: '/system/waypoints/' + id,
        method: 'delete'
    })
}


// 批量导入图片
// 修改批量导入接口
// 修正接口路径（保持与路由一致）
export function uploadDjiPhotos(data) {
    return request({
      url: '/system/waypoints/uploadDjiPhotos',  // 增加斜杠保持路径规范
      method: 'post',
      data,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
}