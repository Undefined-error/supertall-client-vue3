import request from '@/utils/request'

// 查询振动 风速风向列表
export function listVibrate(query) {
    return request({
        url: '/system/vibrate/list',
        method: 'get',
        params: query
    })
}

// 查询振动 风速风向详细
export function getVibrate(id) {
    return request({
        url: '/system/vibrate/' + id,
        method: 'get'
    })
}

// 新增振动 风速风向
export function addVibrate(data) {
    return request({
        url: '/system/vibrate',
        method: 'post',
        data: data
    })
}

// 修改振动 风速风向
export function updateVibrate(data) {
    return request({
        url: '/system/vibrate',
        method: 'put',
        data: data
    })
}

// 删除振动 风速风向
export function delVibrate(id) {
    return request({
        url: '/system/vibrate/' + id,
        method: 'delete'
    })
}


// 查询振动 风速风向列表
export function getEchartData(query) {
    return request({
        url: '/system/vibrate/getEchartData',
        method: 'get',
        params: query
    })
}
