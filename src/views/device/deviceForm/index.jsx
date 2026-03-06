
import {defineComponent} from "vue";

import {Button, Form, Input, Space, Upload, Select, InputGroup, message} from "ant-design-vue";

import {InboxOutlined, PlusOutlined} from '@ant-design/icons';

import {preserve, query, update} from "@/api/device/device.js";

import {mediaFile} from "@/api/media/media.js";


const Plus = () => {
    // return <svg t="1731555035629" className="icon" viewBox="0 0 1024 1024" version="1.1"
    //             xmlns="http://www.w3.org/2000/svg" p-id="4261" width="25" height="25">
    //     <path
    //         d="M469.333333 469.333333V170.666667h85.333334v298.666666h298.666666v85.333334h-298.666666v298.666666h-85.333334v-298.666666H170.666667v-85.333334h298.666666z"
    //         fill="#444444" p-id="4262"></path>
    // </svg>

    return (
        <div style={{

        }}>
            <div style={{
                display: "inline-block"
            }}>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clip-path="url(#clip0_1774_22426)">
                        <path d="M5.728 2.868H6.544V5.484H9.16V6.3H6.544V8.928H5.728V6.3H3.1V5.484H5.728V2.868Z"
                              fill="#037CFC"/>
                    </g>
                    <rect x="0.5" y="0.5" width="11" height="11" rx="5.5" stroke="#1677FF"/>
                    <defs>
                        <clipPath id="clip0_1774_22426">
                            <rect width="12" height="12" rx="6" fill="white"/>
                        </clipPath>
                    </defs>
                </svg>
            </div>
            <span style={{"color": "#999999", display: "inline-block", verticalAlign: "top", lineHeight: "16px", paddingLeft: "4px"}}>添加</span>
        </div>
    )

}

