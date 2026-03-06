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
      <!-- 单张图表容器 -->
      <div class="echarts-box" ref="monthChart"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { getMonthInfo } from "@/api/echart/index.js"; // 替换为实际接口路径
import { queryList } from "@/api/project/index.js";
const activeId = ref(null)
const projectOptions = ref([])

const monthChart = ref(null);
let chartInstance = null;

async function getProjectList() {
  const res = await queryList()
  if (res && res.code == 200) {
    projectOptions.value = res.data?.records
    activeId.value = res.data?.records[0].id
  }
}

async function getList() {
  // 1. 请求月度数据
  const res = await getMonthInfo(activeId.value);
  if (res?.code !== 200) return console.error('数据请求失败');
  const data = res.data;

  // 2. 渲染图表
  renderMonthChart(data);
}
onMounted(async () => {
  await getProjectList()
  await getList()
});

// 渲染月度数据图表（制冷量 vs 耗电量）
function renderMonthChart(loadData) {
  // 提取 x 轴（月份）、y 轴数据（制冷量、耗电量）
  const xData = loadData.map(item => item.month);
  const coolingData = loadData.map(item => +item.totalCooling); // 转数值
  const powerData = loadData.map(item => +item.totalPower);    // 转数值

  nextTick(() => {
    // 销毁旧实例
    if (chartInstance) {
      chartInstance.dispose();
    }

    // 初始化 ECharts（深色主题）
    chartInstance = echarts.init(monthChart.value, 'dark');
    chartInstance.setOption({
      title: {
        text: '月度制冷量 vs 耗电量趋势',
        left: 'center',
        top: '5%',
        textStyle: { color: '#fff', fontSize: 16 }
      },
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a}: {c} 万kWh' // 提示：月份+指标+数值
      },
      legend: {
        data: ['制冷量(万kWh)', '耗电量(万kWh)'],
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
        name: '数值(万kWh)',
        axisLabel: { color: '#ccc' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
      },
      series: [
        {
          name: '制冷量(万kWh)',
          type: 'line',
          data: coolingData,
          lineStyle: { color: '#67c23a', width: 2 }, // 绿色线条
          smooth: true,
          symbol: 'circle', // 显示折点
          symbolSize: 6
        },
        {
          name: '耗电量(万kWh)',
          type: 'line',
          data: powerData,
          lineStyle: { color: '#f56c6c', width: 2 }, // 红色线条
          smooth: true,
          symbol: 'circle',
          symbolSize: 6
        }
      ]
    });

    // 响应式 resize
    window.addEventListener('resize', () => chartInstance.resize());
  });
}

// 组件销毁时清理
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
  }
  window.removeEventListener('resize', () => { });
});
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
</style>