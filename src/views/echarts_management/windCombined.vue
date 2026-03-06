<template>
  <div class="container">
    <el-empty
        v-if="filteredProjects.length === 0"
        description="暂无数据"
        :image-size="100"
    />

    <div
        v-for="(project, index) in filteredProjects"
        v-else
        :key="index"
        :ref="el => chartRefs[index] = el"
        class="chart-container"
    >
    </div>
  </div>
</template>

<script setup>
import {onMounted, onUnmounted, ref, nextTick, computed} from 'vue'
import * as echarts from 'echarts';
import {ElEmpty} from 'element-plus';

let chartInstance = null
import {getEnvironmentEcharts} from "@/api/project_management/environment/index.js";

const projects = ref([]);
const chartRefs = ref([]);
let chartInstances = [];
const activeDeviceId = ref(); // Track the active device ID
// const activeDeviceId = ref("1911629964663324672"); // Track the active device ID

// Define dimensions mapping
const dims = {
  time: 0,
  windSpeed: 1,
  windDirection: 2
};

const arrowSize = 14;

// Filter projects based on activeDeviceId
const filteredProjects = computed(() => {
  if (!activeDeviceId.value) {
    return projects.value;
  }
  return projects.value.filter(project => project.deviceId == activeDeviceId.value);
});

// Convert meteorological wind direction (0°=N, 90°=E) to chart rotation (0°=right, 90°=down)
function convertWindDirection(degrees) {
  return (270 - degrees) * Math.PI / 180;
}

// Custom render function for wind direction arrows
function renderArrow(param, api) {
  const point = api.coord([
    api.value(dims.time),
    api.value(dims.windSpeed)
  ]);

  return {
    type: 'path',
    shape: {
      pathData: 'M0,-8 L24,0 L0,8 L8,0 Z',
      x: -12,  // 调整为宽度的一半
      y: -8,   // 调整为高度的一半
      width: 24,
      height: 16
    },
    rotation: convertWindDirection(api.value(dims.windDirection)),
    position: point,
    style: api.style({
      fill: '#58D9F9',
      stroke: '#0d47a1',
      lineWidth: 1
    })
  };
}

// Prepare chart data from the new format
function prepareChartData(projectData) {
  const {createTime, ws, wd} = projectData;
  return createTime.map((time, index) => {
    const date = new Date(time);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return [
      `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`,
      ws[index],
      wd[index]
    ];
  });
}

const initChart = (dom, projectData) => {
  const chartData = prepareChartData(projectData);

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        crossStyle: {
          color: '#999'
        }
      },
      formatter(params) {
        const data = params[0].data;
        const dir = getCompassDirection(data[2]);
        return `${data[0]}<br/>风速：${data[1].toFixed(1)} m/s<br/>风向：${dir} (${data[2].toFixed(1)}°)`;
      }
    },
    legend: {
      top: '4%',
      left: '10%',
      data: [
        {
          name: '风速',
          // icon: 'rect' // 默认矩形
          textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
          icon: 'circle', // 新增图标类型设置
          itemWidth: 15,   // 调整图标宽度
          itemHeight: 15,   // 调整图标高度
        },
        {
          name: '风向',
          icon: 'path://M0,-8 L24,0 L0,8 L8,0 Z', // 使用SVG path定义风向标
          symbolSize: [24, 16], // 设置图标大小（宽24，高16）
          symbolOffset: [0, 0], // 调整图标位置偏移
          itemStyle: {
            color: '#58D9F9' // 保持与风向箭头一致的颜色
          }
        }
      ],
      textStyle: {color: '#fff'}
    },

    grid: {
      top: '18%',
      left: '12%',
      right: '3%',
      bottom: '18%'
    },
    toolbox: {
      right: "10%",
      feature: {
        dataZoom: {
          yAxisIndex: 'none'
        },
        restore: {},
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      }
    },
    xAxis: {
      type: 'category',
      splitLine: {
        show: false
      },
      axisLine: {
        lineStyle: {color: '#fff'}
      },
      axisLabel: {
        color: '#fff',
      },
      data: chartData.map(item => item[0])
    },

    yAxis: {
      name: '风速 (m/s)',
      type: 'value',
      axisLine: {
        lineStyle: {color: '#fff'}
      },
      axisLabel: {
        color: '#fff'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    },

    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
        textStyle: {
          color: '#fff'
        }
      },
      {
        start: 0,
        end: 100,
        height: 15,
        handleSize: 8,
        textStyle: {
          color: '#fff'
        },
        handleStyle: {
          color: '#fff',
        }
      }
    ],
    series: [
      {
        name: '风向',
        type: 'custom',
        renderItem: renderArrow,
        encode: {
          x: dims.time,
          y: dims.windSpeed
        },
        data: chartData,
        z: 10
      },
      {
        name: '风速',
        type: 'line',
        smooth: true,
        showSymbol: false, //不显示数据点
        encode: {
          x: dims.time,
          y: dims.windSpeed
        },
        itemStyle: {
          color: 'rgb(232,105,37)'
        },
        lineStyle: {
          width: 2
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(232,105,37, 0.5)'
            },
            {
              offset: 1,
              color: 'rgba(232,105,37, 0.1)'
            }
          ])
        },
        data: chartData,
        z: 1
      }
    ]
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
}

function getCompassDirection(degrees) {
  const directions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
}

const setupVuplexListener = () => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    window.addEventListener('vuplexready', addMessageListener);
  }
};

function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      // Handle windCombined message with deviceId
      if (json.type === 'windCombined') {
        activeDeviceId.value = json.deviceId || null; // Set to null if deviceId is empty
        renderCharts(); // Re-render charts when device changes
      }

      if (json.command === "refresh") {
        renderCharts();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({status: "ready"}));
  }
}

async function renderCharts() {
  // Dispose existing charts
  chartInstances.forEach(instance => {
    if (instance) {
      instance.dispose();
    }
  });
  chartInstances = [];

  await nextTick();

  // Initialize new charts for filtered projects
  chartInstances = filteredProjects.value.map((project, index) => {
    return initChart(chartRefs.value[index], project);
  });
}

onMounted(async () => {
  setupVuplexListener();
  const projectId = '1902610188070813696';
  const res = await getEnvironmentEcharts(projectId);
  if (res.code === 200) {
    projects.value = res.data;
    await renderCharts();

    window.addEventListener('resize', () => {
      chartInstances.forEach(instance => instance && instance.resize());
    });
  }
})

onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
})

onUnmounted(() => {
  chartInstances.forEach(instance => {
    if (instance) {
      instance.dispose();
    }
  });
  window.removeEventListener('resize', () => {
    chartInstances.forEach(instance => instance && instance.resize());
  });
})
</script>

<style scoped>
.container {
  width: 90%;
  height: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: auto;
  padding: 20px;
  border-radius: 8px;
  box-sizing: border-box;

  .chart-container {
    background-color: rgb(41, 45, 48);
    width: 100%;
    height: 400px;
    gap: 20px;
    margin: auto;
    padding: 20px;
    border-radius: 8px;
    box-sizing: border-box;
  }
}

.chart-title {
  color: #fff;
  margin-bottom: 15px;
  font-size: 16px;
}
</style>