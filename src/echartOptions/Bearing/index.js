import * as echarts from "echarts";

export const  shearWall = {
    legendTitle:'剪力墙最大压应力',
    tooltip: {
        trigger: 'axis',
        axisPointer: {
            type: 'line',
            lineStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#548DAB30' },     // 0% 位置：不透明蓝色
                    { offset: 1, color: '#548DAB21' }    // 100% 位置：透明蓝色
                ]),
                width: 33,
                type: 'solid',
            },
        },
        position:['20%','50%']
    },
    grid: {
        top: 30, left: 60, right: 30, bottom: 20
    },
    xAxis: {
        type: 'category',
        boundaryGap: true,
        axisLabel: {
            show: false, // 如果完全不想显示文字可以设为 false
            color: "#fff",
            fontSize: 12,
            interval: 0, // ✅ 强制显示所有标签
            rotate: 0, // ✅ 旋转角度，推荐 30 或 45
            overflow:'breakAll',
        }, // ✅ X轴文字
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLine: {
            lineStyle: {
                color: "#fff",
            },
        },
        data: ['2000年竣工验收', '518震动检测(含桅杆)', '518震动检测(不桅杆)', '2021年10月台风“圆规”', '2025年台风“桦加沙”','2025年9月26号检测']
    },
    yAxis: {
        type: 'value',
        axisLabel: { color: "#fff" }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        min:22.8,
        max:24.6
    },
    series: [
        {
            name: '剪力墙最大压应力',
            type: 'line',
            data:  [23.481,23.761,23.584,23.656,23.840,24.479],
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
                width: 3,
                color: '#a99a5e'
            },
            itemStyle: {
                color: '#a99a5e',
                borderWidth: 2,
                borderColor: '#fff'
            },
            smooth: true,
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [{
                        offset: 0, color: 'rgba(115, 117, 101, 0.5)'
                    }, {
                        offset: 1, color: 'rgba(115, 117, 101, 0.1)'
                    }]
                }
            }
        }
    ]
};


export const frameColumn = {
    legendTitle:'框架柱最大压应力',
    tooltip: {
        trigger: 'axis',
        axisPointer: {
            type: 'line',
            lineStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#548DAB30' },     // 0% 位置：不透明蓝色
                    { offset: 1, color: '#548DAB21' }    // 100% 位置：透明蓝色
                ]),
                width: 33,
                type: 'solid',
            },
        },
    },
    grid: {
        top: 30, left: 60, right: 30, bottom: 20
    },
    xAxis: {
        type: 'category',
        boundaryGap: true,
        axisLabel: {
            show: false, // 如果完全不想显示文字可以设为 false
            color: "#fff",
            fontSize: 12,
            interval: 0, // ✅ 强制显示所有标签
            rotate: 0, // ✅ 旋转角度，推荐 30 或 45
            overflow:'breakAll',
        }, // ✅ X轴文字
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLine: {
            lineStyle: {
                color: "#fff",
            },
        },
        data: ['2000年竣工验收', '518震动检测(含桅杆)', '518震动检测(不桅杆)', '2021年10月台风“圆规”', '2025年台风“桦加沙”','2025年9月26号检测']
    },
    yAxis: {
        type: 'value',
        axisLabel: { color: "#fff" }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        min:36.4,
        max:38
    },
    series: [
        {
            name: '框架柱最大压应力',
            type: 'line',
            data: [37.023,37.120,37.664,37.624,37.910,37.846],
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
                width: 3,
                color: '#91cc75'
            },
            itemStyle: {
                color: '#91cc75',
                borderWidth: 2,
                borderColor: '#fff'
            },
            smooth:true,
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [{
                        offset: 0, color: 'rgba(145, 204, 117, 0.5)'
                    }, {
                        offset: 1, color: 'rgba(145, 204, 117, 0.1)'
                    }]
                }
            }
        }
    ]
};

export const frameBeam = {
    legendTitle:"梁最大弯曲应力",
    tooltip: {
        trigger: 'axis',
        axisPointer: {
            type: 'line',
            lineStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#548DAB30' },     // 0% 位置：不透明蓝色
                    { offset: 1, color: '#548DAB21' }    // 100% 位置：透明蓝色
                ]),
                width: 33,
                type: 'solid',
            },
        },
    },
    grid: {
        top: 30, left: 60, right: 30, bottom: 20
    },
    xAxis: {
        type: 'category',
        boundaryGap: true,
        axisLabel: {
            show: false, // 如果完全不想显示文字可以设为 false
            color: "#fff",
            fontSize: 12,
            interval: 0, // ✅ 强制显示所有标签
            rotate: 0, // ✅ 旋转角度，推荐 30 或 45
            overflow:'breakAll',
        }, // ✅ X轴文字
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLine: {
            lineStyle: {
                color: "#fff",
            },
        },
        data: ['2000年竣工验收', '518震动检测(含桅杆)', '518震动检测(不桅杆)', '2021年10月台风“圆规”', '2025年台风“桦加沙”','2025年9月26号检测']
    },
    yAxis: {
        type: 'value',
        axisLabel: { color: "#fff" }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        min:19.8,
        max:21.4
    },
    series: [
        {
            name: '梁最大弯曲应力',
            type: 'line',
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
                width: 3,
                color: '#5470c6'
            },
            itemStyle: {
                color: '#5470c6',
                borderWidth: 2,
                borderColor: '#fff'
            },
            data: [20.329, 20.656, 20.332, 21.154, 20.850, 21.178]
        }
    ]

}

export const supportTruss = {
    legendTitle:"支撑桁架最大压应力",
    tooltip: {
        trigger: 'axis',
        axisPointer: {
            type: 'line',
            lineStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: '#548DAB30' },     // 0% 位置：不透明蓝色
                    { offset: 1, color: '#548DAB21' }    // 100% 位置：透明蓝色
                ]),
                width: 33,
                type: 'solid',
            },
        },
    },
    grid: {
        top: 30, left: 60, right: 30, bottom: 20
    },
    xAxis: {
        type: 'category',
        boundaryGap: true,
        axisLabel: {
            show: false, // 如果完全不想显示文字可以设为 false
            color: "#fff",
            fontSize: 12,
            interval: 0, // ✅ 强制显示所有标签
            rotate: 0, // ✅ 旋转角度，推荐 30 或 45
            overflow:'breakAll',
        }, // ✅ X轴文字
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLine: {
            lineStyle: {
                color: "#fff",
            },
        },
        data: ['2000年竣工验收', '518震动检测(含桅杆)', '518震动检测(不桅杆)', '2021年10月台风“圆规”', '2025年台风“桦加沙”','2025年9月26号检测']
    },
    yAxis: {
        type: 'value',
        axisLabel: { color: "#fff" }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        min:-230,
        max:-214
    },
    series: [
        {
            name: '支撑桁架最大压应力',
            type: 'line',
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
                width: 3,
                color: '#ee6666'
            },
            itemStyle: {
                color: '#ee6666',
                borderWidth: 2,
                borderColor: '#fff'
            },
            data: [-219.87,-220.87,-226.69 ,-224.47,-226.30,-228.66]
        },
        {
            name: '支撑桁架最大轴拉力',
            type: 'line',
            symbol: 'circle',
            symbolSize: 8,
            lineStyle: {
                width: 3,
                color: '#5470c6'
            },
            itemStyle: {
                color: '#5470c6',
                borderWidth: 2,
                borderColor: '#fff'
            },
            data: [14315, 15261, 14441, 15184, 15236, 15107]
        }
    ]
}
