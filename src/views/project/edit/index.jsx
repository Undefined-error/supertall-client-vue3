import {defineComponent} from "vue";
import DeviceList from "../deviceList/index.jsx";
import {queryProjectDetail, updateProject,  preserveProject} from "@/api/project/index.js"
import {
    Form,
    Input,
    Space,
    Button,Upload,Select,
    Modal,
    message, Progress
} from 'ant-design-vue';
import {PlusOutlined} from "@ant-design/icons"

import {listUser} from "@/api/system/user.js";
import {RouterLink,useRoute} from "vue-router";

import {
    mediaBlobUrl,
    localMediaBlobUrl
} from "@/api/media/media.js";

import DepTree from "@/views/project/components/DepTree.vue";


const wrapperCol = {
    xs: { span: 22 }, //这个就是当前分辨率小于576px时候运用的比例
    sm: { span: 12 }  //这个就是当前分辨率大于576px时候运用的比例
}

export default defineComponent({

    name: "ProjectEditor",

    setup(props, { emit, params }) {
        let deviceRef = ref(null);

        let deviceIds = ref([]);

        const { proxy } = getCurrentInstance();

        const route = useRoute();

        const projectId = route.query.id;

        // const DepTree = defineAsyncComponent(() => import("@/views/project/components/depTree.jsx"))
        let modalOpen = ref(false);

        let progressOpen = ref({
            total: 0,
            loaded: 0
        });

        let userList = ref([]);

        let fileList = ref([

        ]);

        let filePool = ref({

        });

        let modelFilePool = ref([]);

        const getUserList = async () => {

            let userResult = await listUser();

            if(userResult.code === 200){
                userList.value = userResult.rows;
            }
        }

        let formData = ref({

            id: null,
            name: null,
            description: null,
            cover: null,
            hasModel: null,
            keeper: null,
            status: null,
            devices: []
        })


        onMounted(async () => {


            await getUserList();



            let query = new URLSearchParams(location.search);

            if(query.get("id")){

                formData.value.id = query.get("id");

                let detail = await queryProjectDetail(query.get("id"));

                if(detail.code === 200){
                    deviceIds.value = detail.data?.devices.map(v => v.id);
                    formData.value = Object.assign(formData.value, detail.data);

                   await proxy.$nextTick(() => {
                       proxy.$refs.deptTree.setCheckedDept(detail.data?.dept.map(v => {
                           return v.deptId
                       }) ?? []);
                   })

                    const file = await mediaBlobUrl(formData.value.cover?.filePath);

                    fileList.value.push(
                        {
                            uid: new Date().getTime(),
                            name: formData.value.cover?.fileName,
                            status: 'done',
                            url: file.url,
                            zone: "serve",
                            type: "cover"
                        }
                    );


                }
            }


        })

        return () => {

            return <div className='bg-white w-full pl-[1%] pr-[1%] pt-[1%] pb-[1%]'>

                <Modal
                    closable={false}
                    open={modalOpen.value}
                    footer={null}
                    title="上传进度">
                    <div style={{
                        "text-align": "center"
                    }}>

                        <Progress type="circle" percent={((progressOpen.value.loaded / progressOpen.value.total) * 100).toFixed(2)} size={100}/>

                    </div>
                    <div style={{
                        "text-align": "right"
                    }}>
                        <Button type="primary"
                        onClick={() => {

                            modalOpen.value = false;

                        }}>确定</Button>
                    </div>
                </Modal>

                {/*<CustomBreadcrumb items={breadcrumbItems}/>*/}
                {/*<div className='mt-[1%]  '>*/}
                {/*<div className='leading-[300px]'>部门列表：</div>*/}
                {/*<Button type='primary' onClick={*/}
                {/*    () => () => {*/}

                {/*    }}*/}
                {/*>创建部门</Button>*/}
                {/*<CustomTable*/}
                {/*    className='mt-[1%]'*/}
                {/*    dataSource={cascaderSource}*/}
                {/*    columns={orgColumn}*/}
                {/*    loading={false}*/}
                {/*/>*/}
                {/*</div>*/}
                <div className='mt-[1%] m20'>

                    <Form
                        form={formData.value}
                        model={formData.value}
                        initialValues={formData.value}

                    >
                        <Form.Item
                            name="name"
                            label="项目名称："
                            initialValue={formData?.value?.name}
                            rules={[
                                {
                                    message: "项目名称不能为空",
                                    required: true,
                                }
                            ]}
                            wrapperCol={wrapperCol}
                        >
                            <Input
                                initialValue={formData?.value?.name}
                                value={formData?.value?.name}
                                onChange={
                                    (event) => {

                                        formData.value.name = event.target.value
                                    }
                                }
                                placeholder='请输入项目名称：'
                            />
                        </Form.Item>

                        <Form.Item
                            name="description"
                            label="项目描述："

                            wrapperCol={wrapperCol}
                        >
                            <Input.TextArea
                                value={formData?.value?.description}
                                onChange={
                                    (event) => {
                                        formData.value.description = event.target.value
                                    }
                                }
                                placeholder='请输入项目描述：'/>
                        </Form.Item>
                        <Form.Item
                            name="device"
                            label="选择设备："

                            wrapperCol={wrapperCol}
                        >
                            <DeviceList
                                selectedDeviceIds={
                                    deviceIds.value
                                }
                                ref={deviceRef}
                            />
                        </Form.Item>

                        <Form.Item
                            name="keeper"
                            label="项目管理员："
                            wrapperCol={wrapperCol}
                        >

                            <Select
                                placeholder='请选择项目管理员'

                                className='h-[300px]'

                                value={formData.value.keeper}
                                // onChange={
                                //     (e) => {
                                //         console.log(e)
                                //     }
                                // }
                                onSelect={
                                    event => {

                                        formData.value.keeper = event

                                    }
                                }
                                options={

                                    userList ? userList.value.map(value => {
                                        return {
                                            value: value.userId,
                                            label: value.userName
                                        }
                                    }) : []
                                }
                            />
                        </Form.Item>

                        <Form.Item name={"deptIds"} label="归属部门：" >
                            <DepTree ref={"deptTree"} />
                        </Form.Item>

                        <Form.Item
                            name="status"
                            label="项目状态："
                            wrapperCol={wrapperCol}
                        >
                            <Select

                                placeholder='请选择项目状态'

                                className='h-[300px]'

                                value={formData.value.status}

                                onSelect={
                                    target => {
                                        formData.value.status = target
                                    }
                                }

                                options={[

                                    {
                                        value: 1,
                                        label: "启用"
                                    },

                                    {
                                        value: 0,
                                        label: "禁用"
                                    }
                                ]}
                            />
                        </Form.Item>

                        <Form.Item
                            name="model"
                            label="项目模型"
                            validateTrigger={'onSubmit'}
                            rules={[
                                {
                                    message: "项目模型不能为空",
                                    required: false,
                                }
                            ]}>


                            <input style={{
                                display: "none"
                            }}
                                   // multiple={true}
                                   // webkitdirectory
                                   // directory
                                   type={"file"}
                                   id={"modelFile"}
                                   onChange={(event) => {

                                       modelFilePool.value = event.target.files;

                                   }}/>


                            <Button icon={<PlusOutlined/>}>
                                <label for="modelFile">
                                    {
                                        modelFilePool.value.length > 0 ? "更换模型" : "选择模型"
                                    }
                                </label>
                            </Button>


                            {
                                // formData.value.hasModel > 0 ?
                                //     <p style={{display: "inline-block", marginLeft: "20px"}}>
                                //         <Button icon={<PlusOutlined/>}>预览</Button>
                                //     </p> : null

                                    formData.value.hasModel > 0 ?
                                    <RouterLink to={"/item/projectModel?projectId="+projectId}>
                                        <p style={{display: "inline-block", marginLeft: "20px"}}>
                                            <Button icon={<PlusOutlined/>}>预览</Button>
                                        </p>
                                    </RouterLink> : null
                            }
                        </Form.Item>
                        <Form.Item

                            name="cover"
                            label="模型封面："
                            rules={[
                                {
                                    message: "封面图不能为空",
                                    required: true,
                                }
                            ]}
                            wrapperCol={wrapperCol}
                            valuePropName="fileList"

                        >
                            <Upload

                                label={"模型封面图"}
                                fileList={fileList.value.filter(v => {
                                    return v.type === "cover"
                                })}
                                maxCount={1}
                                beforeUpload={(file) => {

                                    return false
                                }}

                                onChange={
                                    async (file) => {


                                        let fileUrl = await localMediaBlobUrl(file.file);

                                        let fileValue = {
                                            uid: new Date().getTime(),
                                            name: file.file.name,
                                            status: 'done',
                                            url: fileUrl.url,
                                            type: "cover",
                                            zone: "local"
                                        };

                                        // file.type = "cover";
                                        fileList.value = [
                                            fileValue
                                        ]

                                        filePool[fileValue.uid] = fileUrl.file;

                                        return false
                                    }
                                }

                                onRemove={
                                    (file) => {

                                        fileList.value = fileList.value.filter(item => {
                                            return item.uid !== file.uid
                                        })
                                        return false
                                    }
                                }
                                listType="picture-card"
                                accept=".jpg,.png,.jpeg"

                            >
                                <Button icon={<PlusOutlined/>}>上传封面</Button>
                            </Upload>
                        </Form.Item>
                        {/*<Form.Item*/}
                        {/*    name="parentId"*/}
                        {/*    label="隶属单位："*/}
                        {/*    rules={[*/}
                        {/*        {*/}
                        {/*            message: "隶属单位不能为空",*/}
                        {/*            required: true,*/}
                        {/*        }*/}
                        {/*    ]}*/}
                        {/*    wrapperCol={wrapperCol}*/}
                        {/*>*/}
                        {/*    {treeData.length > 0 ?*/}
                        {/*        <Tree*/}
                        {/*            checkable*/}
                        {/*            checkStrictly={true} //关闭多选*/}
                        {/*            selectedKeys={curParentKey}*/}
                        {/*            checkedKeys={checkedKeys}*/}
                        {/*            treeData={treeData}*/}
                        {/*            onCheck={(_, e) => {*/}
                        {/*                form.setFieldsValue({'parentId': e.node.key})*/}
                        {/*                setCheckedKeys([e.node.key])*/}
                        {/*                setCurParentKey(e.node.key)*/}
                        {/*            }}*/}
                        {/*        />*/}
                        {/*        : <Empty description='暂无单位'/>}*/}
                        {/*</Form.Item>*/}
                        {/*    /!* <Form.Item*/}
                        {/*name="district"*/}
                        {/*label="项目区域设置："*/}
                        {/*rules={[*/}
                        {/*    {*/}
                        {/*        message:"项目区域设置不能为空",*/}
                        {/*        required:true,*/}
                        {/*    }*/}
                        {/*]}*/}
                        {/*wrapperCol={wrapperCol}*/}
                        {/*>*/}
                        {/*    <CustomAMap lnglat={valueLngLat} onDblclick={onDblclick} ref={AmapRef} style={{width:'100%',height:'300px'}} />*/}
                        {/*</Form.Item> *!/*/}
                        <Form.Item label="">
                            <div className="flex justify-end">
                                <Space>
                                    <RouterLink to={"/item/nape"}>
                                        <Button onClick={() => {

                                        }}>取消</Button>
                                    </RouterLink>
                                    <Button
                                        type='primary'
                                        htmlType='submit'
                                        onClick={
                                            async () => {

                                                let devices = deviceRef?.value.getSelectedKeys() ?? [];
                                                // let devices = formData.value.devices
                                                if(devices.length === 0){
                                                    message.error("请选择设备");
                                                    return;
                                                }

                                                let fData = new FormData();
                                                fData.append("devices", devices.join(","));

                                                [
                                                    "id",
                                                    "name",
                                                    "description",
                                                    "keeper",
                                                    "status"
                                                ].map(v => {
                                                    if (formData?.value[v] != null) {
                                                        fData.append(v, formData?.value[v]);
                                                    }

                                                })

                                                let coverFiles = fileList.value.filter(v =>
                                                    v?.type === "cover"
                                                );

                                                if (coverFiles.length === 0) {
                                                    return message.warn("封面文件不能为空", 2);
                                                }

                                                if (coverFiles.filter(v => {
                                                    return v.zone === "local"
                                                }).length > 0) {

                                                    fData.append("coverFile", filePool[coverFiles[0].uid]);

                                                }

                                                modalOpen.value = true;
                                                if (modelFilePool.value.length > 0) {

                                                    for (let m of modelFilePool.value) {
                                                        fData.append("modelFile", m)
                                                    }

                                                }

                                                fData.append("deptIds", proxy.$refs.deptTree.getCheckedDept().join(","));

                                                if (fData.get("id") != null) {

                                                    let res = await updateProject(fData, (process) => {
                                                        progressOpen.value.total = process.total;
                                                        progressOpen.value.loaded = process.loaded;

                                                    });

                                                    if (res.code === 200) {
                                                        return message.info("更新成功", 2);
                                                    } else {
                                                        message.error("更新失败", 2)
                                                    }
                                                } else {
                                                    let res = await preserveProject(fData, (process) => {
                                                        progressOpen.value.total = process.total;
                                                        progressOpen.value.loaded = process.loaded;

                                                    });

                                                    if (res.code === 200) {

                                                        return message.info("提交成功", 2);
                                                    } else {
                                                        message.error("提交失败", 2)
                                                    }
                                                }

                                            }}
                                    >确定</Button>
                                </Space>
                            </div>
                        </Form.Item>
                    </Form>
                </div>

            </div>

        }
    }
})
