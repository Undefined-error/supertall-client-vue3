import request from '@/utils/request'

//查询静力水准仪数据列表
export const getInclinatorList = (query) => {
    return request({
        url: `/system/inclinator/list`,
        method: "GET",
        params: query
    });
}
