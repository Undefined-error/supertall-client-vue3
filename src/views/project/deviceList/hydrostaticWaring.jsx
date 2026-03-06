import {defineComponent, ref} from "vue";
import {Space, Table} from "ant-design-vue";
import moment from "moment";
import {hydrostaticWaring} from "@/api/device/device.js"

export default defineComponent({
    name: "HydrostaticWarp",
    props: {},
    setup() {

        let dataSource = ref([ ] );
        let pagination = ref({
            current: 1,
            total: 0,
            size: 10,
            defaultCurrent: 1,
            showLessItems: true
        })

        const getData = () => {
            let urlSearchParams = new URLSearchParams(window.location.search);
            hydrostaticWaring({
                id: urlSearchParams.get("id"),
                pageNum: pagination.value.current,
                pageSize: pagination.value.size,
            }).then(result => {
                if(result.code === 200) {
                    dataSource.value = result.data.rows;
                    pagination.value.total = result.data.total;
                }
            });
        }

        onMounted(async () => {
            await getData();
        })



        const columns = [
            {
                title:'一通道',
                dataIndex:'aisle1',
                key:'aisle1',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(1) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'二通道',
                dataIndex:'aisle2',
                key:'aisle2',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(2) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'三通道',
                dataIndex:'aisle3',
                key:'aisle3',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(3) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'四通道',
                dataIndex:'aisle4',
                key:'aisle4',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(4) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'五通道',
                dataIndex:'aisle5',
                key:'aisle5',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(5) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'六通道',
                dataIndex:'aisle6',
                key:'aisle6',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];
                    return <span style={{
                        color: alertAisle.includes(6) ? 'red' : 'black',
                    }}>{text.value}</span>;
                }
            },
            {
                title:'七通道',
                dataIndex:'aisle7',
                key:'aisle7',
                width: '10%',
                customRender: (text) => {
                    let alertAisle = text?.record?.alertAisle?.split(",").map(v => v * 1) ?? [];

                    return <span style={{
                        color: alertAisle.includes(7) ? 'red' : 'black',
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

        return () =>  <div style={{padding:'20px'}}>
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
