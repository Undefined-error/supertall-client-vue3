import {defineComponent} from 'vue';
import {Table, Button, Space, Modal, message} from "ant-design-vue"
import DeviceForm from "@/views/device/deviceForm/index.jsx";
import "@/assets/styles/ruoyi.scss"
import {lists, del, query} from "@/api/device/device.js";
import {mediaBlobUrl} from "@/api/media/media.js";
import moment  from "moment";

export default defineComponent({
    setup(){
        // Add pagination state
        const pagination = reactive({
            current: 1,
            pageSize: 10,
            total: 0,
            showTotal: total => `共 ${total} 条`
        });

        const getList = async (params = {}) => {
            const result = await lists({
                pageNum: params.current || pagination.current,
                pageSize: params.pageSize || pagination.pageSize,
                ...params
            });

            if(result.code === 200){
                dataSource.value = result.data.rows;
                pagination.total = result.data.total; // Update total count
                pagination.current = params.current || pagination.current;
                pagination.pageSize = params.pageSize || pagination.pageSize;
            }
        }

        let dataSource = reactive([]);

        onMounted(async () => {

            await getList();

        })


        const columns = [
            {
                title: '序列号',
                width:'1%',
                dataIndex: 'id',
                key: 'id',
            },
            {
                title: '设备名称',
                width:'3%',
                dataIndex: 'name',
                key: 'name',
            },
            {
                title: '设备类型',
                width:'3%',
                dataIndex: 'category',
                key: 'category',
                customRender: text => {
                    if(text.value === 1){
                        return "倾角仪"
                    }
                    if(text.value === 2){
                        return "静力水准仪"
                    }
                    if(text.value === 3){
                        return "应力器"
                    }
                }
            },
            {
                title: '地址',
                width:'3%',
                dataIndex: 'address',
                key: 'address',

            },
            {
                title: '编号',
                width:'3%',
                dataIndex: 'code',
                key: 'code',

            },
            {
                title: '创建时间',
                width:'1%',
                dataIndex: 'createTime',
                key: 'createTime',
                customRender: (text) => {
                    return moment(text.value).format('YYYY-MM-DD HH:mm:ss');
                }
            },
            {
                title: '操作',
                width:'5%',
                dataIndex: 'id',
                key: 'id',
                customRender:(text) => {
                    return(
                        <Space>
                            <Button type="link" onClick={()=> showForm(text.value)}>编辑</Button>
                            <Button type="link" danger onClick={()=> deleteLine(text.value)}>删除</Button>
                            <Button type="link" danger onClick={()=> downloadSpecificationFiles(text)}>下载说明书</Button>
                            <Button type="link" danger onClick={()=> downloadFiles(text)}>下载设备文件</Button>
                        </Space>
                    )
                }
            },
        ]
        const showForm = (id = null)=>{

            let md = Modal.confirm({
                title: id !== null ? '编辑' : '添加',
                icon:null,
                width:600,
                maskClosable:true,
                content:    <DeviceForm

                    id={id}

                    close={   ()=> md.destroy()  }
                    getList={async () => {
                        await getList();
                    }}
                />,
                okButtonProps:{style:{display:'none'}},
                cancelButtonProps:{style:{display:'none'}},
            })

        }

        const deleteLine = (id)=>{
            Modal.confirm({
                title:'警告',
                icon:null,
                content:"是否删除该数据",
                onOk: async ()=>{
                    let delResult = await del(id);

                    if(delResult.code === 200){
                        dataSource.value = dataSource.value.filter( v=> v.id !== id );
                        message.info("删除成功", 2);

                    }
                    else {
                        message.error("删除失败");
                    }
                }
            })
        }


        const downloadSpecificationFiles = async (recode) => {

            query({id: recode.value}).then(async data => {
                let specificationFiles = data.data?.specificationFiles ?? [];
                for (let i = 0; i < specificationFiles.length; i++) {
                    let file = await mediaBlobUrl(specificationFiles[i].filePath);
                    let a = document.createElement("a");
                    a.href = file.url;
                    a.download = specificationFiles[i].fileName;
                    a.click();
                }
            })

        }

        const downloadFiles = async (recode) => {
            query({id: recode.value}).then(async data => {
                let files = data.data?.files ?? [];
                for (let i = 0; i < files.length; i++) {
                    let file = await mediaBlobUrl(files[i].filePath);
                    let a = document.createElement("a");
                    a.href = file.url;
                    a.download = files[i].fileName;
                    a.click();
                }
            })
        }

        // Handle table pagination change
        const handleTableChange = (pag) => {
            getList({
                current: pag.current,
                pageSize: pag.pageSize,
            });
        };

        return  () => {
            return (
                <div className={"m20"}>
                    <div className="mb20">
                        <Button type="primary" onClick={() => showForm()}>添加设备</Button>
                    </div>
                    <Table
                        className={"mt10"}
                        dataSource={dataSource.value}
                        columns={columns}
                        pagination={pagination}
                        onChange={handleTableChange}
                        rowKey='id'
                    />
                </div>
            )
        }

    }
})
