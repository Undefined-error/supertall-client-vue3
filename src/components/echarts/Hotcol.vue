<template>
  <div class="box">
    <div class="chart-container">
      <div class="echarts-box" ref="monthChart"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import { getMonthInfo } from "@/api/echart/index.js"; // 实际接口路径

const props = defineProps({
  msg: {
    type: Object,
    default: () => ({})
  }
});

const monthChart = ref(null);
let chartInstance = null;

// 请求月度数据并渲染图表
async function getList(projectId) {
  if (!projectId) return console.warn("projectId 未提供，跳过请求");
  try {
    const res = await getMonthInfo(projectId);
    if (res?.code !== 200 || !res.data) return console.error('数据请求失败或无数据');
    renderMonthChart(res.data); // 调用渲染函数
  } catch (err) {
    console.error('数据请求异常：', err);
  }
}

// 渲染月度制冷量与耗电量趋势图
function renderMonthChart(loadData) {
  // 从实际数据中提取所需字段（与提供的数据结构匹配）
  const xData = loadData.map(item => item.month); // 月份：["1月", "2月", ..., "12月"]
  const coolingData = loadData.map(item => Number(item.totalCooling)); // 制冷量（转换为数值）
  const powerData = loadData.map(item => Number(item.totalPower)); // 耗电量（转换为数值）

  nextTick(() => {
    if (chartInstance) chartInstance.dispose();

    chartInstance = echarts.init(monthChart.value, null, {
      renderer: 'canvas',
      backgroundColor: '#2c3e50' // 深色背景
    });

    chartInstance.setOption({
      title: {
        text: '月度制冷量与耗电量趋势',
        left: 'center',
        textStyle: { color: '#fff', fontSize: 16, fontWeight: 500 }
      },
      tooltip: {
        trigger: 'axis',
        formatter: function(params) {
          // 自定义tooltip格式，显示月份、制冷量和耗电量
          let result = `${params[0].name}<br/>`;
          params.forEach(item => {
            result += `${item.seriesName}: ${item.value} 万kWh<br/>`;
          });
          return result;
        },
        backgroundColor: 'rgba(255,255,255,0.9)',
        textStyle: { color: '#333' }
      },
      xAxis: {
        type: 'category',
        data: xData,
        axisLabel: { color: '#e0e0e0', fontSize: 12 },
        axisTick: { show: false },
        axisLine: { show: false } // 隐藏X轴横线（按之前要求）
      },
      yAxis: {
        type: 'value',
        name: '数值(万kWh)',
        nameTextStyle: { color: '#e0e0e0', fontSize: 12 },
        axisLabel: {
          color: '#e0e0e0',
          fontSize: 12
        },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
        splitLine: false // 隐藏Y轴网格线（按之前要求）
      },
      series: [
        {
          name: '制冷量',
          type: 'line',
          data: coolingData,
          lineStyle: { color: '#409eff', width: 2 }, // 蓝色折线
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#409eff', borderColor: '#fff', borderWidth: 1 }
        },
        {
          name: '耗电量',
          type: 'line',
          data: powerData,
          lineStyle: { color: '#f56c6c', width: 2 }, // 红色折线
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: { color: '#f56c6c', borderColor: '#fff', borderWidth: 1 }
        }
      ]
    });

    // 窗口resize适配
    const resizeHandler = () => chartInstance && chartInstance.resize();
    window.addEventListener('resize', resizeHandler);
    onUnmounted(() => {
      window.removeEventListener('resize', resizeHandler);
    });
  });
}

// 组件挂载时请求数据
onMounted(() => {
  const projectId = props.msg?.projectId;
  getList(projectId);
});

// 监听projectId变化，重新请求数据
watch(
  () => props.msg?.projectId,
  (newId, oldId) => {
    if (newId && newId !== oldId) getList(newId);
  }
);

// 组件卸载时销毁图表
onUnmounted(() => {
  if (chartInstance) chartInstance.dispose();
});
</script>

<style scoped>
.box {
  padding: 12px;
  /* background: #40526b; */
  max-width: 443px;
  border-radius: 8px;
  box-sizing: border-box;
  margin-bottom: 10px;
}

.chart-container {
  width: 100%;
  position: relative;
  border-radius: 8px;
  padding: 20px;
  box-sizing: border-box;
  /* background: #40526b; */
}

.echarts-box {
  width: 100%;
  height: 300px;
  border-radius: 4px;
  background: transparent;
}
</style>
    