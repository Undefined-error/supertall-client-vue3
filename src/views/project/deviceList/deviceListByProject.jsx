import {defineComponent, watch} from 'vue'

import {hydrostatic, inclinator, getHydrostaticByDate, getInclinatorByDate, getStressometer, getStressometerByDate} from '@/api/device/device.js';
import {queryProjectDetail} from "@/api/project/index.js";
import * as echarts from "echarts";
import moment from "moment";
import {Button} from "ant-design-vue";
import {RouterLink} from "vue-router";
// import {DatePicker} from "ant-design-vue";
export default defineComponent({
    props: {
        id: {
            type: String,
            required: false,
            default: null
        },
        date: {
            type: Date,
            required: false,
            default: null
        },
        endDate: {
            type: Date,
            required: false,
            default: null
        }
    },

    setup(props, context) {

        let urlSearchParams = new URLSearchParams(window.location.search);
        let devices = ref([]);
        let hydrostaticData = ref([]);
        let inclinatorData = ref([]);
        let stressometerData = ref([]);
        let timer = null;
        let timerInclinator = null;
        let stressometerTimer = null;
        let projectData = ref(null);
        let mountData = async () => {
            const deviceRes = await queryProjectDetail(props.id === null ? urlSearchParams.get("id") : props.id);

            if(deviceRes.code === 200){
                projectData.value = deviceRes.data;
                devices.value = deviceRes.data.devices;

                //静力水准仪
                const getHydrostatic = () => {
                    let hydrostaticRes = devices.value.filter(v =>  v?.category === 2).map(v => v?.code);

                    Promise.all(hydrostaticRes.map(v => hydrostatic(v))).then(result => {
                        hydrostaticData.value = result.map(v => v.data?.reverse());
                    });
                };

                getHydrostatic();

                const getInclinator = async () => {

                    Promise.all(devices.value.filter(v =>  v?.category === 1)
                        .map(v => inclinator(v?.code)))
                        .then(res => {

                        inclinatorData.value = res.map(v => v.data);
                    })

                }
                await getInclinator();

                const getStressometerData = async () => {

                    Promise.all(devices.value.filter(v =>  v?.category === 3).map(v => getStressometer(v?.code))).then(res => {
                        stressometerData.value = res.map(v => v.data);
                        // console.log(res);
                    });


                }
                await getStressometerData();
                timer = setInterval(getHydrostatic, 10000);
                timerInclinator = setInterval(getInclinator, 10000);
                stressometerTimer = setInterval(getStressometerData, 10000);
            }
        }

        onMounted(async () => {

            await mountData()
            // let res = await hydrostatic();

        });

        watch( () => props.id, async id => {

           await mountData()
        })

        watch( () => props.date, async date => {

            if(date == null){
                return;
            }

            await dateChange();
        })

        watch( () => props.endDate, async date => {

            if(date == null){
                return;
            }

            await dateChange();
        })

        const dateChange = () => {

            timer ? clearInterval(timer) : null;
            timerInclinator ? clearInterval(timerInclinator) : null;
            stressometerTimer ? clearInterval(stressometerTimer) : null;

            let hydrostaticRes = devices.value
                .filter(v =>  v?.category === 2)
                .map(v => v?.code);

            Promise.all(hydrostaticRes.map(v => getHydrostaticByDate(v, props.date, props.endDate))).then(result => {

                hydrostaticData.value = result.map(v => v.data);
            });

            Promise.all(devices.value.filter(v =>  v?.category === 1)
                .map(v => getInclinatorByDate(v?.code, props.date, props.endDate))).then(res => {

                inclinatorData.value = res.map(v => v.data);
            })

            Promise.all(devices.value.filter(v =>  v?.category === 3)
                .map(v => getStressometerByDate(v?.code, props.date, props.endDate))).then(res => {

                stressometerData.value = res.map(v => v.data);
            })
        }

        onUnmounted(async () => {
            timer ? clearInterval(timer) : null;
            timerInclinator ? clearInterval(timerInclinator) : null;
            stressometerTimer ? clearInterval(stressometerTimer) : null;
        });

        return () => <div style={{
                padding: "20px",
                 backgroundColor: 'rgba(0, 0, 0, 0)'
            // backgroundColor:"transparent",
        }}>

            {
                hydrostaticData.value.length > 0 ? <div style={{
                        padding: '20px',
                    }
                }>
                    静力水准仪
                    <RouterLink to={"/device/list/hydrostaticWaring?id=" + projectData?.value?.id}>
                        <Button type={"link"}>(查看告警数据)</Button>
                    </RouterLink>
                </div> : null
            }
            <div>
                {
                    hydrostaticData.value.map((data, index) => {
                        return <div style={{
                            width: '800px',
                            height: '300px',
                            display: "inline-block",
                            marginBottom: "20px"
                        }} ref={(dom) => {
                            if (dom === null) {
                                return;
                            }
                            const myChart = echarts.init(dom);

                            const option = {
                                title: {
                                    text: data.name
                                },
                                tooltip: {
                                    trigger: 'axis'
                                },
                                legend: {
                                    data: new Array(7).fill(null).map((v, i) => {
                                        return `静力水准仪${i + 1}通道(mm)`
                                    })
                                },
                                grid: {
                                    left: '3%',
                                    right: '4%',
                                    bottom: '3%',
                                    containLabel: true
                                },
                                toolbox: {
                                    feature: {
                                        saveAsImage: {}
                                    }
                                },
                                xAxis: {
                                    type: 'category',
                                    boundaryGap: false,
                                    data: data.map(v => moment(v.receiveTime).format('YYYY-MM-DD HH:mm:ss')),
                                },
                                yAxis: {
                                    type: 'value'
                                },
                                series: new Array(7).fill(null).map((v, i) => {
                                    return {
                                        name: `静力水准仪${i + 1}通道(mm)`,
                                        type: 'line',
                                        data: data.map(v => v["aisle" + (i + 1)]),
                                        // data: [120, 132, 101, 134, 90, 230, 210]
                                    }
                                })
                            };

                            option && myChart.setOption(option);
                        }}></div>
                    })
                }

            </div>

            {inclinatorData.value.length > 0 ? <div style={{
                padding: '20px',
            }}>
                倾角仪<RouterLink to={"/device/list/inclinatorWaring?id=" + projectData?.value?.id}><Button
                type={"link"}>(查看告警数据)</Button></RouterLink>
            </div> : null}

            {
                inclinatorData.value.map((data, index) => <div
                    style={{width: "50%", textAlign: "center", display: "inline-block"}}>
                    <div style={{width: "800px", height: "300px", display: "inline-block"}} ref={(dom) => {
                        if (dom === null) {
                            return;
                        }
                        const myChart = echarts.init(dom);

                        const option = {
                            title: {
                                text: data.name
                            },
                            tooltip: {
                                trigger: 'axis'
                            },
                            legend: {
                                data: ["x", "y", "z"].map((v, i) => {
                                    return `${v}轴`
                                })
                            },
                            grid: {
                                left: '3%',
                                right: '4%',
                                bottom: '3%',
                                containLabel: true
                            },
                            toolbox: {
                                feature: {
                                    saveAsImage: {}
                                }
                            },
                            xAxis: {
                                type: 'category',
                                boundaryGap: false,
                                data: data.map(v => moment(v.receiveTime).format('YYYY-MM-DD HH:mm:ss')),
                            },
                            yAxis: {
                                type: 'value'
                            },
                            series: ["x", "y", "z"].map((value, i) => {
                                return {
                                    name: `${value}轴`,
                                    type: 'line',
                                    data: data.map(v => v[value]),
                                    // data: [120, 132, 101, 134, 90, 230, 210]
                                }
                            })
                        };

                        option && myChart.setOption(option);
                    }}>

                    </div>
                </div>)
            }

            {
                <div style={{padding:'20px'}}>
                    {stressometerData.value.length > 0 ? <div>应力器
                        <RouterLink to={"/device/list/stressometerWaring?id=" + projectData?.value?.id}>
                            <Button type={"link"}>(查看告警数据)</Button>
                        </RouterLink>
                    </div> : null}
                    {
                        stressometerData.value.map((data, index) => {

                            return <div style={{width: "800px", height: "300px", display: "inline-block"}} ref={dom => {
                                if (dom === null) {
                                    return;
                                }
                                const myChart = echarts.init(dom);

                                const option = {
                                    title: {
                                        text: data.name
                                    },
                                    tooltip: {
                                        trigger: 'axis'
                                    },
                                    legend: {
                                        data: new Array(4).fill(null).map((v, i) => {
                                            return `通道${i + 1}`
                                        })
                                    },
                                    grid: {
                                        left: '3%',
                                        right: '4%',
                                        bottom: '3%',
                                        containLabel: true
                                    },
                                    toolbox: {
                                        feature: {
                                            saveAsImage: {}
                                        }
                                    },
                                    xAxis: {
                                        type: 'category',
                                        boundaryGap: false,
                                        data: data.map(v => moment(v.receiveTime).format('YYYY-MM-DD HH:mm:ss')),
                                    },
                                    yAxis: {
                                        type: 'value'
                                    },
                                    series: new Array(4).fill(null).map((v, i) => {
                                        return {
                                            name: `通道${i + 1}`,
                                            type: 'line',
                                            data: data.map(v => v["zxSz" + (i + 1)]),
                                            // data: [120, 132, 101, 134, 90, 230, 210]
                                        }
                                    })
                                };

                                option && myChart.setOption(option);
                            }}></div>
                        })
                    }

                </div>
            }

        </div>
    }
})
