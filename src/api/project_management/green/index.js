import request from '@/utils/request'

//查询环境分页列表
export const getEnvironmentList = (params) => {
    return request({
        url: `/pmp/environment/list`,
        method: "GET",
        params,
    });
}

//查询负荷率分页列表
export const getRateList = (params) => {
    return request({
        url: `/pmp/rate/list`,
        method: "GET",
        params,
    });
}

//查询月度数据分页列表
export const getMonthList = (params) => {
    return request({
        url: `/pmp/month/list`,
        method: "GET",
        params,
    });
}

//查询对比数据分页列表
export const getCompareList = (params) => {
    return request({
        url: `/pmp/compare/list`,
        method: "GET",
        params,
    });
}

// 对比数据修改接口
export const fixCompare = (data) => {
    return request({
        url: `/pmp/compare/edit`,
        method: "POST",
        data,
    });
}
