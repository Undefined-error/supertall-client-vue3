import request from '@/utils/request'

export const preserve = (deviceInfo = {}) => {
  return request({
      url: "/device/",
      method: "POST",
      data: deviceInfo,
      headers: {
          "Content-Type": "multipart/form-data"
      }
  })
}

export const update = (deviceInfo = {}) => {
    return request({
        url: "/device/",
        method: "PUT",
        data: deviceInfo,
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })
}

export const lists = (data) => {
    return request({
        url: "/device/",
        method: "GET",
        params: data
    })
}
export const allList = (data) => {
    return request({
        url: "/device/allList",
        method: "GET",
        params: data
    })
}

export const del = (id) => {
    return request({
        url: "/device/",
        method: "DELETE",
        data: {
            id: id
        }
    })
}

export const query = (data) => {
    return request({
        url: "/device/query",
        method: "GET",
        params: data
    })
}

/**
 * 静力水准仪数据
 * @param code
 * @returns {*}
 */
export const hydrostatic = (code) => {
    return request({
        url: "/device/hydrostatic/?code=" + code,
        method: "GET",
        headers: {},
    })
}

/**
 * 倾角仪数据
 * @param code
 * @returns {*}
 */
export const inclinator = (code) => {
    return request({
        url: "/device/inclinator/?code=" + code,
        method: "GET",
        headers: {},
    })
}
export const getStressometer = (code) => {
    return request({
        url: "/device/getStressometer/?code=" + code,
        method: "GET",
        headers: {},
    })
}

/**
 * 静力水准仪告警数据
 * @param code
 */

export const hydrostaticWaring = (params = {}) => {
    return request({
        url: "/device/hydrostaticWaring",
        method: "GET",
        headers: {},
        params: params
    })
}
export const inclinatorWaring = (params = {}) => {
    return request({
        url: "/device/inclinatorWaring",
        method: "GET",
        headers: {},
        params: params
    })
}
export const stressometerWaring = (params = {}) => {
    return request({
        url: "/device/stressometerWaring",
        method: "GET",
        headers: {},
        params: params
    })
}


export const getHydrostaticByDate = (code, date, endDate) => {

    return request({
        url: "/device/getHydrostaticByDate",
        method: "GET",
        headers: {},
        params: {
            code: code,
            beginDate: date.toLocaleDateString(),
            endDate: endDate === null ? new Date().toLocaleDateString() : endDate.toLocaleDateString()
        }
    })
}

export const getInclinatorByDate = (code, date, endDate) => {

    return request({
        url: "/device/getInclinatorByDate",
        method: "GET",
        headers: {},
        params: {
            code: code,
            beginDate: date.toLocaleDateString(),
            endDate: endDate === null ? new Date().toLocaleDateString() : endDate.toLocaleDateString()
        }
    })
}

export const getStressometerByDate = (code, date, endDate) => {
    return request({
        url: "/device/getStressometerByDate",
        method: "GET",
        headers: {},
        params: {
            code: code,
            beginDate: date.toLocaleDateString(),
            endDate: endDate === null ? new Date().toLocaleDateString() : endDate.toLocaleDateString()
        }
    })
}
