import request from '@/utils/request'

// 获取echarts数据
/**
 * 获取频率
 * @param query
 * @returns {*}
 */
export function listFrequency(type) {  // 参数改为直接接收类型
    return request({
        url: `/system/safety/getSafetyFromEcharts/${type}`,  // 使用路径参数格式
        method: 'get'
    })
}

export function listInclination(type) {  // 参数改为直接接收类型
    return request({
        url: `/system/safety/getSafetyFromEcharts/${type}`,  // 路径参数保持一致
        method: 'get'
    })
}
