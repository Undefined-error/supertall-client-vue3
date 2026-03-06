import { defineComponent, onMounted, ref } from 'vue';
import { Space, Button, message, Table, Input, Drawer, Modal } from 'ant-design-vue';
import { queryListAdministration as queryList, deleteProject, curtainWallEvaluationDetail } from "@/api/project/index.js";
import moment from "moment";
import { RouterLink } from "vue-router";
import Detail from "@/views/project/detail/index.jsx";

export default defineComponent({
    name: 'Project',
    props: {
        changeComp: Function
    },
    setup(props) {
        const keyword = ref("");
        const detailOpen = ref(false);
        const activeId = ref(null);
        const dataSource = ref([]);
        const pagination = ref({
            current: 1,
            total: 0,
            size: 10,
            defaultCurrent: 1
        });

        const handleButtonClick = async (text) => {
            let res = await curtainWallEvaluationDetail(text);
            if (res && res.code == 200) {
                props.changeComp('RecDetail', res.data);
            }
        };

        const columns = [
            {
                title: '项目名称',
                dataIndex: 'name',
                key: 'name',
                width: '10%',
            },
            {
                title: '项目管理员',
                dataIndex: 'keeperUser',
                key: 'keeperUser',
                width: '10%',
                customRender: (text) => (<div>{text.value?.nickName ?? '未选择'}</div>)
            },
            {
                title: '项目描述',
                dataIndex: 'description',
                key: 'description',
                width: '10%',
            },
            {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                width: '10%',
                customRender: (text) => (<div>{text.value * 1 === 1 ? '启用' : '禁用'}</div>)
            },
            {
                title: '归属单位',
                dataIndex: 'dept',
                key: 'dept',
                width: '10%',
                customRender: (text) => (<div>{text?.value?.map(v => v.deptName).join()}</div>)
            },
            {
                title: '创建人',
                dataIndex: 'user',
                key: 'user',
                width: '10%',
                customRender: (text) => (<div>{text.value?.nickName ?? '未选择'}</div>)
            },
            {
                title: '创建时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width: '10%',
                customRender: (text) => (text.value ? moment(text.value).format('YYYY-MM-DD HH:mm:ss') : null)
            },
            {
                title: '操作',
                dataIndex: 'id',
                key: 'id',
                width: '10%',
                customRender: ({ text, recode, index }) => (
                    <Space>
                        <Button type='link' className='text_color' onClick={() => handleButtonClick(text)}>幕墙</Button>
                        <Button type='link' className='text_color' onClick={() => { activeId.value = text; detailOpen.value = true; }}>详情</Button>
                        <RouterLink to={`/device/list/project?id=` + text}>
                            <Button type={"link"}>设备</Button>
                        </RouterLink>
                        <RouterLink to={"/item/nape_edit?id=" + text}>
                            <Button type='link' className='text_color'>编辑</Button>
                        </RouterLink>
                        <Button type='link' className='text_color' onClick={() => {
                            Modal.confirm({
                                content: "确认删除吗?",
                                cancelText: "取消",
                                okText: "确认",
                                onOk: () => {
                                    deleteProject(text).then(res => {
                                        if (res.code === 200) {
                                            message.info("删除成功", 2);
                                            dataSource.value = [...dataSource.value.slice(0, index), ...dataSource.value.slice(index + 1)];
                                        } else {
                                            message.error("删除失败", 2);
                                        }
                                    });
                                }
                            });
                        }}>删除</Button>
                    </Space>
                )
            },
        ];

        const getList = async () => {
            let list = await queryList(pagination.value.current, pagination.value.size, keyword.value);
            if (list.code === 200) {
                dataSource.value = list.data.records;
                pagination.value.total = list.data.total;
                pagination.value.size = String(list.data.size);
            }
        };

        onMounted(async () => {
            await getList();
        });

        return () => (
            <div className='m20 bg-white w-full pl-[1%] pr-[1%] pt-[1%] pb-[1%]'>
                <div className="flex justify-start">
                    <RouterLink to={"/item/nape_edit"}>
                        <div style={{ marginBottom: "20px" }}>
                            <Button link plain type="primary">新增</Button>
                        </div>
                    </RouterLink>
                    <div className='mb20'>
                        <Input.Search
                            style={{ width: "400px" }}
                            size="large"
                            value={keyword.value}
                            onChange={(value) => { keyword.value = value.target.value; }}
                            onSearch={async () => { await getList(); }}
                            placeholder={"请输入查询关键词"}
                        />
                    </div>
                </div>
                <Table
                    dataSource={dataSource.value}
                    columns={columns}
                    onChange={async (change) => {
                        pagination.value.current = change.current;
                        await getList();
                    }}
                    pagination={pagination}
                />
                {detailOpen.value ? (
                    <Drawer
                        onClose={() => { detailOpen.value = false; }}
                        open={detailOpen.value}
                        title="项目详情"
                        width="920"
                    >
                        <Detail id={activeId.value} />
                    </Drawer>
                ) : null}
            </div>
        );
    }
});