import * as echarts from "echarts";

export const phaseOne = {
    legendTitle:'1阶',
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
        // 相对位置，放置在容器正中间
        position: ['20%', '50%']
    },
    grid:{
        top:5,bottom:10
    },
    xAxis: {
        type: 'value',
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
        splitLine: {
            show: false,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
    },
    yAxis: {
        type: 'category',
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLabel: {
            lineHeight:12,
            color: "#fff",
            hideOverlap: false, // 关键，默认 true 会把最后一个隐藏
        }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        max:72,
        data: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73]
    },
    series: [
        {
            name: '2000年竣工验收',
            type: 'line',
            connectNulls: true,
            data: [0.030,0.050,0.080,0.110,0.150,0.190,0.230,0.270,0.320,0.370,0.440,0.500,0.550,0.610,0.660,0.720,0.780,0.830,0.890,0.950,1.000,1.060,1.130,1.190,1.260,1.330,1.390,1.460,1.530,1.600,1.670,1.740,1.810,1.880,1.950,2.020,2.090,2.160,2.230,2.300,2.380,2.450,2.520,2.600,2.670,2.740,2.810,2.890,2.960,3.050,3.120,3.190,3.260,3.330,3.400,3.470,3.540,3.610,3.680,3.750,3.820,3.910,4.000,4.080,4.140,4.200,4.260,4.320,4.380,4.530,4.610,4.660,null]
        },
        {
            name: '518震动检测(含桅杆)',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.210,null,null,null,null,null,null,null,0.450,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.960,null,null,null,null,null,null,null,null,null,null,null,null,null,null,1.500,null,null,null,null,null,null,null,null,null,null,null,null,null,2.100,null,null,null,null,null,null,null,null,2.300,null,null,null]
        },
        {
            name: '518震动检测(不桅杆)',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.205,null,null,null,null,null,null,null,0.445,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.955,null,null,null,null,null,null,null,null,null,null,null,null,null,null,1.450,null,null,null,null,null,null,null,null,null,null,null,null,null,2.050,null,null,null,null,null,null,null,null,2.100,null,null,null]

        },
        {
            name: '2021年10月台风“圆规”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.215,null,null,null,null,null,null,null,0.455,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.970,null,null,null,null,null,null,null,null,null,null,null,null,null,null,1.600,null,null,null,null,null,null,null,null,null,null,null,null,null,2.150,null,null,null,null,null,null,null,null,2.400,null,null,null]

        },
        {
            name: '2025年台风“桦加沙”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.200,null,null,null,null,null,null,null,0.440,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.950,null,null,null,null,null,null,null,null,null,null,null,null,null,null,1.400,null,null,null,null,null,null,null,null,null,null,null,null,null,2.000,null,null,null,null,null,null,null,null,2.200,null,null,null]

        },
        {
            name: '2025年9月26号检测',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.220,null,null,null,null,null,null,null,0.470,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.980,null,null,null,null,null,null,null,null,null,null,null,null,null,null,1.650,null,null,null,null,null,null,null,null,null,null,null,null,null,2.150,null,null,null,null,null,null,null,null,2.350,null,null,null]

        }
    ]

}

export const phaseTwo = {
    legendTitle:'2阶',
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
    grid:{
        top:5,bottom:10
    },
    // grid: {
    //     top: 30, left: 60, right: 30, bottom: 20
    // },
    xAxis: {
        type: 'value',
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
        splitLine: {
            show: false,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
    },
    yAxis: {
        type: 'category',
        position:"right",
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLabel: {
            lineHeight:12,
            color: "#fff",
            hideOverlap: false, // 关键，默认 true 会把最后一个隐藏
        }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        max:72,
        data: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73]
    },
    series: [
        {
            name: '2000年竣工验收',
            type: 'line',
            connectNulls: true, // 连接空值
            data: [-0.030,-0.060,-0.090,-0.120,-0.160,-0.200,-0.250,-0.290,-0.340,-0.400,-0.440,-0.500,-0.560,-0.610,-0.660,-0.720,-0.770,-0.830,-0.890,-0.950,-1.000,-1.060,-1.120,-1.190,-1.250,-1.320,-1.380,-1.450,-1.510,-1.580,-1.650,-1.720,-1.790,-1.860,-1.930,-2.000,-2.070,-2.140,-2.210,-2.280,-2.360,-2.430,-2.500,-2.580,-2.650,-2.720,-2.790,-2.870,-2.940,-3.040,-3.110,-3.180,-3.250,-3.320,-3.400,-3.470,-3.540,-3.610,-3.680,-3.750,-3.820,-3.920,-4.020,-4.100,-4.160,-4.220,-4.290,-4.350,-4.420,-4.570,-4.650,-4.710,null]
        },
        {
            name: '518震动检测(含桅杆)',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,-0.210,null,null,null,null,null,null,null,-0.450,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.950,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-1.450,null,null,null,null,null,null,null,null,null,null,null,null,null,-2.100,null,null,null,null,null,null,null,null,-2.350,null,null,null]

        },
        {
            name: '518震动检测(不桅杆)',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,-0.205,null,null,null,null,null,null,null,-0.445,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.955,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-1.450,null,null,null,null,null,null,null,null,null,null,null,null,null,-2.050,null,null,null,null,null,null,null,null,-2.100,null,null,null]


        },
        {
            name: '2021年10月台风“圆规”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,-0.2150,null,null,null,null,null,null,null,-0.455,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.970,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-1.600,null,null,null,null,null,null,null,null,null,null,null,null,null,-2.150,null,null,null,null,null,null,null,null,-2.400,null,null,null]

        },
        {
            name: '2025年台风“桦加沙”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,-0.200,null,null,null,null,null,null,null,-0.440,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.950,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-1.400,null,null,null,null,null,null,null,null,null,null,null,null,null,-2.000,null,null,null,null,null,null,null,null,-2.200,null,null,null]


        },
        {
            name: '2025年9月26号检测',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,-0.2200,null,null,null,null,null,null,null,-0.470,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.980,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-1.650,null,null,null,null,null,null,null,null,null,null,null,null,null,-2.150,null,null,null,null,null,null,null,null,-2.350,null,null,null]

        }
    ]
}


