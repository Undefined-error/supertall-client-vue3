<template>
  <div class="container">
    <div v-for="(project, index) in filteredProjects" :key="index" :ref="el => chartRefs[index] = el"
      class="chart-container">
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, onBeforeUnmount, ref, nextTick, computed } from 'vue'
import * as echarts from 'echarts';
import { getEnvironmentEcharts } from "@/api/project_management/environment/index.js";
import { useRoute } from 'vue-router'
import moment from 'moment'
const route = useRoute()
// 状态管理
const projects = ref([]);
const chartRefs = ref([]);
let chartInstances = [];
const currentProjectId = ref(null)
const activeDeviceId = ref(null); // 跟踪激活的设备ID

// 维度映射
const dims = {
  time: 0,
  windSpeed: 1,
  windDirection: 2
};
const arrowSize = 14;

// 按设备ID过滤项目
const filteredProjects = computed(() => {
  if (!activeDeviceId.value) return projects.value;
  return projects.value.filter(project => project.deviceId === activeDeviceId.value);
});

// 风向角度转换（气象角度 -> 图表旋转角度）
function convertWindDirection(degrees) {
  return (270 - degrees) * Math.PI / 180;
}

// 风向箭头自定义渲染
function renderArrow(param, api) {
  const point = api.coord([api.value(dims.time), api.value(dims.windSpeed)]);
  return {
    type: 'path',
    shape: {
      pathData: 'M0,-8 L24,0 L0,8 L8,0 Z',
      x: -arrowSize / 2,
      y: -arrowSize / 2,
      width: arrowSize,
      height: arrowSize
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

// 图表数据格式化
function prepareChartData(projectData) {
  const { createTime, ws, wd } = projectData;
  return createTime.map((time, index) => {
    const date = new Date(time);
    const [year, month, day, hours, minutes, seconds] = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
      String(date.getHours()).padStart(2, '0'),
      String(date.getMinutes()).padStart(2, '0'),
      String(date.getSeconds()).padStart(2, '0')
    ];
    // return [`${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`, ws[index], wd[index]];
    return [`${hours}:${minutes}:${seconds}`, ws[index], wd[index]];
  });
}

// 初始化图表
const initChart = (dom, projectData) => {
  const chartData = prepareChartData(projectData);
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { crossStyle: { color: '#999' } },
      formatter(params) {
        const data = params[0].data;
        const dir = getCompassDirection(data[2]);
        return `${data[0]}<br/>风速：${data[1].toFixed(1)} m/s<br/>风向：${dir} (${data[2].toFixed(1)}°)`;
      }
    },
    legend: {
      top: '4%',
      left: 'center',
      data: [
        {
          name: '风速',
          textStyle: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
          icon: 'circle',
          itemWidth: 15,
          itemHeight: 15,
        },
        {
          name: '风向',
          icon: 'path://M0,-8 L24,0 L0,8 L8,0 Z',
          symbolSize: [24, 16],
          symbolOffset: [0, 0],
          itemStyle: { color: '#58D9F9' }
        }
      ],
      textStyle: { color: '#fff' }
    },
    grid: { top: '18%', left: '10%', right: '3%', bottom: '18%' },
    xAxis: {
      type: 'category',
      boundaryGap: true,

      splitLine: { show: false },
      axisLine: { lineStyle: { color: '#fff' } },
      axisLabel: { color: '#fff' },
      data: chartData.map(item => item[0])
    },
    yAxis: {
      name: '风速 (m/s)',
      type: 'value',
      axisLine: { lineStyle: { color: '#fff' } },
      axisLabel: { color: '#fff' },
      splitLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.8)' } }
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
        encode: { x: dims.time, y: dims.windSpeed },
        data: chartData,
        z: 10
      },
      {
        name: '风速',
        type: 'line',
        smooth: true,
        showSymbol: false,
        encode: { x: dims.time, y: dims.windSpeed },
        itemStyle: { color: 'rgb(232,105,37)' },
        lineStyle: { width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(232,105,37, 0.5)' },
            { offset: 1, color: 'rgba(232,105,37, 0.1)' }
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
};

// 风向文字转换（角度 -> 方位，如：0°→北）
function getCompassDirection(degrees) {
  const directions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
}

// -------------------- 核心优化：统一消息监听逻辑 --------------------
// 1. 统一的Vuplex消息处理函数
const handleUnityMessage = (event) => {
  try {
    const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    console.log('Message received from Unity:', json);

    if (json.type === 'windCombined') {
      activeDeviceId.value = json.deviceId || null;
      renderCharts(); // 设备切换时重新渲染图表
    }

    if (json.command === 'refresh') {
      renderCharts(); // 刷新命令时重新渲染图表
    }
  } catch (e) {
    console.error('Error processing Unity message:', e);
  }
};

// 2. 初始化Vuplex监听（先移除旧监听，再添加新监听，避免重复）
const setupVuplexListener = () => {
  if (window.vuplex) {
    initializeVuplex();
  } else {
    window.addEventListener('vuplexready', initializeVuplex, { once: true });
  }
};

const initializeVuplex = () => {
  if (!window.vuplex) return console.error('Vuplex not available');

  // 关键：绑定前先移除旧监听，彻底避免重复
  window.vuplex.removeEventListener('message', handleUnityMessage);
  window.vuplex.addEventListener('message', handleUnityMessage);

  // 通知Unity前端已就绪
  window.vuplex.postMessage(JSON.stringify({ status: 'ready' }));
};

// -------------------- 核心优化：修复resize事件解绑 --------------------
// 3. 命名的resize处理函数（确保绑定/解绑引用一致）
const handleResize = () => {
  chartInstances.forEach(instance => instance && instance.resize());
};

// 渲染图表（先销毁旧图表，再初始化新图表）
async function renderCharts() {
  // 销毁现有图表，避免内存泄漏
  chartInstances.forEach(instance => instance && instance.dispose());
  chartInstances = [];

  await nextTick(); // 等待DOM更新（确保ref已挂载）

  // 为过滤后的项目初始化新图表
  chartInstances = filteredProjects.value.map((project, index) => {
    return chartRefs.value[index] ? initChart(chartRefs.value[index], project) : null;
  });
}

// -------------------- 生命周期钩子 --------------------
onMounted(async () => {
  currentProjectId.value = route.query?.projectId??""

  // 初始化Vuplex监听（仅调用一次，避免重复）
  setupVuplexListener();

  // 请求图表数据
  const res = await getEnvironmentEcharts(currentProjectId.value);
  if (res.code === 200) {
    projects.value = res.data.map(v=>({
      ...v,
      createTime:v.createTime.map(iv=>moment(iv).format('YYYY-MM-DD HH:mm:ss'))
    }));
    await renderCharts();

    // 绑定resize事件（使用命名函数）
    window.addEventListener('resize', handleResize);
  }
});

// 卸载前清理Vuplex监听
onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', handleUnityMessage);
  }
});

