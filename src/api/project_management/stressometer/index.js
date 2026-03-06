import request from '@/utils/request'

// 获取echarts数据
export const getStressometerEcharts = (id, code = null) => {
    let url = `/device/getStressometerEcharts?id=${id}`;
    if (code) {
        url += `&code=${code}`;
    }
    return request({
        url,
        method: "GET",
    });
};


//获取列表数据
export const getStressometerList = (query) => {
    return request({
        url: `/stressometer/list`,
        method: "GET",
        params: query
    });
}
