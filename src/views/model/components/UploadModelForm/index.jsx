import React, { useState } from "react";
import { Form, Space, Button, Upload, message, Input, Progress } from "antd";
import { PlusOutlined } from '@ant-design/icons';
import { createModel} from "@/api/model/SxModel";
import utils from "@/utils/fromOtherindex";

export default function UploadModelForm(props) {
    const [form] = Form.useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [percent, setPercent] = useState(0);

    const onFinish = async (values) => {
        const { files, modelName, modelDesc } = values;
        let formData = new FormData();
        formData.append('projectId', props.projectId);
        files.map((v, i) => {
            formData.append(`files[${i}]`, v.originFileObj);
        });
        formData.append('modelName', modelName);
        formData.append('modelDesc', modelDesc ?? '');

        setIsLoading(true);
        let res = await createModel(formData, (progressEvent) => {
            if (progressEvent.lengthComputable) {
                var complete = parseInt((progressEvent.loaded / progressEvent.total) * 100);
                if (complete >= 100) {
                    setIsLoading(false);
                    setPercent(0);
                }
                setPercent(complete);
            }
        });

        if (res && res.code === 200) {
            utils.msgSuccess("上传成功");
            props.close();
        } else {
            utils.msgError("上传失败");
        }
        setIsLoading(false);
    };

    const cancelModal = () => {
        props.close();
    };

    const normFile = (e) => {
        if (Array.isArray(e)) return e;
        return e && e.fileList;
    };

    return (
        <div>
            <Form onFinish={onFinish} form={form}>
                <Form.Item
                    name="files"
                    label="项目模型"
                    valuePropName="fileList"
                    getValueFromEvent={normFile}
                    validateTrigger={'onSubmit'}
                    rules={[
                        {
                            validator: (_, value) => {
                                if (value && value.length > 0) {
                                    let checkArray = [];
                                    let reg = new RegExp(/\.(glb|gltf|obj|mtl)$/);
                                    let checkObj = {};
                                    let count = 0;
                                    const suffix = ['glb', 'gltf', 'obj'];
                                    for (const key in value) {
                                        const files = value[key];
                                        const fix = utils.getFileSuffix(files.name);
                                        if (reg.test(files.name)) {
                                            checkObj[fix] = files;
                                        } else {
                                            message.error(`${files.name}不属于glb/gltf/obj格式`);
                                        }
                                    }
                                    let key = Object.keys(checkObj);
                                    key.forEach((v) => {
                                        if (suffix.includes(v)) {
                                            ++count;
                                            if (count >= 2) {
                                                delete checkObj[v];
                                                message.error(`只能上传单个模型`);
                                            }
                                        }
                                    });
                                    checkArray = Object.values(checkObj);
                                    if (checkArray.length === 0) {
                                        setTimeout(() => {
                                            form.setFieldsValue({ 'files': undefined });
                                        }, 700);
                                        return Promise.reject('模型格式应为glb/gltf/obj格式');
                                    } else {
                                        form.setFieldsValue({ 'files': checkArray });
                                        return Promise.resolve(checkArray);
                                    }
                                } else {
                                    return Promise.reject('模型不能为空');
                                }
                            },
                            required: true,
                        },
                   ]}>
                    <Upload
                        maxCount={2}
                        multiple={true}
                        beforeUpload={() => { return false; }}
                        accept=".glb,.gltf,.obj,.mtl"
                        showUploadList
                    >
                        <Button icon={<PlusOutlined />}>选择模型</Button>
                    </Upload>
                </Form.Item>
                <Form.Item
                    name="modelName"
                    label="模型名称"
                    rules={[
                        {
                            message: "模型名称不能为空",
                            required: true,
                        }
                    ]}
                >
                    <Input placeholder="请输入模型名称" />
                </Form.Item>
                <Form.Item
                    name="modelDesc"
                    label="模型描述"
                >
                    <Input.TextArea placeholder="请输入模型描述" />
                </Form.Item>
                <Form.Item label="">
                    <div className="flex justify-end">
                        <Space>
                            <Button onClick={cancelModal}>取消</Button>
                            <Button loading={isLoading} type='primary' htmlType='submit'>确定</Button>
                        </Space>
                    </div>
                </Form.Item>
            </Form>
            {isLoading && <Progress percent={percent} />}
        </div>
    );
}