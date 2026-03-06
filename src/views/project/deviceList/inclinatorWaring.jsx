import {defineComponent, ref} from "vue";
import {inclinatorWaring} from "@/api/device/device.js";
import {Space, Table} from "ant-design-vue";
import moment from "moment/moment.js";

export default defineComponent({
    name: 'InclinatorWaring',
    setup(){

        let urlSearchParams = new URLSearchParams(window.location.search);

        let dataSource = ref([ ] );
        let pagination = ref({
            current: 1,
            total: 0,
            size: 10,
            defaultCurrent: 1,
            showLessItems: true
        })

        const getData = async () => {
            inclinatorWaring({
                id: urlSearchParams.get("id"),
                pageSize: pagination.value.size,
                pageNum: pagination.value.current
            }).then(data=>{
                dataSource.value = data.data.rows;
                pagination.value.total = data.data.total;
            });
        }
        onMounted(async () => {
            await getData();
        });


        const columns = [
            {
                title:'x',
                dataIndex:'x',
                key:'x',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(1) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'y',
                dataIndex:'y',
                key:'y',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(2) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'z',
                dataIndex:'z',
                key:'z',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(3) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'拟合度',
                dataIndex:'matching',
                key:'matching',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(4) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'温度',
                dataIndex:'temperature',
                key:'temperature',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(5) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },

            {
                title:'告警等级',
                dataIndex:'alertLevel',
                key:'alertLevel',
                width: '10%',
                customRender :(text) => {
                    console.log(text);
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

        return () => {
            return <div style={{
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
    }
})
