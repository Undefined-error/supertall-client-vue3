import request from '@/utils/request'

// 查询幕墙信息
export function getCurtainWallList(query) {
    return request({
        url: '/curtainWallEvaluation/getCurtainWallList',
        method: 'get',
        params: query
    })
}

