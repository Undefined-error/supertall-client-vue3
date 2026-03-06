import { request } from "./request";
export const createModel = async (data,onUploadProgress) => {
    return await request({
        method: "POST",
        url: "/model/create",
        data,
        headers: {
            "Content-Type": "multipart/form-data"
        },
        onUploadProgress:(progressEvent)=>{
            onUploadProgress&&onUploadProgress(progressEvent)
        }
    });
}
export const updateModel = async (data) => {
    return await request({
        method: "PUT",
        url: "/model/update",
        data,
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
}
export const listModel = async (params) => {
    return await request({
        method: "GET",
        url: "/model/list",
        params,
    });
}
export const deleteModel = async (params) => {
    return await request({
        method: "DELETE",
        url: "/model/delete",
        params,
    });
}