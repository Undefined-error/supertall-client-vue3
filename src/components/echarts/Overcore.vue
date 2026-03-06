<template>
  <div class="box">
    <div class="chart-container">
      <!-- 2个轮播图表容器（冷源+末端）- 继承深色背景 -->
      <div v-for="(item, index) in chartConfigs" :key="index" class="echarts-box" :style="{
        display: activeIndex === index ? 'block' : 'none',
        opacity: activeIndex === index ? 1 : 0,
        transition: 'opacity 0.5s ease'
      }" :ref="el => chartRefs[index] = el"></div>

      <!-- 进度点（手动切换图表） -->
      <div class="dots-group">
        <span v-for="(dot, index) in chartConfigs.length" :key="index" class="dot"
          :class="{ active: activeIndex === index }" @click="goToChart(index)"
          :title="index === 0 ? '冷源系统' : '末端系统'"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import { getRateInfo } from "@/api/echart/index.js"; // 负荷率接口

// 从父组件接收消息对象：{ projectId: '...', type: 'channel' }
const props = defineProps({
  msg: {
    type: Object,
    default: () => ({})
  }
});

// 图表核心状态
const activeIndex = ref(0); // 0=冷源，1=末端（切换索引）
const chartConfigs = ref([]); // 2张图表配置
const chartRefs = ref([]); // 图表DOM引用
let chartInstances = []; // 图表实例（用于销毁）
const resizeHandlers = ref([]); // resize事件处理（避免内存泄漏）

// 防抖计时器，避免短时间内重复请求
let fetchTimer = null;

// --------- 图表配置生成函数（统一样式：无横线、深色适配） ---------
// 1. 冷源系统图表配置
function getColdSourceOption(loadData) {
  const xData = loadData.map(i => (i.time || '').substring(0, 5)); 
  return {
    title: {
      text: '冷源系统负荷率监测',
      left: 'center',
      textStyle: { color: '#fff', fontSize: 16, fontWeight: 500 } // 标题样式统一
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.9)', // 白色背景+深色文字，提升可读性
      textStyle: { color: '#333' }
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: { color: '#e0e0e0', fontSize: 12 }, // 浅灰文字，避免刺眼
      axisTick: { show: false },
      axisLine: { show: false } // 隐藏X轴横线
    },
    yAxis: {
      type: 'value',
      name: '负荷率(%)', // 补充单位，提升清晰度
      nameTextStyle: { color: '#e0e0e0', fontSize: 12 },
      axisLabel: { color: '#e0e0e0', fontSize: 12, formatter: '{value}%' },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } }, // 浅灰Y轴线
      splitLine: false // 隐藏Y轴网格线（横线）
    },
    series: [
      { name: '冷水机组', type: 'line', data: loadData.map(item => item.chiller || 0), color: '#409eff', smooth: true, symbol: 'circle', symbolSize: 5 },
      { name: '冷却水泵', type: 'line', data: loadData.map(item => item.coolingWaterPump || 0), color: '#67c23a', smooth: true, symbol: 'circle', symbolSize: 5 },
      { name: '冷却塔', type: 'line', data: loadData.map(item => item.coolingTower || 0), color: '#f56c6c', smooth: true, symbol: 'circle', symbolSize: 5 },
      { name: '冷冻水泵', type: 'line', data: loadData.map(item => item.chilledWaterPump || 0), color: '#ff9f40', smooth: true, symbol: 'circle', symbolSize: 5 }
    ],
    legend: {
      show: true,
      data: ['冷水机组', '冷却水泵', '冷却塔', '冷冻水泵'], // 显式声明图例，避免异常
      textStyle: { color: '#e0e0e0', fontSize: 12 },
      bottom: '6%', // 预留指示点空间，避免重叠
      left: 'center'
    }
  };
}

// 2. 末端系统图表配置
function getTerminalOption(loadData) {
  const xData = loadData.map(i => (i.time || '').substring(0, 5)); 
  return {
    title: {
      text: '末端系统负荷率监测',
      left: 'center',
      textStyle: { color: '#fff', fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.9)',
      textStyle: { color: '#333' }
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: { color: '#e0e0e0', fontSize: 12 },
      axisTick: { show: false },
      axisLine: { show: false } // 隐藏X轴横线
    },
    yAxis: {
      type: 'value',
      name: '负荷率(%)',
      nameTextStyle: { color: '#e0e0e0', fontSize: 12 },
      axisLabel: { color: '#e0e0e0', fontSize: 12, formatter: '{value}%' },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      splitLine: false // 隐藏Y轴网格线（横线）
    },
    series: [
      { name: '空调机组', type: 'line', data: loadData.map(item => item.airConditioningUnit || 0), color: '#409eff', smooth: true, symbol: 'circle', symbolSize: 5 },
      { name: '新风机组', type: 'line', data: loadData.map(item => item.freshAirUnit || 0), color: '#67c23a', smooth: true, symbol: 'circle', symbolSize: 5 },
      { name: '排风机组', type: 'line', data: loadData.map(item => item.exhaustUnit || 0), color: '#f56c6c', smooth: true, symbol: 'circle', symbolSize: 5 }
    ],
    legend: {
      show: true,
      data: ['空调机组', '新风机组', '排风机组'], // 显式声明图例
      textStyle: { color: '#e0e0e0', fontSize: 12 },
      bottom: '6%',
      left: 'center'
    }
  };
}

