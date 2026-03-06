import request from '@/utils/request'

// 查询长期服役性列表
export function listServiceability(query) {
    return request({
        url: '/system/serviceability/list',
        method: 'get',
        params: query
    })
}

// 查询长期服役性详细
export function getServiceability(id) {
    return request({
        url: '/system/serviceability/' + id,
        method: 'get'
    })
}

// 新增长期服役性
export function addServiceability(data) {
    return request({
        url: '/system/serviceability',
        method: 'post',
        data: data
    })
}

// 修改长期服役性
export function updateServiceability(data) {
    return request({
        url: '/system/serviceability',
        method: 'put',
        data: data
    })
}

// 删除长期服役性
export function delServiceability(id) {
    return request({
        url: '/system/serviceability/' + id,
        method: 'delete'
    })
}


/**
 * 查询echarts数据
 * @param query
 * @returns {*}
 */
export function getServiceabilityEcharts() {
    return request({
        url: '/system/serviceability/getServiceabilityEcharts',
        method: 'get',
    })
}
