<template>
  <div class="box">
    <div>
      <el-form :inline="true" class="chart-query-form">
        <el-form-item label="项目选择">
          <el-select v-model="activeId" filterable clearable placeholder="请选择项目" style="width: 240px">
            <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Refresh" @click="getList">刷新</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="chart-container">
      <!-- 2个轮播图表容器（冷源+末端） -->
      <div v-for="(item, index) in chartConfigs" :key="index" class="echarts-box" :style="{
        display: activeIndex === index ? 'block' : 'none',
        opacity: activeIndex === index ? 1 : 0,
        transition: 'opacity 0.5s ease',
        background: '#100c2a'
      }" ref="chartRefs"></div>

      <!-- 进度点（手动切换，2个点对应2张图） -->
      <div class="dots-group">
        <span v-for="(dot, index) in chartConfigs.length" :key="index" class="dot"
          :class="{ active: activeIndex === index }" @click="goToChart(index)"
          :title="index === 0 ? '冷源系统' : '末端系统'"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { getRateInfo } from "@/api/echart/index.js"; // 替换为你的负荷率接口
import { queryList } from "@/api/project/index.js";
const activeId = ref(null)
const projectOptions = ref([])

const activeIndex = ref(0); // 当前激活的图表索引（0=冷源，1=末端）
const chartConfigs = ref([]); // 存储2张图表配置
const chartRefs = ref([]); // 存储图表DOM引用
let chartInstances = []; // 存储图表实例，用于销毁

async function getProjectList() {
  const res = await queryList()
  if (res && res.code == 200) {
    projectOptions.value = res.data?.records
    activeId.value = res.data?.records[0].id
  }
}

async function getList() {
  // 1. 获取负荷率数据
  const res = await getRateInfo(activeId.value);
  if (res?.code !== 200) return console.error('负荷率数据请求失败');
  const loadData = res.data;

  // 2. 初始化2张图表配置（仅冷源+末端）
  chartConfigs.value = [
    getColdSourceOption(loadData), // 1. 冷源系统（冷水机组+冷却水泵+冷却塔+冷冻水泵）
    getTerminalOption(loadData)    // 2. 末端系统（空调机组+新风机组+排风机组）
  ];

  // 3. 渲染初始图表（默认显示第1张：冷源）
  await renderChart();
}
onMounted(async () => {
  await getProjectList()
  await getList()
});

// 渲染当前激活的图表
async function renderChart() {
  await nextTick();
  const currentRef = chartRefs.value[activeIndex.value];
  if (!currentRef) return;

  // 销毁所有旧实例（避免图表重叠、内存泄漏）
  chartInstances.forEach(instance => instance && instance.dispose());
  chartInstances = [];

  // 初始化当前图表实例（深色主题）
  const myChart = echarts.init(currentRef, 'dark');
  myChart.setOption(chartConfigs.value[activeIndex.value]);
  chartInstances.push(myChart);

  // 监听窗口resize，图表自适应
  window.addEventListener('resize', () => myChart.resize());
}

// 点击进度点切换图表
function goToChart(index) {
  activeIndex.value = index; // 切换索引（0→1或1→0）
  renderChart(); // 重新渲染对应图表
}

// 组件销毁时清理资源
onUnmounted(() => {
  // 销毁图表实例
  chartInstances.forEach(instance => instance && instance.dispose());
  // 移除resize监听
  window.removeEventListener('resize', () => { });
});

// ------------------- 2张图表的配置逻辑（基于负荷率数据） -------------------
/**
 * 1. 冷源系统负荷率图表
 * 包含：冷水机组、冷却水泵、冷却塔、冷冻水泵
 */
