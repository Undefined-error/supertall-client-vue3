import request from '@/utils/request'

export const mediaFile = async (objectId, fileName) => {

    let blob = await request({
        method: 'GET',
        url: '/media/' + objectId,
        responseType: 'blob',
    });
    const file = new File([blob], fileName, {
        type: blob.type,
        lastModified: Date.now() // 可选，设置文件的最后修改时间
    });
    file.uid = objectId;
    return file;
}

export const mediaBlobUrl = async (objectId, fileName = "") => {

    let blob = await request({
        method: 'GET',
        url: '/media/' + objectId,
        responseType: 'blob',
    });
    return {
        "url": window.URL.createObjectURL(new Blob([blob])),
        "file": new File([blob], fileName, {
            type: blob.type,
            lastModified: Date.now() // 可选，设置文件的最后修改时间
        })
    };
}

export const localMediaBlobUrl = async (file) => {

    return new Promise((resolve, reject) => {

        let fileReader = new FileReader();
        fileReader.readAsArrayBuffer(file);
        fileReader.onload = (result) => {

            const blob = new Blob([result.target.result], { type: file.type });

            resolve({
                "url": window.URL.createObjectURL(blob),
                "file": file
            });

        }

    })

    // return window.URL.createObjectURL(new Blob([blob]));
}
