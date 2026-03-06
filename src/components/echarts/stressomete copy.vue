<template>
  <div class="container">

    <div class="charts-wrapper" v-loading="loading">
      <!-- Each device gets its own area -->
      <div
          v-for="(device, deviceIndex) in groupedChartsData"
          :key="deviceIndex"
          class="device-chart-area"
      >
        <!-- Each channel gets its own chart -->
        <div class="device-charts">
          <div
              v-for="(chart, chartIndex) in device.charts"
              :key="chartIndex"
              :ref="el => setChartRef(el, deviceIndex, chartIndex)"
              class="chart-item"
              :style="{ display: shouldShowChart(device.code, chart.seriesName) ? 'block' : 'none' }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount, nextTick, computed, watch} from 'vue';
import {ElLoading, ElMessage} from 'element-plus';
import * as echarts from 'echarts';
import {getStressometerEcharts} from "@/api/project_management/stressometer/index.js";
import { queryList } from "@/api/project/index.js";

const props = defineProps({
  id: {
    type: String,
    default: ''
  },
});

const chartRefs = ref([]);
const chartInstances = ref([]);
const chartsData = ref([]);
const projectOptions = ref([]);
let timer = null;
const loading = ref(false);

const activeId = ref("1889510869507768320");
const activeDeviceCode = ref(null);
const activeChartNumber = ref(null);

// Group data by device and prepare chart configurations
const groupedChartsData = computed(() => {
  const devices = {};

  chartsData.value.forEach(deviceData => {
    if (!devices[deviceData.code]) {
      devices[deviceData.code] = {
        code: deviceData.code,
        deviceName: '应力应变',
        projectName: deviceData.projectName,
        charts: []
      };

      // Create a chart for each zxZz channel that has data
      ['zxZz1', 'zxZz2', 'zxZz3', 'zxZz4'].forEach(seriesName => {
        if (deviceData[seriesName] && deviceData[seriesName].length > 0) {
          devices[deviceData.code].charts.push({
            seriesName,
            seriesData: deviceData[seriesName],
            timeData: deviceData.createTime || []
          });
        }
      });
    }
  });

  return Object.values(devices);
});

// Set chart reference with device and chart index
const setChartRef = (el, deviceIndex, chartIndex) => {
  if (!chartRefs.value[deviceIndex]) {
    chartRefs.value[deviceIndex] = [];
  }
  chartRefs.value[deviceIndex][chartIndex] = el;
};

// Check if chart should be displayed
const shouldShowChart = (deviceCode, seriesName) => {
  // If no filters are set, show all charts
  if (!activeDeviceCode.value && !activeChartNumber.value) return true;

  // If device code doesn't match, hide
  if (activeDeviceCode.value && deviceCode !== activeDeviceCode.value) return false;

  // If chart number is specified, only show matching chart
  if (activeChartNumber.value) {
    const seriesIndex = ['zxZz1', 'zxZz2', 'zxZz3', 'zxZz4'].indexOf(seriesName) + 1;
    return seriesIndex === activeChartNumber.value;
  }

  // Otherwise show all charts for the device
  return true;
};

// Initialize single line chart (remains the same)
const initSingleLineChart = (dom, chartData, deviceIndex, chartIndex) => {
  const colorMap = {
    'zxZz1': '#91CC75',
    'zxZz2': '#5470C6',
    'zxZz3': '#FAC858',
    'zxZz4': '#EE6666'
  };

  const chartNumber = ['zxZz1', 'zxZz2', 'zxZz3', 'zxZz4'].indexOf(chartData.seriesName) + 1;
  const areaNumber = deviceIndex + 1; // Adding 1 to make it 1-based index

  const option = {
    title: {
      text: `应力计#00${areaNumber} 应变${chartNumber}`,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 14
      },
      top: '4%'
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
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
    },
    xAxis: {
      type: 'category',
      data: chartData.timeData,
      axisLabel: {
        color: '#FFFFFF',
      },
      axisLine: {
        lineStyle: {
          color: '#fff'
        }
      },
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#FFFFFF',
      },
      axisLine: {
        show: true
      },
      axisTick: {
        show: true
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
        name: chartData.seriesName,
        data: chartData.seriesData,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: colorMap[chartData.seriesName]
        },
        itemStyle: {
          color: colorMap[chartData.seriesName]
        },
        emphasis: {
          focus: 'series'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: `${colorMap[chartData.seriesName]}20`
          }, {
            offset: 1,
            color: `${colorMap[chartData.seriesName]}00`
          }])
        }
      }
    ],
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
    grid: {
      left: '3%',
      right: '3%',
      top: '15%',
      bottom: '18%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  const resizeHandler = () => chart.resize({animation: {duration: 300}});
  window.addEventListener('resize', resizeHandler);

  // Save cleanup method on the instance
  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};


