import request from '@/utils/request';
export const getInfoToWeb = (projectId) => {  // Accept projectId directly
    return request({
        method: 'get',
        url: '/system/spaceborne/getInfoToWeb',
        params: {
            projectId: projectId  // Explicitly send as projectId
        }
    })
}