function getColdSourceOption(loadData) {
  // 提取x轴时间（格式：00:00:00）
  const xData = loadData.map(item => item.time.split('.')[0]);

  return {
    title: {
      text: '冷源系统负荷率监测',
      left: 'center',
      top: '5%',
      textStyle: { color: '#fff', fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross', lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      formatter: '{b}<br/>{a}: {c}%' // 提示框显示：时间+设备名+负荷率（百分比）
    },
    legend: {
      data: ['冷水机组', '冷却水泵', '冷却塔', '冷冻水泵'],
      bottom: '5%',
      left: 'center',
      textStyle: { color: '#ccc', fontSize: 12 },
      itemWidth: 12, // 图例图标宽度
      itemHeight: 6  // 图例图标高度（适配线条风格）
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%', // 预留底部空间放图例
      top: '12%',    // 预留顶部空间放标题
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: {
        color: '#ccc',
        fontSize: 11,
        rotate: 30 // 时间标签旋转30°，避免重叠
      },
      axisLine: { lineStyle: { color: '#444' } }, // x轴线颜色（浅灰）
      splitLine: { show: false } // 隐藏x轴网格线
    },
    yAxis: {
      type: 'value',
      name: '负荷率(%)',
      nameTextStyle: { color: '#ccc', fontSize: 12 },
      axisLabel: {
        color: '#ccc',
        fontSize: 11,
        formatter: '{value}%' // y轴数值转百分比（0.9→90%）
      },
      axisLine: { lineStyle: { color: '#444' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }, // 网格线半透明
      max: 1.1 // 最大刻度110%，避免数据顶满
    },
    series: [
      {
        name: '冷水机组',
        type: 'line',
        data: loadData.map(item => item.chiller),
        lineStyle: { color: '#4886ff', width: 2.5 }, // 蓝色线条（突出核心设备）
        smooth: true, // 平滑折线
        symbol: 'none' // 隐藏折点（避免杂乱）
      },
      {
        name: '冷却水泵',
        type: 'line',
        data: loadData.map(item => item.coolingWaterPump),
        lineStyle: { color: '#67c23a', width: 2 }, // 绿色线条
        smooth: true,
        symbol: 'none'
      },
      {
        name: '冷却塔',
        type: 'line',
        data: loadData.map(item => item.coolingTower),
        lineStyle: { color: '#fadb14', width: 2 }, // 黄色线条
        smooth: true,
        symbol: 'none'
      },
      {
        name: '冷冻水泵',
        type: 'line',
        data: loadData.map(item => item.chilledWaterPump),
        lineStyle: { color: '#f56c6c', width: 2 }, // 红色线条
        smooth: true,
        symbol: 'none'
      }
    ]
  };
}

/**
 * 2. 末端系统负荷率图表
 * 包含：空调机组、新风机组、排风机组
 */
function getTerminalOption(loadData) {
  const xData = loadData.map(item => item.time.split('.')[0]);

  return {
    title: {
      text: '末端系统负荷率监测',
      left: 'center',
      top: '5%',
      textStyle: { color: '#fff', fontSize: 16, fontWeight: 500 }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross', lineStyle: { color: 'rgba(255,255,255,0.2)' } },
      formatter: '{b}<br/>{a}: {c}%'
    },
    legend: {
      data: ['空调机组', '新风机组', '排风机组'],
      bottom: '5%',
      left: 'center',
      textStyle: { color: '#ccc', fontSize: 12 },
      itemWidth: 12,
      itemHeight: 6
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '12%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: {
        color: '#ccc',
        fontSize: 11,
        rotate: 30
      },
      axisLine: { lineStyle: { color: '#444' } },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      name: '负荷率(%)',
      nameTextStyle: { color: '#ccc', fontSize: 12 },
      axisLabel: {
        color: '#ccc',
        fontSize: 11,
        formatter: '{value}%'
      },
      axisLine: { lineStyle: { color: '#444' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      max: 1.2 // 适配新风机组100%负荷（留20%冗余）
    },
    series: [
      {
        name: '空调机组',
        type: 'line',
        data: loadData.map(item => item.airConditioningUnit),
        lineStyle: { color: '#ff69b4', width: 2.5 }, // 粉色线条（突出末端核心）
        smooth: true,
        symbol: 'none',
        areaStyle: { // 增加面积填充，突出趋势
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255,105,180,0.2)' },
            { offset: 1, color: 'rgba(255,105,180,0)' }
          ])
        }
      },
      {
        name: '新风机组',
        type: 'line',
        data: loadData.map(item => item.freshAirUnit),
        lineStyle: { color: '#ffd700', width: 2 }, // 金色线条
        smooth: true,
        symbol: 'none'
      },
      {
        name: '排风机组',
        type: 'line',
        data: loadData.map(item => item.exhaustUnit),
        lineStyle: { color: '#90ee90', width: 2 }, // 浅绿色线条
        smooth: true,
        symbol: 'none'
      }
    ]
  };
}
</script>

<style scoped>
.box {
  padding: 12px;
}

.chart-container {
  width: 88%;
  margin: 10px auto;
  position: relative;
  background: #100c2a;
  border-radius: 8px;
  padding: 20px;
  box-sizing: border-box;
}

.echarts-box {
  width: 100%;
  height: 400px;
  border-radius: 4px;
}

/* 进度点样式（2个点，适配2张图） */
.dots-group {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
}

.dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #444;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

/* 激活状态的进度点（高亮+阴影） */
.dot.active {
  background-color: #4886ff;
  border-color: rgba(72, 134, 255, 0.6);
  box-shadow: 0 0 10px rgba(72, 134, 255, 0.5);
}
</style>