export const phaseThree = {
    legendTitle:'3阶',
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
    grid:{
        top:5,bottom:10
    },
    // grid: {
    //     top: 30, left: 60, right: 30, bottom: 20
    // },
    xAxis: {
        type: 'value',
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
        splitLine: {
            show: false,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
    },
    yAxis: {
        type: 'category',
        axisTick: { show: false }, // ✅ 去除刻度线
        axisLabel: {
            color: "#fff",
            hideOverlap: false, // 关键，默认 true 会把最后一个隐藏
        }, // ✅ Y轴文字
        splitLine: {
            show: true,
            lineStyle: {
                color: "rgba(255,255,255,0.4)" ,
                type: "dashed", // ✅ 分割线虚线
            },
        },
        max:72,
        data: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73]
    },
    series: [
        {
            name: '2000年竣工验收',
            type: 'line',
            connectNulls: true, // 连接空值
            data: [-0.020,-0.020,-0.060,-0.100,-0.130,-0.160,-0.210,-0.240,-0.280,-0.330,0.060,0.030,0.030,0.030,0.030,0.030,0.030,0.030,0.050,0.050,0.030,0.030,0.020,0.020,0.020,0.020,0.020,0.020,0.010,0.010,0.010,0.010,0.010,0.020,0.010,-0.010,-0.010,-0.010,-0.010,-0.010,-0.020,-0.020,-0.020,-0.020,-0.020,-0.030,-0.030,-0.030,-0.040,-0.020,0.000,0.000,0.000,0.000,0.000,-0.010,-0.010,-0.010,-0.010,-0.010,0.360,0.020,-0.010,-0.070,-0.780,-0.110,-0.060,-0.130,-0.130,-0.040,-0.020,null]

        },
        {
            name: '518震动检测(含桅杆)',
            type: 'line',
            connectNulls: true,
            data:[0.000,null,null,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.020,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.030,null,null,null,null,null,null,null,null,null,null,null,null,null,0.020,null,null,null,null,null,null,null,null,-0.100,null,null,null]
        },
        {
            name: '518震动检测(不桅杆)',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.020,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.030,null,null,null,null,null,null,null,null,null,null,null,null,null,0.020,null,null,null,null,null,null,null,null,-0.100,null,null,null]


        },
        {
            name: '2021年10月台风“圆规”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,0.060,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.025,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.030,null,null,null,null,null,null,null,null,null,null,null,null,null,0.025,null,null,null,null,null,null,null,null,-0.090,null,null,null]


        },
        {
            name: '2025年台风“桦加沙”',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.016,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.035,null,null,null,null,null,null,null,null,null,null,null,null,null,0.030,null,null,null,null,null,null,null,null,-1.050,null,null,null]



        },
        {
            name: '2025年9月26号检测',
            type: 'line',
            connectNulls: true,
            data: [0.000,null,null,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,0.050,null,null,null,null,null,null,null,null,null,null,null,null,null,null,0.015,null,null,null,null,null,null,null,null,null,null,null,null,null,null,-0.020,null,null,null,null,null,null,null,null,null,null,null,null,null,0.025,null,null,null,null,null,null,null,null,-1.100,null,null,null]


        }
    ]
}