// 设置Vuplex监听器
const setupVuplexListener = () => {
  if (window.vuplex) {
    initializeVuplex();
  } else {
    window.addEventListener('vuplexready', initializeVuplex);
  }
};

// 初始化Vuplex通信
const initializeVuplex = () => {
  if (!window.vuplex) {
    console.error("window.vuplex is not available!");
    return;
  }

  // 添加消息监听器
  window.vuplex.addEventListener('message', addMessageListener);

  // 发送初始化完成消息
  sendUnityResponse({
    type: 'stressomete',
    status: "init",
    projectId: activeId.value,
    deviceCode: activeDeviceCode.value,
    timestamp: new Date().toISOString()
  });
};

// 发送消息到Unity
const sendUnityResponse = (data) => {
  if (!window.vuplex) {
    console.warn('Vuplex not available, cannot send message:', data);
    return;
  }

  const message = {
    ...data
  };

  window.vuplex.postMessage(JSON.stringify(message));
};



// Add message listener
function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      // Handle stressometer selection
      if (json.type === 'stressometer') {
        // Update project ID if provided
        if (json.projectId) {
          activeId.value = json.projectId;
        }

        // Update device code and chart number
        activeDeviceCode.value = json.code || null;
        activeChartNumber.value = json.number || null;

        // Fetch new data with the updated project ID
        getStressometerData();

        // 处理完成后发送完成通知
        sendUnityResponse({
          type: 'stressomete',
          originalMessage: json,
          status: "complete",
          activeChart: activeId.value,
          chartCount: chartsData.value.length
        });

      }

    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  // Notify Unity that frontend is ready
  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({
      status: "readyStressomete",
      deviceCount: groupedChartsData.value.length,
      deviceCodes: groupedChartsData.value.map(device => device.code)
    }));
  }
}

// Get stressometer data and transform it for charts
const getStressometerData = async () => {
  if (!activeId.value) {
    console.log('No project ID set, waiting for Unity message...');
    return;
  }

  loading.value = true;
  try {
    const {data: response} = await getStressometerEcharts(activeId.value);
    chartsData.value = response;

    await renderCharts();

    // Notify Unity about device count update
    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({
        deviceCount: groupedChartsData.value.length,
        deviceCodes: groupedChartsData.value.map(device => device.code)
      }));
    }
  } catch (error) {
    console.error('获取应力计数据失败:', error);
    ElMessage.error('数据加载失败');
  } finally {
    loading.value = false;
  }
}

// Render all charts
const renderCharts = async () => {
  // Clean up old charts
  chartInstances.value.forEach(device => device?.forEach(instance => instance?.cleanup()));
  chartInstances.value = [];

  await nextTick();

  // Initialize all charts
  chartInstances.value = groupedChartsData.value.map((device, deviceIndex) => {
    return device.charts.map((chartData, chartIndex) => {
      if (chartRefs.value[deviceIndex]?.[chartIndex] && shouldShowChart(device.code, chartData.seriesName)) {
        return initSingleLineChart(chartRefs.value[deviceIndex][chartIndex], chartData, deviceIndex, chartIndex);
      }
      return null;
    }).filter(Boolean);
  });
}

// Watch for changes in activeId to automatically fetch data
watch(activeId, (newVal) => {
  if (newVal) {
    getStressometerData();
  }
});

onMounted(() => {
  setupVuplexListener();
  getStressometerData()
});

onBeforeUnmount(() => {
  // Clean up listeners and charts
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
  chartInstances.value.forEach(device => device?.forEach(instance => instance?.cleanup()));
  clearInterval(timer);
});
</script>

<style scoped lang="scss">
.container {
  width: 443px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: auto;
  border-radius: 8px;

  .device-chart-area {
    margin-bottom: 30px;
    //border: 1px solid rgba(255, 255, 255, 0.1);

    .device-header {
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);

      h3 {
        color: #fff;
        margin: 0 0 5px 0;
        font-size: 16px;
      }

      .device-code {
        color: rgba(255, 255, 255, 0.7);
        margin: 0;
        font-size: 12px;
      }
    }

    .device-charts {
      display: grid;
      grid-template-columns: repeat(1, 1fr);
      gap: 15px;

      @media (max-width: 1200px) {
        grid-template-columns: 1fr;
      }
    }
  }

  .chart-item {
    //background-color: rgb(41, 45, 48);
    border-radius: 8px;
    width: 100%;
    height: 250px;
    padding: 10px;
    box-sizing: border-box;
  }
}
</style>