// --------- 渲染当前激活的图表 ---------
async function renderChart() {
  await nextTick();
  const currentRef = chartRefs.value[activeIndex.value];
  if (!currentRef) return;

  // 清理旧实例和事件监听（避免内存泄漏）
  chartInstances.forEach(instance => instance?.dispose());
  resizeHandlers.value.forEach(handler => window.removeEventListener('resize', handler));
  chartInstances = [];
  resizeHandlers.value = [];

  // 初始化图表：背景透明（继承外层深色）
  const myChart = echarts.init(currentRef, null, {
    renderer: 'canvas',
    backgroundColor: 'transparent'
  });

  if (chartConfigs.value[activeIndex.value]) {
    myChart.setOption(chartConfigs.value[activeIndex.value]);
  }

  chartInstances.push(myChart);

  // 窗口resize适配（加延迟避免频繁触发）
  const resizeHandler = () => { setTimeout(() => myChart?.resize(), 100); };
  window.addEventListener('resize', resizeHandler);
  resizeHandlers.value.push(resizeHandler);
}

// 点击进度点切换图表
function goToChart(index) {
  activeIndex.value = index;
  renderChart();
}

// --------- 根据 projectId 获取负荷率接口数据 ---------
async function getListByProjectId(projectId) {
  if (!projectId) {
    console.warn('[chart] projectId 未提供，跳过请求。');
    return;
  }

  try {
    const res = await getRateInfo(projectId);
    if (res?.code !== 200 || !res.data) {
      console.warn('[chart] 接口返回异常或无数据：', res);
      chartConfigs.value = [];
      await renderChart();
      return;
    }

    // 生成2张图表的配置
    chartConfigs.value = [
      getColdSourceOption(res.data),
      getTerminalOption(res.data)
    ];

    await renderChart();
  } catch (error) {
    console.error('[chart] 请求负荷率接口失败：', error);
    chartConfigs.value = [];
    await renderChart();
  }
}

// --------- 监听 projectId 变化（防抖处理） ---------
watch(
  () => props.msg?.projectId,
  (newId, oldId) => {
    if (!newId || newId === oldId) return;
    if (fetchTimer) clearTimeout(fetchTimer);
    fetchTimer = setTimeout(() => {
      getListByProjectId(newId);
      fetchTimer = null;
    }, 160);
  },
  { immediate: true }
);

// 组件卸载清理（彻底释放资源）
onUnmounted(() => {
  chartInstances.forEach(instance => instance?.dispose());
  resizeHandlers.value.forEach(handler => window.removeEventListener('resize', handler));
  if (fetchTimer) clearTimeout(fetchTimer);
});
</script>

<style scoped>
/* 外层容器：深色背景，统一视觉 */
.box {
  padding: 12px;
  /* background: #40526b; */
  max-width: 443px;
  /* 与其他图表组件一致的深色背景 */
  border-radius: 8px;
  /* 圆角优化，避免尖锐边缘 */
}

/* 图表容器：固定尺寸，内边距适配 */
.chart-container {
  width: 100%;
  position: relative;
  /* background-color: #40526b; */
  /* 继承外层深色，避免透明断层 */
  padding: 20px 15px;
  box-sizing: border-box;
}

/* 图表DOM容器：固定高度，背景透明 */
.echarts-box {
  width: 100%;
  /* height: 400px; */
  min-height: 300px;
  background: transparent;
  border-radius: 4px;
}

/* 指示点组：位置优化，避免遮挡图例 */
.dots-group {
  position: absolute;
  bottom: 10px;
  /* 调整底部距离，与图例错开 */
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16px;
  /* 点间距优化，更紧凑 */
  z-index: 10;
  /* 确保在图表上方显示 */
}

/* 指示点：默认状态（浅灰半透） */
.dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 指示点：活跃状态（蓝色突出，带放大效果） */
.dot.active {
  background-color: #409eff;
  /* 主题蓝色，与其他组件一致 */
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
  /* 轻微放大，增强交互反馈 */
}

/* 响应式适配：小屏幕优化 */
@media (max-width: 480px) {
  .chart-container {
    padding: 15px 5px;
  }

  .echarts-box {
    height: 350px;
    /* 小屏幕降低图表高度，避免溢出 */
  }

  .dots-group {
    gap: 12px;
    /* 小屏幕缩小点间距 */
  }

  .dot {
    width: 12px;
    height: 12px;
    /* 小屏幕缩小指示点 */
  }
}
</style>