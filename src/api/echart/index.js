import request from '@/utils/request'

// 环境
export const getWebInfo = (projectId) => {
    return request({
        url: `/pmp/environment/getWebInfo/${projectId}`,
        method: "get",
    })
}

// 负荷率
export const getRateInfo = (projectId) => {
    return request({
        url: `/pmp/rate/getWebInfo/${projectId}`,
        method: "get",
    })
}

// 制冷散热
export const getMonthInfo = (projectId) => {
    return request({
        url: `/pmp/month/getWebInfo/${projectId}`,
        method: "get",
    })
}

// 小块内容
export const getCompareInfo = (projectId) => {
    return request({
        url: `/pmp/compare/getWebInfo/${projectId}`,
        method: "get",
    })
}