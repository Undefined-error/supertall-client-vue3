import request from '@/utils/request'


/**
 * 导入
 * @param data
 * @returns {*}
 */
export const importGraph = (data) => {
    return request({
        url: "/graph/import",
        method: "POST",
        data: data,
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })
}

/**
 * 查询
 * @param name
 * @returns {*}
 */
export const getGraph = () => {
    return request({
        url: "/graph/data",
        method: "GET",
    })
}


/**
 * 模糊查询图谱
 * @param name
 * @returns {*}
 */
export const getNodeList = (keyword) => {
    return request({
        url: "/node/like/" + keyword,
        method: "GET"
    })
}
/**
 * 查节点关系
 * @param source
 * @returns {*}
 */
export const getGraphList = (source) => {
    return request({
        url: "/node/relations/" + source,
        method: "GET"
    })
}


/**
 * 知识图谱分层-分层
 */

export const getKnowledgeGraphList = (source) => {
    return request({
        url: "/node/newGraph",
        method: "GET"
    })
}