export default defineComponent({

    name: "DeviceForm",

    props: {

        id: {
            type: String,
            default: null,
            required: true
        },

        close: {
            type: Function,
            default: () => {
            },
            required: true
        },
        getList: {
            type: Function,
            default: () => {

            },
            required: true
        }
    },
    setup(props, {emit}) {

        let fileList = ref([]);

        let uploadSpecificationFiles = ref([]);

        let uploadInstallationPicture = ref([]);

        let performanceParameter = ref([]);

        let initialParameter = ref([]);

        let formInitialValues = ref({

            name: null,

            category: null,

            address: null,

        }) ;

        onMounted(async () => {
            if(props.id !== null){
                let data = await query({
                    id: props.id
                });
                if(data.code === 200){

                    formInitialValues.value.name = data.data.name;
                    formInitialValues.value.category = data.data.category;
                    formInitialValues.value.address = data.data.address;
                    performanceParameter.value = data.data.performanceParameter;
                    initialParameter.value = data.data.initialParameter;

                    let mediaFiles = data.data?.files.map(async v => {
                        return await mediaFile(v.filePath, v.fileName)
                    });

                    Promise.all(mediaFiles).then(data => {
                        fileList.value = data.map(v => {
                            return  {
                                uid: v.uid,
                                name: v.name,
                                size: v.size,
                                type: v.type,
                                originFileObj: v
                            }
                        })

                    });

                    let specificationFilesMedia = data.data?.specificationFiles.map(async v => {
                        return await mediaFile(v.filePath, v.fileName)
                    }) ?? [];
                    Promise.all(specificationFilesMedia).then(data => {
                        uploadSpecificationFiles.value = data.map(v => {
                            return  {
                                uid: v.uid,
                                name: v.name,
                                size: v.size,
                                type: v.type,
                                originFileObj: v
                            }
                        })

                    });
                    let installationPictureMedia = [data.data?.installationPicture].map(async v => {
                        return await mediaFile(v.filePath, v.fileName)
                    }) ?? [];
                    Promise.all(installationPictureMedia).then(data => {
                        uploadInstallationPicture.value = data.map(v => {
                            return  {
                                uid: v.uid,
                                name: v.name,
                                size: v.size,
                                type: v.type,
                                originFileObj: v
                            }
                        })

                    });
                }
            }
        });

        const onFinish = async (items)=> {

            let loading = message.loading("提交中,请稍候");
            let formData   = new FormData();
            if(props.id !== null){
                formData.append("id", props.id);
            }
            // formInitialValues.value.file_list = fileList.value;

            fileList.value.map((value, index) => {

                formData.append(`deviceFiles[${index}]`, value?.originFileObj)
            });

            uploadSpecificationFiles.value.map((value, index) => {
                formData.append(`uploadSpecificationFiles[${index}]`, value?.originFileObj)
            });

            // uploadInstallationPicture.value.map((value, index) => {
            //     formData.append(`uploadInstallationPictureFile[${index}]`, value?.originFileObj)
            // });
            if(uploadInstallationPicture.value && uploadInstallationPicture.value[0]){

                const value = uploadInstallationPicture.value[0];

                formData.append(`uploadInstallationPictureFile`, value?.originFileObj);
            }

            performanceParameter.value.filter(value => value !== null && value?.key !== null && value?.value !== null && value?.key?.trim() !== "" && value?.value?.trim() !== "").map((v, index) => {
                if(v === null){
                    return;
                }
                if(v?.key === null){
                    return;
                }
                if(v?.value === null){
                    return;
                }

                if(v?.key?.trim() !== ""){
                    formData.append(`performanceParameter[${index}].key`, v.key);
                    formData.append(`performanceParameter[${index}].value`, v.value);
                }

            })

            console.log(initialParameter.value);
            console.log("参数")
            initialParameter.value.filter(
                value => value !== null
                    && value?.key !== null
                    && value?.value !== null
                    && value?.key?.trim() !== ""
                    && value?.value?.trim() !== ""

            ).map((v, index) => {
                // if(v === null){
                //     return;
                // }
                // if(v?.key === null){
                //     return;
                // }
                // if(v?.value === null){
                //     return;
                // }
                if(v?.key?.trim() !== ""){
                    formData.append(`initialParameter[${index}].key`, v.key);
                    formData.append(`initialParameter[${index}].value`, v.value);
                }

            });


            Object.keys(formInitialValues.value).map(v => {
                if(formInitialValues.value[v] !== null){
                    formData.append(v, formInitialValues.value[v]);
                }

            })
            let result = formData.get("id") ? await update(formData) : await preserve(formData);
            message.destroy(loading);
            if(result.code === 200){
                props.getList();
                props.close();
                return message.info("提交成功", 2);

            } else {
                return message.error("提交失败", 2);
            }
            //
            // console.log(formInitialValues)
            // // let formData = new FormData()
            // // formData.append('device_name',items.device_name)
            // // fileList.map(v=>formData.append('file_list',v))
            // let new_data =  dataSource.filter(v=>v)
            //
            // if(status === 0){
            //     new_data.unshift({
            //         id:new_data.length+1,
            //         device_name: items.device_name,
            //         created_time: moment().format('YYYY-MM-DD HH:mm:ss'),
            //         file_list: fileList.value
            //     })
            // } else {
            //     new_data =  dataSource.filter(v=>v)
            //     new_data.map( v => {
            //         if(v.id===initialValues.id){
            //             v.device_name = items.device_name;
            //
            //             v.file_list = fileList.value
            //         }
            //     })
            // }
            // setDataSource(new_data)
            // close()
        }

        return  () => {
            return <Form
                     initialValues={
                         formInitialValues.value
                    }
                >

                <Form.Item
                    name="name"
                    label="设备名称"
                >
                    <Input
                        value={formInitialValues.value.name}
                        onChange={(event => {

                        formInitialValues.value.name = event.target.value

                    })} placeholder="请输入设备名称" />
                </Form.Item>
                <Form.Item
                    name="name"
                    label="安装地址"
                >
                    <Input
                        value={formInitialValues.value.address}
                        onChange={(event => {

                            formInitialValues.value.address = event.target.value

                        })} placeholder="请输入设备安装地址" />
                </Form.Item>
                <Form.Item
                    name="category"
                    label="设备类型"
                >
                    <Select
                        value={formInitialValues.value.category}
                        onSelect={(target) => {
                                formInitialValues.value.category = target
                            }
                        }
                    >
                        <Select.Option value={1}>
                            倾角仪
                        </Select.Option>
                        <Select.Option value={2}>
                            静力水准仪
                        </Select.Option>
                        <Select.Option value={3}>
                            应力器
                        </Select.Option>
                    </Select>
                </Form.Item>

                <Form.Item

                    name="performanceParameter"
                    label="性能参数&emsp;"

                >
                    {
                        performanceParameter.value.map((v, index) => {
                            return v === null ? null : <div className={"mb20"}>
                                <InputGroup>

                                    <div style={{display: "inline-block"}}>
                                        <div style={{width: "150px", display: "inline-block"}}>
                                            <Input value={performanceParameter.value[index].key} placeholder={"键"}
                                                   onChange={(event) => {
                                                       performanceParameter.value[index].key = event.target.value
                                                   }}/>
                                        </div>
                                        <div style={{width: "150px", marginLeft: "20px", display: "inline-block"}}>
                                            <Input value={performanceParameter.value[index].value} placeholder={"值"}
                                                   onChange={(event) => {

                                                       performanceParameter.value[index].value = event.target.value
                                                   }}/>
                                        </div>
                                    </div>

                                    <div style={{
                                        width: "auto",
                                        marginLeft: "20px",
                                        display: "inline-block",
                                        verticalAlign: "super"
                                    }} onClick={() => {
                                        performanceParameter.value = [
                                            ...performanceParameter.value.slice(0, index + 1),
                                            {
                                                key: null,
                                                value: null
                                            },
                                            ...performanceParameter.value.slice(index + 1)
                                        ]
                                    }}
                                    >
                                        <Plus/>
                                    </div>

                                </InputGroup>
                            </div>
                        })
                    }

                    <div style={{
                        textAlign: "center"
                    }}
                         onClick={() => {
                             performanceParameter.value.push({
                                 key: null,
                                 value: null
                             })
                         }}
                    >
                        <Plus/>
                    </div>
                </Form.Item>

                <Form.Item
                    name="initialParameter"
                    label="初始化参数"
                >
                    {
                        initialParameter.value.map((v, index) => {
                            return v === null ? null : <div className={"mb20"}>
                                <InputGroup>
                                    <div style={{display: "inline-block"}}>
                                        <Input style={{width: "150px", display: "inline-block"}}
                                               value={initialParameter.value[index].key} placeholder={"键"}
                                               onChange={(event) => {
                                                   initialParameter.value[index].key = event.target.value
                                               }}/>
                                        <Input style={{width: "150px", display: "inline-block", marginLeft: "20px"}}
                                               value={initialParameter.value[index].value} placeholder={"值"}
                                               onChange={(event) => {

                                                   initialParameter.value[index].value = event.target.value
                                               }}/>
                                    </div>
                                    <div style={{
                                        width: "auto",
                                        marginLeft: "20px",
                                        display: "inline-block",
                                        verticalAlign: "super"
                                    }} onClick={() => {

                                        initialParameter.value = [
                                            ...initialParameter.value.slice(0, index + 1),
                                            {
                                                key: null,
                                                value: null
                                            },
                                            ...initialParameter.value.slice(index + 1)
                                        ]
                                    }}>
                                        <Plus/>
                                    </div>
                                </InputGroup>
                            </div>
                        })
                    }

                    <div style={{
                        textAlign: "center"
                    }}
                         onClick={() => {
                             initialParameter.value.push({
                                 key: null,
                                 value: null
                             })
                         }}>
                        <Plus />
                    </div>
                </Form.Item>

                <Form.Item
                    name='installation_picture'
                    label="安装图片"
                >
                    <Upload.Dragger
                        maxCount={1}
                        onRemove={file => {

                            uploadInstallationPicture.value = uploadInstallationPicture.value.filter(v => v.uid !== file.uid);

                        }}

                        beforeUpload={() =>{return false}}

                        onChange={(file)=> {

                            uploadInstallationPicture.value = file.fileList

                        }}

                        fileList={uploadInstallationPicture.value}
                        directory={false}
                        accept="*"
                        multiple
                    >
                        <p className="ant-upload-drag-icon" style={{textAlign:"center"}}>
                            <InboxOutlined />
                        </p>
                        <p className="text-red-600">*最多上传1份图纸</p>
                        <p className="ant-upload-text" style={{textAlign:"center"}}>单击或拖动文件到此区域</p>
                    </Upload.Dragger>
                    <p className="ant-upload-text">已选择 {uploadInstallationPicture.value.length} 份文件</p>
                </Form.Item>

                <Form.Item
                    name='specification_files'
                    label="设备说明书"
                >
                    <Upload.Dragger
                        maxCount={20}
                        onRemove={file => {

                            uploadSpecificationFiles.value = uploadSpecificationFiles.value.filter(v => v.uid !== file.uid);

                        }}

                        beforeUpload={() =>{return false}}

                        onChange={(file)=> {

                            uploadSpecificationFiles.value = file.fileList

                        }}

                        fileList={uploadSpecificationFiles.value}
                        directory={false}
                        accept="*"
                        multiple
                    >
                        <p className="ant-upload-drag-icon" style={{textAlign:"center"}}>
                            <InboxOutlined />
                        </p>
                        <p className="text-red-600">*最多上传20份文件</p>
                        <p className="ant-upload-text" style={{textAlign:"center"}}>单击或拖动文件到此区域</p>
                    </Upload.Dragger>
                    <p className="ant-upload-text">已选择 {uploadSpecificationFiles.value.length} 份文件</p>
                </Form.Item>

                <Form.Item
                    name='file_list'
                    label="设备文件"
                >
                    <Upload.Dragger
                        maxCount={20}
                        onRemove={file => {

                            fileList.value = fileList.value.filter(v => v.uid !== file.uid);

                        }}

                        beforeUpload={() =>{return false}}

                        onChange={(file)=> {

                            fileList.value = file.fileList

                        }}

                        fileList={fileList.value}
                        directory={false}
                        accept="*"
                        multiple
                    >
                        <p className="ant-upload-drag-icon" style={{textAlign:"center"}}>
                            <InboxOutlined />
                        </p>
                        <p className="text-red-600">*最多上传20份文件</p>
                        <p className="ant-upload-text" style={{textAlign:"center"}}>单击或拖动文件到此区域</p>
                    </Upload.Dragger>
                    <p className="ant-upload-text">已选择 {fileList.value.length} 份文件</p>
                </Form.Item>
                <Form.Item label="">
                    <div className="flex justify-end">
                        <Space>
                            <Button onClick={()=>props.close()}>取消</Button>
                            <Button type='primary' htmlType='submit' onClick = { async () => {
                                await onFinish();
                            }}>确定</Button>
                        </Space>
                    </div>
                </Form.Item>
            </Form>
        }

    }
})