// 卸载时清理图表和resize监听
onUnmounted(() => {
  // 销毁所有图表
  chartInstances.forEach(instance => instance && instance.dispose());
  // 解绑resize事件（与绑定的命名函数一致）
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.container{
  width: 443px;

  overflow-y: auto;
  /* 限制容器高度才会出现滚动（根据需求调整，也可保留auto但需内容足够长） */
  max-height: 100vh; /* 示例：最大高度为视口80%，可替换为固定值如600px */
  /* webkit内核滚动条样式 */
  &::-webkit-scrollbar {
    width: 15px; /* 滚动条宽度（纤细不突兀） */
    height: 6px;
  }

  /* 滚动条轨道（背景） */
  &::-webkit-scrollbar-track {
    background: transparent; /* 完全透明，融入容器背景 */
    border-radius: 8px; /* 与滚动条圆角呼应 */
  }

  /* 滚动条滑块（拖动部分） */
  &::-webkit-scrollbar-thumb {
    background: #1a7ef0; /* 半透明灰色，不遮挡背景 */
    border-radius: 3px; /* 圆角优化手感 */
    transition: background 0.3s ease; /* 过渡动画更丝滑 */
  }
}
.chart-container {
  width: 443px;
  height: 400px;
  margin-bottom: 40px;
  padding: 20px;
  border-radius: 8px;
  box-sizing: border-box;
}

.chart-title {
  color: #fff;
  margin-bottom: 15px;
  font-size: 16px;
}
</style>