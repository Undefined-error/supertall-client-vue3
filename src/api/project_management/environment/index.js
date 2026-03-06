import request from '@/utils/request'

// 查询幕墙信息
export function getEnvironmentEcharts(query) {
    return request({
        url: '/system/environment/getDataInfo/'+query,
        method: 'get',
    })
}

