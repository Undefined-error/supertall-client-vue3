import request from '@/utils/request'

/**
 * 项目列表查询
 * @param currentPage
 * @param size
 * @param keyword
 * @param category
 * @returns {*}
 */
export const queryList =  (currentPage = 1, size = 15, keyword = "", category = null) => {
    let url = `/project/queryList?pageCurrent=${currentPage}&pageSize=${size}`;
    if (keyword) url += `&query=${keyword}`;
    if (category !== null) url += `&category=${category}`;

    return request({
        url: url,
        method: "GET",
    });
}



export const queryListByEcharts = (currentPage = 1, size = 15, keyword = "") => {
    return request({
        url: `/project/queryListByEcharts?pageCurrent=${currentPage}&pageSize=${size}&query=${keyword}`,
        method: "GET",
    });
}

//创建项目
export const preserveProject = async (data, onUploadProgress) => {
    return await request({
        method: "POST",
        url: "/project/",
        headers: {
            "Content-Type": "multipart/form-data"
        },
        data,
        onUploadProgress: onUploadProgress ?? null
    });
}

export const deleteProject = async (data) => {
    return await request({
        method: "DELETE",
        url: "/project/",
        data
    });
}

//查询项目详情
export const queryProjectDetail = async (id) => {
    return await request({
        method: "GET",
        url: `/project/query?id=${id}`,
    });
}
//查询项目echarts详情数据
export const getEchartDateById = async (id) => {
    return await request({
        method: "GET",
        url: `/project/getEchartDateById?id=${id}`,
    });
}


//更新项目
export const updateProject = async (data, onUploadProgress) => {
    return await request({
        method: "PUT",
        url: "/project/",
        data,
        headers: {
            "Content-Type": "multipart/form-data"
        },
        onUploadProgress: onUploadProgress ?? null
    });
}
//创建项目部门
export const generatedDepartment = async (data) => {
    return await request({
        method: "POST",
        url: "/project/project/generatedDepartment",
        data,
    });
}
//查询项目部门
export const QueryDepartmentList = async (projectId) => {
    return await request({
        method: "GET",
        url: `/project/project/queryDepartmentList?projectId=${projectId}`,
    });
}
//更新项目部门
export const updateDepartment = async (data) => {
    return await request({
        method: "PUT",
        url: `/project/project/updateDepartment`,
        data
    });
}
//删除项目部门
export const removeDepartment = async (id) => {
    return await request({
        method: "DELETE",
        url: `/project/project/removeDepartment?id=${id}`,
    });
}
//获取模型文件夹内所有文件
// export const getDirList = async (modelId) => {
//     return await request({
//         method: "GET",
//         url: `/project/hdfs/dirList/${modelId}?token=${Cookies.get('token')}`,
//     });
// }

//获取单位=》项目树状图
export const queryOrganizationTree = async () => {
    return await request({
        method: "GET",
        url: `/project/organization/getOrganizationProjectTree`,
    });
}


export const queryListAdministration = (currentPage = 1, size = 15, keyword = "") => {
    return request({
        url: `/project/queryListAdministration?pageCurrent=${currentPage}&pageSize=${size}&query=${keyword}`,
        method: "GET",
    });
}

export const curtainWallEvaluationDetail = async (projectId) => {
    return await request({
        method: "GET",
        url: `/curtainWallEvaluation/${projectId}`,
    });
}

export const curtainWallEvaluationAddOrUpdate = async (data) => {
    return await request({
        method: "POST",
        url: "/curtainWallEvaluation/addOrUpdate",
        data,
    });
}

export const uploadImage = async (data) => {
    return await request({
        method: "POST",
        url: "/curtainWallEvaluation/uploadImage",
        data,
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}

export const deleteImage = async (data) => {
    return await request({
        method: "POST",
        url: "/curtainWallEvaluation/deleteImage",
        data,
    });
}


export const queryProjectList = async (currentPage = 1, size = 15, keyword = "") => {
    return await request({
        method: "GET",
        url: `/project/queryProject`,
    });
}
