<template>
  <div class="container">
    <el-form :inline="true" class="chart-query-form">
      <!-- 图表查询条件 -->
      <el-form-item v-if="showItem" label="数据类型">
        <el-select v-model="chartsTypeStore.type" placeholder="请选择数据类型"
          style="width: 160px">
          <el-option label="倾斜" value="1"></el-option>
                <el-option label="沉降" value="2"></el-option>
                <el-option label="应变值" value="3"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="项目选择">
        <el-select v-model="activeId" filterable clearable placeholder="请选择项目" style="width: 240px"
          @change="getStressometerData">
          <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Refresh" @click="getStressometerData">刷新</el-button>
      </el-form-item>
    </el-form>

    <div class="charts-wrapper" v-loading="loading">
      <el-empty v-if="!loading && groupedChartsData.length === 0" description="暂无数据" :image-size="100" />

      <!-- Each device gets its own area -->
      <div v-for="(device, deviceIndex) in groupedChartsData" :key="deviceIndex" class="device-chart-area">
        <div class="device-header">
          <h3>{{ device.deviceName }}</h3>
          <p class="device-code">设备编号: {{ device.code2 }}</p>
        </div>

        <!-- Each channel gets its own chart -->
        <div class="device-charts">
          <div v-for="(chart, chartIndex) in device.charts" :key="chartIndex"
            :ref="el => setChartRef(el, deviceIndex, chartIndex)" class="chart-item"
            :style="{ display: shouldShowChart(device.code, chart.seriesName) ? 'block' : 'none' }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, computed } from 'vue';
import { ElLoading, ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { getStressometerEcharts } from "@/api/project_management/stressometer/index.js";
import { queryList } from "@/api/project/index.js";
import useChartsTypeStore from '@/store/modules/chartsType'
const props = defineProps({
  id: {
    type: String,
    default: ''
  },
  showItem:{
    type:Boolean,
    default:false
  },
});
const chartsType = ref(null)
// 获取store实例
const chartsTypeStore = useChartsTypeStore();

// 正确的监视写法
watch(
  chartsType, 
  (newValue) => {
    chartsTypeStore.setType(newValue);
    console.log(newValue,'===========应力计');
  },
  { immediate: false } // 可选：是否在初始时立即执行一次，默认为false
);

const chartRefs = ref([]);
const chartInstances = ref([]);
const chartsData = ref([]);
const projectOptions = ref([]);
let timer = null;
const loading = ref(false);

const activeId = ref(null);
const activeDeviceCode = ref(null);
const activeChartNumber = ref();

// Group data by device and prepare chart configurations
const groupedChartsData = computed(() => {
  const devices = {};

  chartsData.value.forEach(deviceData => {
    if (!devices[deviceData.code]) {
      devices[deviceData.code] = {
        code: deviceData.code,
        code2: deviceData.code2,
        // deviceName: getDeviceName(deviceData.code),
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
            timeData: deviceData.createTime || [],
            addDate:deviceData.addDates || []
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
  if (!activeDeviceCode.value) return true;

  if (deviceCode !== activeDeviceCode.value) return false;

  // If no specific number or invalid number, show all charts for this device
  if (!activeChartNumber.value || activeChartNumber.value < 1 || activeChartNumber.value > 4) {
    return true;
  }

  // Only show the specified chart number
  const seriesIndex = ['zxZz1', 'zxZz2', 'zxZz3', 'zxZz4'].indexOf(seriesName) + 1;
  return seriesIndex === activeChartNumber.value;
};

// Initialize single line chart
const initSingleLineChart = (dom, chartData, deviceIndex, chartIndex) => {
  const seriesData = chartData.seriesData.map((value, idx) => ({
    value,
    timeAdd: chartData.addDate?.[idx] || '无数据'
  }));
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
      formatter: (params) => {
        
        const date = params[0].axisValue;
        const timeAdd = params[0].data.timeAdd;
        const value = params[0].data.value;
        const color = params[0].color;
        const seriesName = params[0].seriesName;

        return `
          <div>处理前时间: ${date}</div>
          <div>处理后时间: ${timeAdd}</div>
          <div style="margin-top:5px;">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};"></span>
            ${seriesName}: ${value}
          </div>
        `;
      }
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
        data: seriesData,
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

  const resizeHandler = () => chart.resize({ animation: { duration: 300 } });
  window.addEventListener('resize', resizeHandler);

  // Save cleanup method on the instance
  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};

// Setup Vuplex listener
const setupVuplexListener = () => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    window.addEventListener('vuplexready', addMessageListener);
  }
};

// Add message listener
function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      // Handle stressometer selection
      if (json.type === 'stressometer') {
        const deviceCode = json.code;
        const chartNumber = json.number;

        if (deviceCode) {
          // Check if device exists
          const deviceExists = groupedChartsData.value.some(device => device.code === deviceCode);
          if (deviceExists) {
            // If number is provided, show only that chart
            if (chartNumber && chartNumber >= 1 && chartNumber <= 4) {
              activeDeviceCode.value = deviceCode;
              activeChartNumber.value = chartNumber;
            } else {
              // Otherwise show all charts for this device
              activeDeviceCode.value = deviceCode;
              activeChartNumber.value = null;
            }
          } else {
            console.warn(`Device with code ${deviceCode} not found`);
            // If device doesn't exist, show all charts
            activeDeviceCode.value = null;
            activeChartNumber.value = null;
          }
        } else {
          // If no code provided, show all charts
          activeDeviceCode.value = null;
          activeChartNumber.value = null;
        }
        // Re-render charts
        renderCharts();
      }

      // Handle refresh command
      if (json.command === "refresh") {
        getStressometerData();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  // Notify Unity that frontend is ready
  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({
      status: "ready",
      deviceCount: groupedChartsData.value.length,
      deviceCodes: groupedChartsData.value.map(device => device.code)
    }));
  }
}

// Fetch project list
const fetchProjectOptions = async () => {
  try {
    const response = await queryList();
    if (response.code === 200 && response.data?.records) {
      projectOptions.value = response.data.records.map(item => ({
        id: item.id,
        name: item.name,
      }));

      // Select first project by default
      if (projectOptions.value.length > 0) {
        activeId.value = projectOptions.value[0].id;
      }
    }
  } catch (error) {
    console.error("Error fetching project options:", error);
    ElMessage.error('项目列表加载失败');
  }
};

// Get stressometer data and transform it for charts
const getStressometerData = async () => {
  if (!activeId.value) {
    ElMessage.warning('请先选择项目');
    return;
  }

  loading.value = true;
  try {
    const { data: response } = await getStressometerEcharts(activeId.value);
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

onMounted(async () => {
  setupVuplexListener();
  await fetchProjectOptions();
  await getStressometerData();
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
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 30px;
  height: auto;
  border-radius: 8px;

  .device-chart-area {
    margin-bottom: 30px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 15px;
    background-color: rgba(41, 45, 48, 0.5);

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
    background-color: rgb(41, 45, 48);
    border-radius: 8px;
    width: 100%;
    height: 250px;
    padding: 10px;
    box-sizing: border-box;
  }
}
</style>