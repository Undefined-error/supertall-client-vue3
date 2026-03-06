<template>
  <div class="container">
    <div class="carousel-wrapper" v-loading="loading">
      <el-carousel
          height="820px"
          direction="vertical"
          :autoplay="true"
          :interval="5000"
          trigger="click"
          v-if="devicesData.length > 0"
      >
        <el-carousel-item
            v-for="(item, index) in devicesData"
            :key="index"
            class="carousel-item"
        >
          <div
              :ref="el => setChartRef(el, index, 'chart1')"
              class="chart-item1"
          ></div>
          <div
              :ref="el => setChartRef(el, index, 'chart2')"
              class="chart-item2"
          ></div>
        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { ElLoading } from 'element-plus';
import * as echarts from 'echarts';
import { getServiceabilityEcharts } from "@/api/project_management/serviceability/index.js";

const props = defineProps({
  id: {
    type: String,
    default: ''
  },
});

const chartRefs = ref({}); // 使用对象存储图表引用
const chartInstances = ref([]);
const devicesData = ref([]);
const loading = ref(false);

// 设置图表引用
const setChartRef = (el, index, type) => {
  if (!el) return;
  if (!chartRefs.value[index]) {
    chartRefs.value[index] = {};
  }
  chartRefs.value[index][type] = el;
};

// 初始化第一个图表（位移图表）
const initChart1 = (dom, projectData, index) => {
  const option = {
    title: {
      text: projectData.typeName,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 15,
      }
    },
    legend: {
      data: ['x-dir修正前', 'x-dir修正后'],
      textStyle: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
      icon: 'circle',
      itemWidth: 15,
      itemHeight: 15,
      top: '5%',
      left: '0%'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        label: {
          backgroundColor: '#fff'
        }
      }
    },
    toolbox: {
      show: true,
      feature: {
        dataZoom: {
          yAxisIndex: 'none',
        },
        restore: {},
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      },
      right: 30,
      top: 15,
    },
    dataZoom: [
      {
        type: 'slider',
        orient: 'vertical',
        show: true,
        left: '3%',
        width: 15,
        zoomOnMouseWheel: false,
        moveOnMouseMove: true,
        moveOnMouseWheel: true,
        textStyle: {
          color: '#fff',
          fontSize: 10
        },
        handleStyle: {
          color: '#409EFF',
          borderColor: '#fff'
        }
      },
      {
        type: 'inside',
        orient: 'vertical',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        zoomLock: false
      }
    ],
    yAxis: [
      {
        type: 'category',
        data: projectData?.floor || [],
        axisLabel: {
          color: '#FFFFFF',
          align: 'right',
        },
        axisTick: {
          alignWithLabel: true
        }
      },
    ],
    xAxis: {
      type: 'value',
      name: projectData.type === 2 ? '亿' : '',
      axisLabel: {
        color: '#FFFFFF',
        rotate: 325,
        formatter: function(value) {
          return projectData.type === 2 ? `${value}亿` : value;
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    },
    series: [
      {
        name: 'x-dir修正前',
        data: projectData?.agoXdir || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#67C23A'
        },
      },
      {
        name: 'x-dir修正后',
        data: projectData?.afterXdir || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#409EFF'
        }
      },
    ],
    grid: {
      top: '15%',
      left: '12%',
      right: '17%',
      bottom: '10%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  // 图表1的同步处理函数
  const syncHandler = (params) => {
    if (!params.batch || params.batch.type !== 'dataZoom') return;
    if (params._fromChart2) return; // 防止循环

    const chart2 = chartInstances.value[index]?.chart2;
    if (chart2 && !chart2._isSyncing) {
      chart2._isSyncing = true;
      chart2.dispatchAction({
        type: 'dataZoom',
        start: params.start,
        end: params.end,
        startValue: params.startValue,
        endValue: params.endValue,
        _fromChart1: true
      });
      setTimeout(() => { chart2._isSyncing = false; }, 100);
    }
  };

  chart.on('dataZoom', syncHandler);

  // 保存清理函数
  chart.cleanup = () => {
    window.removeEventListener('resize', () => chart.resize());
    chart.off('dataZoom', syncHandler);
    chart.dispose();
  };

  return chart;
};

