import request from '@/utils/request'


export const getSales = () => {
    return request({
        url: "/system/inclinator/sales",
        method: "GET",
    })
}

export const getImportMsg = () => {
    return request({
        url: "/pmp/multimode/getImportMsg",
        method: "GET",
    })
}

export const list = (query) => {
    return request({
        url: "/pmp/multimode/list",
        method: "GET",
        params: query
    })
}


export function uploadExcel(data) {
  return request({
    url: '/pmp/multimode/import',
    method: 'post',
    headers: {
          "Content-Type": "multipart/form-data"
      },
    data: data
  })
}

export const downloadTemplate = (query) => {
    return request({
        url: "/pmp/multimode/downloadTemplate",
        method: "GET",
        params: query,
        responseType: 'blob' // 新增响应类型
    })
}

export const exprot = (query) => {
    return request({
        url: "/pmp/multimode/export",
        method: "POST",
        params: query,
        responseType: 'blob' // 新增响应类型
    })
}

export const remove = (query) => {
    return request({
        url: "/pmp/multimode/remove",
        method: "get",
        params: query
    })
}
