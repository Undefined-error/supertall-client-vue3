import {defineComponent, ref} from 'vue'
import * as echarts from 'echarts'
import {getInfoToWeb} from "@/api/system/spaceborne.js";
const Line = (props) => {

    const data = props.data;
    return <div style={{width: "433px", height: "260px"}} ref={el => {

        if (el == null) {
            return;
        }
        const option = {
            color: [props.lineColor],
            title: {
                text: props.data.id,
                left: "center",
                textStyle: {
                    color: '#fff',      // 文字颜色设为白色[1,3](@ref)
                    fontSize: 18        // 可选字体大小
                }
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'cross',
                    label: {
                        backgroundColor: props.color
                    }
                }
            },
            // legend: {
            //     data: ['Line 1', 'Line 2', 'Line 3', 'Line 4', 'Line 5']
            // },
            toolbox: {
                feature: {
                    saveAsImage: {
                        show: false,
                    }
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    boundaryGap: false,
                    data: Object.keys(data.value),
                    axisLine: {
                        show: true,
                        colors: "#fff",
                        lineStyle: {
                            color: '#fff', // 轴线颜色
                            width: 3
                        },
                    },
                    axisLabel: {
                        color: '#fff'   // y轴刻度标签设为白色[8](@ref)
                    }
                }
            ],
            yAxis: [
                {
                    show: true,
                    type: 'value',
                    axisLine: {
                        show: true,
                        colors: "#fff",
                        lineStyle: {
                            color: '#fff', // 轴线颜色
                            width: 3
                        },
                    },


                    axisLabel: {
                        show: true,

                        color: '#fff'   // y轴刻度标签设为白色[8](@ref)
                    }
                }
            ],
            series: [
                {
                    name: '星载数据',
                    type: 'line',
                    stack: 'Total',
                    smooth: true,
                    lineStyle: {
                        width: 3
                    },
                    showSymbol: false,
                    areaStyle: {
                        opacity: 0.8,
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            {
                                offset: 0,
                                color: props.color
                            },
                            {
                                offset: 1,
                                color: props.color
                            }
                        ])
                    },
                    emphasis: {
                        focus: 'series'
                    },
                    data: Object.values(data.value)
                }
            ]
        };
        const domEchart = echarts.init(el);
        domEchart.setOption(option);
    }}>

    </div>
}

const lineColors = [
    "#bc8e1f",
    "#1496b6",
    "#bc1e20",
    "#1ba520"
];

const colors = [
    "#957226",
    "#16698e",
    "#951b25",
    "#158425"
];
export default defineComponent({


    setup() {
        let data = ref(null)
        getInfoToWeb().then((res) => {
            if (res?.code === 200) {
                data.value = res.data
            }
        })
        return () => <div>


                {
                        data.value ? data.value?.map((item, i) => {

                            return  <Line data={item} color={colors[i]} lineColor={lineColors[i]} />

                        }
                    ) : null
                }


        </div>
    }
})