// 初始化第二个图表（变化率图表）
const initChart2 = (dom, projectData, index) => {
  const option = {
    legend: {
      data: ['x-变化率'],
      textStyle: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
      icon: 'circle',
      itemWidth: 15,
      itemHeight: 15,
      top: '5%',
      left: '0%'
    },
    tooltip: {
      trigger: 'axis',
    },
    toolbox: {
      show: true,
      feature: {
        dataZoom: {
          yAxisIndex: 'none',
          title: {
            zoom: '区域缩放',
            back: '区域还原',
            fontSize: 10
          }
        },
        restore: {
          title: {
            title: '刷新',
            fontSize: 10
          }
        },
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      },
      right: 30,
      top: 15,
    },
    dataZoom: [
      {
        type: 'slider',
        orient: 'vertical',
        show: true,
        left: '3%',
        width: 15,
        zoomOnMouseWheel: false,
        moveOnMouseMove: true,
        moveOnMouseWheel: true,
        textStyle: {
          color: '#fff',
          fontSize: 10
        },
        handleStyle: {
          color: '#409EFF',
          borderColor: '#fff'
        }
      },
      {
        type: 'inside',
        orient: 'vertical',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        zoomLock: false
      }
    ],
    xAxis: {
      type: 'value',
      axisLabel: {
        color: '#FFFFFF',
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    },
    yAxis: [
      {
        type: 'category',
        data: projectData?.floor || [],
        axisLabel: {
          color: '#FFFFFF',
          align: 'right',
        },
        axisTick: {
          alignWithLabel: true
        }
      },
    ],
    series: [
      {
        name: 'x-变化率',
        data: projectData?.xrate || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: 'red'
        },
      },
    ],
    grid: {
      left: '12%',
      right: '15%',
      bottom: '10%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  // 图表2的同步处理函数
  const syncHandler = (params) => {
    if (!params.batch || params.batch.type !== 'dataZoom') return;
    if (params._fromChart1) return; // 防止循环

    const chart1 = chartInstances.value[index]?.chart1;
    if (chart1 && !chart1._isSyncing) {
      chart1._isSyncing = true;
      chart1.dispatchAction({
        type: 'dataZoom',
        start: params.start,
        end: params.end,
        startValue: params.startValue,
        endValue: params.endValue,
        _fromChart2: true
      });
      setTimeout(() => {
        chart1._isSyncing = false;
      }, 100);
    }
  };

  chart.on('dataZoom', syncHandler);

  // 保存清理函数
  chart.cleanup = () => {
    window.removeEventListener('resize', () => chart.resize());
    chart.off('dataZoom', syncHandler);
    chart.dispose();
  };

  return chart;
};

// 获取数据并初始化图表
const getInclinometerData = async () => {
  loading.value = true;
  try {
    const {data: response} = await getServiceabilityEcharts();
    devicesData.value = response;
    await nextTick();

    // 初始化所有图表
    chartInstances.value = devicesData.value.map((project, index) => {
      const chart1 = initChart1(chartRefs.value[index]?.chart1, project, index);
      const chart2 = initChart2(chartRefs.value[index]?.chart2, project, index);
      return {chart1, chart2};
    });
  } catch (error) {
    console.error('获取数据失败:', error);
  } finally {
    loading.value = false;
  }
};

// 窗口大小变化时重新调整图表大小
const handleResize = () => {
  chartInstances.value.forEach(instance => {
    instance?.chart1?.resize();
    instance?.chart2?.resize();
  });
};

onMounted(async () => {
  window.addEventListener('resize', handleResize);
  await getInclinometerData();
});

onBeforeUnmount(() => {
  // 销毁所有图表实例
  chartInstances.value.forEach(instance => {
    instance?.chart1?.cleanup?.();
    instance?.chart2?.cleanup?.();
  });
  window.removeEventListener('resize', handleResize);
  chartInstances.value = [];
});
</script>

<style scoped lang="scss">
.container {
  width: 90%;
  height: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  margin-top: 10px;
  margin: auto;

  .chart-item1 {
    width: 100%;
    height: 400px;
    margin: 0;
    background-color: rgb(41, 45, 48);
  }

  .chart-item2 {
    width: 100%;
    height: 390px;
    margin: 0;
    background-color: rgb(41, 45, 48);
  }
}

.carousel-wrapper {
  width: 100%;
  position: relative;
  min-height: 800px;
}

:deep(.el-carousel) {
  width: 440px;
  margin: 0 auto;

  .el-carousel__item {
    padding: 20px;
  }

  .el-carousel__indicators {
    right: 30px;
    left: auto;

    button {
      background-color: var(--el-color-primary);
    }
  }
}
</style>