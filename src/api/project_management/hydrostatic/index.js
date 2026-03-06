import request from '@/utils/request'

// 获取echarts数据
export const gethydrostaticEcharts = (id, code = null) => {
    let url = `/device/gethydrostaticEcharts?id=${id}`;
    if (code) {
        url += `&code=${code}`;
    }
    return request({
        url,
        method: "GET",
    });
};

//查询静力水准仪数据列表
export const getHydrostaticList = (query) => {
    return request({
        url: `/system/hydrostatic/list`,
        method: "GET",
        params: query
    });
}

//查询静力水准仪数据列表
export const getThreeTypeList = (query) => {
    return request({
        url: `/system/hydrostatic/getThreeTypeList`,
        method: "GET",
        params: query
    });
}
