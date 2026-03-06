import Cookies from "js-cookie";
import {request} from "./request";

//查询项目列表
export const queryList = (currentPage = 1, size = 15,keyword) => {
    return request({
        url: `/project/project/queryList?currentPage=${currentPage}&size=${size}&keyword=${keyword}`,
        method: "GET",
    });
}
//创建项目
export const createProject = async (data) => {
    return await request({
        method: "POST",
        url: "/project/project/generate",
        data,
    });
}
//查询项目详情
export const queryProjectDetail = async (id) => {
    return await request({
        method: "GET",
        url: `/project/project/query?id=${id}`,
    });
}
//更新项目
export const updateProject = async (data,onUploadProgress) => {
    return await request({
        method: "PUT",
        url: "/project/project/update",
        data,
        headers: {
            "Content-Type": "multipart/form-data"
        },
        onUploadProgress:(progressEvent)=>{
            onUploadProgress&&onUploadProgress(progressEvent)
        }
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
export const getDirList = async (projectId) => {
    return await request({
        method: "GET",
        url: `/media/dirList/${projectId}`,
    });
}

//获取单位=》项目树状图
export const queryOrganizationTree = async () => {
    return await request({
        method: "GET",
        url: `/project/organization/getOrganizationProjectTree`,
    });
}