<template>
  <div v-if="props.msg?.projectId" class="chart-container">
    <!-- 图表容器 -->
    <div class="echarts-box" ref="chartRef"></div>

    <!-- 进度点（切换图表） -->
    <div class="dots-group">
      <span v-for="(item, index) in tabs" :key="item.key" class="dot" :class="{ active: activeChart === item.key }"
        @click="switchChart(item.key)" :title="getDotTitle(item.key)"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import * as echarts from "echarts";
import { getWebInfo } from "@/api/echart/index.js";

const props = defineProps({
  msg: { type: Object, default: () => ({}) }
});

const chartRef = ref(null);
let myChart = null;

const activeChart = ref("co2"); // 默认显示 CO₂
const apiData = ref([]);

// 指示点对应图表（补充中文标题，优化tooltip）
const tabs = [
  { key: "co2", title: "CO₂浓度对比" },
  { key: "humidity", title: "相对湿度对比" },
  { key: "temperature", title: "干球温度对比" },
  { key: "enthalpy", title: "焓值对比" }
];

// 防抖 & resize handler
let fetchTimer = null;
let resizeHandler = null;

// 获取指示点中文标题
const getDotTitle = (key) => {
  return tabs.find(item => item.key === key)?.title || key;
};

// 获取数据并更新图表
async function getList(projectId) {
  if (!projectId) return;

  try {
    const res = await getWebInfo(projectId);
    if (res?.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      apiData.value = res.data;
      await nextTick();
      updateOrInitChart();
    } else {
      apiData.value = [];
      myChart?.clear();
    }
  } catch (err) {
    console.error('数据请求异常：', err);
    apiData.value = [];
    myChart?.clear();
  }
}

// 初始化或更新图表
function updateOrInitChart() {
  if (!chartRef.value) return;
  if (!myChart) {
    // 初始化ECharts，深色背景（与外层统一）
    myChart = echarts.init(chartRef.value, null, {
      renderer: "canvas",
      backgroundColor: "#2c3e50"
    });
    resizeHandler = () => myChart && myChart.resize();
    window.addEventListener("resize", resizeHandler);
  }
  updateChart();
}

// 切换图表
function switchChart(key) {
  activeChart.value = key;
  updateChart();
}

// 更新图表配置（统一样式：隐藏横线、优化配色）
function updateChart() {
  if (!myChart || !apiData.value.length) {
    myChart?.clear();
    return;
  }

  let option = {};
  switch (activeChart.value) {
    case "co2": option = getCo2Option(apiData.value); break;
    case "humidity": option = getHumidityOption(apiData.value); break;
    case "temperature": option = getTemperatureOption(apiData.value); break;
    case "enthalpy": option = getEnthalpyOption(apiData.value); break; // 修正函数名
  }

  myChart.setOption(option, true);
}

// 挂载/监听 projectId
onMounted(() => {
  if (props.msg?.projectId) getList(props.msg.projectId);
});
watch(() => props.msg?.projectId, (newId, oldId) => {
  if (newId && newId !== oldId) {
    if (fetchTimer) clearTimeout(fetchTimer);
    fetchTimer = setTimeout(() => getList(newId), 180);
  }
});

// 卸载清理
onUnmounted(() => {
  if (resizeHandler) window.removeEventListener("resize", resizeHandler);
  myChart?.dispose();
  myChart = null;
  if (fetchTimer) clearTimeout(fetchTimer);
});

// ========== 图表配置函数（统一样式：隐藏横线、优化配色） ==========
// 1. CO₂浓度图表
function getCo2Option(data) {
  const xData = data.map(i => (i.time || '').substring(0, 5));
  return {
    title: {
      text: "室内外 CO₂ 浓度对比",
      left: "center",
      textStyle: { color: "#fff", fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255,255,255,0.9)",
      textStyle: { color: "#333" }
    },
    legend: {
      data: ["室外CO₂", "室内CO₂"],
      bottom: "6%", // 给指示点留空间
      left: "center",
      textStyle: { color: "#e0e0e0", fontSize: 12 }
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisTick: { show: false },
      axisLine: { show: false } // 隐藏X轴横线
    },
    yAxis: {
      type: "value",
      name: "浓度(ppm)",
      nameTextStyle: { color: "#e0e0e0", fontSize: 12 },
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
      splitLine: false // 隐藏Y轴网格线（横线）
    },
    series: [
      { name: "室外CO₂", type: "line", data: data.map(i => i.outCo2), color: "#67c23a", smooth: true, symbol: "circle", symbolSize: 5 },
      { name: "室内CO₂", type: "line", data: data.map(i => i.inCo2), color: "#f56c6c", smooth: true, symbol: "circle", symbolSize: 5 }
    ]
  };
}

