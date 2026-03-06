<template>
  <div class="container">
    <CustomScrollBar   ref="scrollRef">
      <div
          v-for="(item, i) in chartData"
          :key="item.id"
          :ref="el => chartRefs[i] = el"
          class="chart-item"
          :style="{ display: shouldShowChart(item.id) ? 'block' : 'none' }"
      ></div>
    </CustomScrollBar>

  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount, nextTick} from 'vue';
import * as echarts from 'echarts';
import {getInfoToWeb} from "@/api/system/spaceborne.js";
import CustomScrollBar from '@/components/CustomScrollBar'

import { useRoute } from 'vue-router'
const route = useRoute()

const scrollRef = ref(null)
// 响应式数据
const chartData = ref([]);
const chartRefs = ref([]);
const activeChartId = ref(null); // 当前活动的图表ID（整型）
let chartInstances = [];

// 颜色配置
const lineColors = ["#bc8e1f", "#1496b6", "#bc1e20", "#1ba520"];
const areaColors = ["#957226", "#16698e", "#951b25", "#158425"];

// 初始化单个图表
const initChart = (dom, item, color, lineColor) => {
  const option = {
    color: [lineColor],
    title:[{
      text: item.name,
      left: "center",
      textStyle: {
        color: '#fff',
        fontSize: 18
      }
    },
      {
        text: `（ 速率：${item.vel} ）`,
        left: "center",
        top: "9%",
        textStyle: {
          color: '#ffd700',
          fontSize: 14
        }
      }

    ],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: color
        }
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '18%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: item?.createTimeList,
      axisLine: {
        lineStyle: {
          color: '#fff',
          width: 1
        }
      },
      axisLabel: {
        color: '#fff'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#fff',
          width: 3
        }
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
    series: [{
      name: '星载数据',
      type: 'line',
      smooth: true,
      lineStyle: {
        width: 3
      },
      showSymbol: false,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0.5, 0, -1, [
          { offset: 0, color: color, opacity: 0.5 },
          { offset: 1, color: 'rgba(0,0,0,0)', opacity: 0.1 }
        ])
      },
      data: Object.values(item.value)
    }]
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
};

// 检查是否应该显示图表
const shouldShowChart = (id) => {
  return activeChartId.value === null || activeChartId.value === id;
};

// 设置Vuplex监听器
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

      if (json.type === 'InSAR') {
        const chartId = json.id ? parseInt(json.id) : null;
        if (chartId !== null && !isNaN(chartId)) {
          activeChartId.value = chartId;
        } else {
          activeChartId.value = null;
        }
        renderCharts();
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

// 渲染所有图表
const renderCharts = async () => {
  try {
    const res = await getInfoToWeb();
    if (res?.code === 200) {
      chartData.value = res.data;

      await nextTick();

      chartInstances = chartData.value.map((item, i) => {
        if (!chartRefs.value[i]) return null;
        return initChart(chartRefs.value[i], item, areaColors[i], lineColors[i]);
      });

      await nextTick(() => {
        window.addEventListener('resize', () => {
          chartInstances.forEach(instance => instance && instance.resize());
        });
      });
    }
  } catch (error) {
    console.error('数据加载失败:', error);
  }finally {
    scrollRef.value?.refreshScroll()
  }
};

onMounted(() => {
  setupVuplexListener();
  renderCharts();
});

onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
  chartInstances.forEach(instance => instance && instance.dispose());
  window.removeEventListener('resize', () => {
  });
});
</script>

<style scoped>
.container {
  width: 443px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  height: auto;
}

.chart-item {
  width: 100%;
  height: 260px;
  border-radius: 8px;
  padding: 10px;
}
</style>