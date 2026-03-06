import request from '@/utils/request'

// 查询星载数据列表
export function listSpaceborne(query) {
    return request({
        url: '/system/spaceborne/list',
        method: 'get',
        params: query
    })
}

// 查询星载数据详细
export function getSpaceborne(id) {
    return request({
        url: '/system/spaceborne/' + id,
        method: 'get'
    })
}

// 新增星载数据
export function addSpaceborne(data) {
    return request({
        url: '/system/spaceborne',
        method: 'post',
        data: data
    })
}

// 修改星载数据
export function updateSpaceborne(data) {
    return request({
        url: '/system/spaceborne',
        method: 'put',
        data: data
    })
}

// 删除星载数据
export function delSpaceborne(id) {
    return request({
        url: '/system/spaceborne/' + id,
        method: 'delete'
    })
}

//
export function getInfoToWeb(query) {
    return request({
        url: '/system/spaceborne/getInfoToWeb',
        method: 'get',
        params: query
    }) 
}
