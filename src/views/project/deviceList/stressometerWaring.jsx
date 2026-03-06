import {defineComponent, ref} from 'vue';
import {stressometerWaring} from "@/api/device/device.js";
import {Table} from "ant-design-vue";
import moment from "moment";
export default defineComponent({
    setup() {
        let query = new URLSearchParams(window.location.search);
        let dataSource = ref([ ] );
        let pagination = ref({
            current: 1,
            total: 0,
            size: 10,
            defaultCurrent: 1,
            showLessItems: true
        })
        const getData = async () => {

           let data = await stressometerWaring({
               id: query.get("id"),
               pageNum: pagination.value.current,
               pageSize: pagination.value.size
           });
           if(data.code === 200){

               dataSource.value = data.data.rows;
               pagination.value.total = data.data.total;
           }
        }

        onMounted(async () => {
            await getData();
        })

        const columns = [
            {
                title:'通道1',
                dataIndex:'zxSz1',
                key:'zxSz1',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(1) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'通道2',
                dataIndex:'zxSz2',
                key:'zxSz2',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(2) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'通道3',
                dataIndex:'zxSz3',
                key:'zxSz3',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(3) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'通道3',
                dataIndex:'zxSz4',
                key:'zxSz4',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(3) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'告警等级',
                dataIndex:'alertLevel',
                key:'alertLevel',
                width: '10%',
                customRender :(text) => {

                    if(text.value * 1 === 2){
                        return <div style={{color: "rgb(255,255,0)"}}>黄色预警</div>
                    } else if (text.value * 1 === 3){
                        return <div style={{color: "#ffa500"}}>橙色预警</div>
                    } else if (text.value * 1 === 4){
                        return <div style={{color: "rgb(255,0,0)"}}>红色预警</div>
                    }
                    return "正常";
                }
            },
            {
                title:'接收时间',
                dataIndex:'receiveTime',
                key:'receiveTime',
                width: '10%',
                customRender: (text) => {

                    return text.value ? moment(text.value).format('YYYY-MM-DD HH:mm:ss') : null;

                }
            },
            // {
            //     title:'操作',
            //     dataIndex:'id',
            //     key:'id',
            //     width: '10%',
            //     customRender: ({text, recode, index})=>(
            //         <Space>
            //
            //         </Space>
            //     )
            // },
        ];

        return () => <div style={{
            padding: "20px"
        }}>
            <Table
                dataSource={dataSource.value}
                columns={columns}
                onChange={async (change) => {

                    pagination.value.size = change.pageSize;
                    pagination.value.current = change.current;

                    // pagination.value.size = change.size;
                    await getData();
                }}
                showLessItems={false}
                pagination={pagination}
            />
        </div>
    }
})
