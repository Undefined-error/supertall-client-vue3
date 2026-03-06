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
      <!-- 图表容器 -->
      <div v-for="(item, index) in chartConfigs" :key="index" class="echarts-box" :style="{
        display: activeIndex === index ? 'block' : 'none',
        opacity: activeIndex === index ? 1 : 0,
        transition: 'opacity 0.5s ease',
        background: '#100c2a'
      }" ref="chartRefs"></div>

      <!-- 进度点（分页指示器） -->
      <div class="dots-group">
        <span v-for="(dot, index) in chartConfigs.length" :key="index" class="dot"
          :class="{ active: activeIndex === index }" @click="goToChart(index)"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { getWebInfo } from "@/api/echart/index.js";
import { queryList } from "@/api/project/index.js";
const activeId = ref(null)
const projectOptions = ref([])

const activeIndex = ref(0);
const chartConfigs = ref([]);
const chartRefs = ref([]);

async function getProjectList() {
  const res = await queryList()
  if (res && res.code == 200) {
    projectOptions.value = res.data?.records
    activeId.value = res.data?.records[0].id
  }
}

async function getList() {
  const res = await getWebInfo(activeId.value);
  if (res?.code !== 200) return console.error('接口请求失败');

  chartConfigs.value = [
    getHumidityOption(res.data),   // 1. 湿度对比
    getTemperatureOption(res.data),// 2. 干球温度
    getCo2Option(res.data),       // 3. CO₂浓度
    getCustomOption(res.data)     // 4. 自定义
  ];
  await renderChart();
}
onMounted(async () => {
  await getProjectList()
  await getList()
});

async function renderChart() {
  await nextTick();
  const currentRef = chartRefs.value[activeIndex.value];
  if (!currentRef) return;

  // 销毁旧实例
  const existChart = echarts.getInstanceByDom(currentRef);
  existChart && existChart.dispose();

  // 初始化新实例（配置深色主题）
  const myChart = echarts.init(currentRef, 'dark');
  myChart.setOption(chartConfigs.value[activeIndex.value]);

  window.addEventListener('resize', () => myChart.resize());
}

// 点击进度点切换图表
function goToChart(index) {
  activeIndex.value = index;
  renderChart();
}

onUnmounted(() => {
  // 移除定时器相关代码
});

// ------------------- 图表配置 -------------------
function getCo2Option(apiData) {
  const xData = apiData.map(item => item.time.split('.')[0]);
  const outdoorCo2 = apiData.map(item => item.outCo2);
  const indoorCo2 = apiData.map(item => Number(item.inCo2));

  const outdoorAvg = outdoorCo2.reduce((a, b) => a + b, 0) / outdoorCo2.length;
  const indoorMax = Math.max(...indoorCo2);

  return {
    title: {
      text: '室内外 CO₂ 浓度对比',
      left: 'center',
      top: '5%',
      textStyle: { fontSize: 16, color: '#fff' }
    },
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['室外CO₂浓度(ppm)', '室内CO₂浓度(ppm)'],
      bottom: '5%',
      left: 'center',
      textStyle: { color: '#ccc' }
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLabel: { color: '#ccc' }
    },
    yAxis: {
      type: 'value',
      name: '浓度(ppm)',
      axisLabel: { color: '#ccc' }
    },
    series: [
      {
        name: '室外CO₂浓度(ppm)',
        type: 'line',
        data: outdoorCo2,
        lineStyle: { color: '#67c23a' },
        markLine: {
          data: [{
            name: '室外均值',
            yAxis: outdoorAvg,
            lineStyle: { color: '#ff0000', type: 'dashed' },
            label: { position: 'end', color: '#ff0000' }
          }]
        }
      },
      {
        name: '室内CO₂浓度(ppm)',
        type: 'line',
        data: indoorCo2,
        lineStyle: { color: '#f56c6c' },
        markLine: {
          data: [{
            name: '室内峰值',
            yAxis: indoorMax,
            lineStyle: { color: '#00ff00', type: 'dashed' },
            label: { position: 'end', color: '#00ff00' }
          }]
        }
      }
    ]
  };
}

function getHumidityOption(apiData) {
  const xData = apiData.map(item => item.time.split('.')[0]);
  const outdoorData = apiData.map(item => +(Number(item.outHumidity) * 100).toFixed(0));
  const indoorData = apiData.map(item => +(Number(item.inHumidity) * 100).toFixed(0));

  return {
    title: { text: '室内外相对湿度对比', left: 'center', top: '5%', textStyle: { color: '#fff' } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['室外相对湿度(%)', '室内相对湿度(%)'], bottom: '5%', left: 'center', textStyle: { color: '#ccc' } },
    xAxis: { type: 'category', data: xData, axisLabel: { color: '#ccc' } },
    yAxis: { type: 'value', name: '湿度(%)', axisLabel: { color: '#ccc' } },
    series: [
      { name: '室外相对湿度(%)', type: 'line', data: outdoorData, lineStyle: { color: '#4886ff' } },
      { name: '室内相对湿度(%)', type: 'line', data: indoorData, lineStyle: { color: '#ff9f40' } }
    ]
  };
}


function getTemperatureOption(apiData) {
  const xData = apiData.map(item => item.time.split('.')[0]);
  const outdoorTemp = apiData.map(item => item.outTemperature);
  const indoorTemp = apiData.map(item => Number(item.inTemperature));

  return {
    title: { text: '室内外干球温度对比', left: 'center', top: '5%', textStyle: { color: '#fff' } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['室外干球温度(℃)', '室内干球温度(℃)'], bottom: '5%', left: 'center', textStyle: { color: '#ccc' } },
    xAxis: { type: 'category', data: xData, axisLabel: { color: '#ccc' } },
    yAxis: { type: 'value', name: '温度(℃)', axisLabel: { color: '#ccc' } },
    series: [
      { name: '室外干球温度(℃)', type: 'line', data: outdoorTemp, lineStyle: { color: '#ff9f40' } },
      { name: '室内干球温度(℃)', type: 'line', data: indoorTemp, lineStyle: { color: '#4886ff' } }
    ]
  };
}

function getCustomOption(apiData) {
  const xData = apiData.map(item => item.time.split('.')[0]);
  const outdoorEnthalpy = apiData.map(item => item.outEnthalpy);
  const indoorEnthalpy = apiData.map(item => Number(item.inEnthalpy));

  return {
    title: { text: '室内外焓值对比', left: 'center', top: '5%', textStyle: { color: '#fff' } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['室外焓值', '室内焓值'], bottom: '5%', left: 'center', textStyle: { color: '#ccc' } },
    xAxis: { type: 'category', data: xData, axisLabel: { color: '#ccc' } },
    yAxis: { type: 'value', name: '焓值', axisLabel: { color: '#ccc' } },
    series: [
      { name: '室外焓值', type: 'line', data: outdoorEnthalpy, lineStyle: { color: '#9966ff' } },
      { name: '室内焓值', type: 'line', data: indoorEnthalpy, lineStyle: { color: '#ffcc33' } }
    ]
  };
}
</script>

<style scoped>
.box {
  padding: 12px;
}

/* 容器整体深色背景 */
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
  margin-bottom: 20px;
  border-radius: 4px;
}

/* 进度点样式（适配深色主题） */
.dots-group {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #444;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.dot.active {
  background-color: #4886ff;
}
</style>