// 2. 相对湿度图表
function getHumidityOption(data) {
  const xData = data.map(i => (i.time || '').substring(0, 5));
  return {
    title: {
      text: "室内外相对湿度对比",
      left: "center",
      textStyle: { color: "#fff", fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255,255,255,0.9)",
      textStyle: { color: "#333" },
      // 自定义提示格式，添加百分号
      formatter: function (params) {
        // params是数组，包含当前点的所有系列数据
        let result = `${params[0].name}<br/>`; // 显示X轴时间
        params.forEach(item => {
          // 为每个数值添加%
          result += `${item.seriesName}: ${item.value}%<br/>`;
        });
        return result;
      }
    },
    legend: {
      data: ["室外", "室内"],
      bottom: "6%",
      left: "center",
      textStyle: { color: "#e0e0e0", fontSize: 12 }
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisTick: { show: false },
      axisLine: { show: false }
    },
    yAxis: {
      type: "value",
      name: "湿度(%)",
      nameTextStyle: { color: "#e0e0e0", fontSize: 12 },
      axisLabel: { color: "#e0e0e0", fontSize: 12, formatter: "{value}%" },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
      splitLine: false
    },
    series: [
      { name: "室外", type: "line", data: data.map(i => (i.outHumidity * 100).toFixed(0)), color: "#4886ff", smooth: true, symbol: "circle", symbolSize: 5 },
      { name: "室内", type: "line", data: data.map(i => (i.inHumidity * 100).toFixed(0)), color: "#ff9f40", smooth: true, symbol: "circle", symbolSize: 5 }
    ]
  };
}

// 3. 干球温度图表
function getTemperatureOption(data) {
  const xData = data.map(i => (i.time || '').substring(0, 5));
  return {
    title: {
      text: "室内外干球温度对比",
      left: "center",
      textStyle: { color: "#fff", fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255,255,255,0.9)",
      textStyle: { color: "#333" }
    },
    legend: {
      data: ["室外", "室内"],
      bottom: "6%",
      left: "center",
      textStyle: { color: "#e0e0e0", fontSize: 12 }
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisTick: { show: false },
      axisLine: { show: false }
    },
    yAxis: {
      type: "value",
      name: "温度(°C)",
      nameTextStyle: { color: "#e0e0e0", fontSize: 12 },
      axisLabel: { color: "#e0e0e0", fontSize: 12, formatter: "{value}°C" },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
      splitLine: false
    },
    series: [
      { name: "室外", type: "line", data: data.map(i => i.outTemperature), color: "#ff9f40", smooth: true, symbol: "circle", symbolSize: 5 },
      { name: "室内", type: "line", data: data.map(i => i.inTemperature), color: "#4886ff", smooth: true, symbol: "circle", symbolSize: 5 }
    ]
  };
}

// 4. 焓值图表（修正原函数名，统一样式）
function getEnthalpyOption(data) {
  const xData = data.map(i => (i.time || '').substring(0, 5));
  return {
    title: {
      text: "室内外焓值对比",
      left: "center",
      textStyle: { color: "#fff", fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(255,255,255,0.9)",
      textStyle: { color: "#333" }
    },
    legend: {
      data: ["室外", "室内"],
      bottom: "6%",
      left: "center",
      textStyle: { color: "#e0e0e0", fontSize: 12 }
    },
    xAxis: {
      type: "category",
      data: xData,
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisTick: { show: false },
      axisLine: { show: false }
    },
    yAxis: {
      type: "value",
      name: "焓值(kJ/kg)",
      nameTextStyle: { color: "#e0e0e0", fontSize: 12 },
      axisLabel: { color: "#e0e0e0", fontSize: 12 },
      axisLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
      splitLine: false
    },
    series: [
      { name: "室外", type: "line", data: data.map(i => i.outEnthalpy), color: "#9966ff", smooth: true, symbol: "circle", symbolSize: 5 },
      { name: "室内", type: "line", data: data.map(i => i.inEnthalpy), color: "#ffcc33", smooth: true, symbol: "circle", symbolSize: 5 }
    ]
  };
}
</script>

<style scoped>
/* 外层容器：深色背景、圆角、内边距 */
.chart-container {
  /* width: 100%;
  background: #40526b; */
  max-width: 443px;
  position: relative;
  padding: 20px 10px;
  box-sizing: border-box;
  border-radius: 8px;
  margin-bottom: 10px;
}

/* 图表容器：固定高度 */
.echarts-box {
  width: 100%;
  height: 300px;
  background: transparent;
}

/* 指示点组：位置优化，避免遮挡图例 */
.dots-group {
  position: absolute;
  bottom: 10px;
  /* 调整底部距离 */
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16px;
  /* 点间距优化 */
  z-index: 10;
  /* 确保在图表上方 */
}

/* 指示点：默认状态 */
.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 指示点：活跃状态（用主题色突出） */
.dot.active {
  background-color: #409eff;
  /* 蓝色主题色，更醒目 */
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
  /* 轻微放大，增强反馈 */
}
</style>