<template>
  <div class="container">
    <el-form :inline="true" class="chart-query-form">
      <el-form-item label="项目选择">
        <el-select
            v-model="activeId"
            filterable
            clearable
            placeholder="请选择项目"
            style="width: 240px"
            @change="getHydrostaticData"
        >
          <el-option
              v-for="item in projectOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Refresh" @click="getHydrostaticData">刷新</el-button>
      </el-form-item>
    </el-form>

    <div class="charts-wrapper" v-loading="loading">
      <!-- Empty state when no data -->
      <el-empty
          v-if="!loading && chartsData.length === 0"
          description="暂无数据"
          :image-size="100"
      />

      <!-- Charts container -->
      <div
          v-for="(chart, index) in chartsData"
          :key="index"
          :ref="el => chartRefs[index] = el"
          class="chart-item"
          :style="{ display: shouldShowChart(index) ? 'block' : 'none' }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount, nextTick} from 'vue';
import {ElLoading, ElMessage} from 'element-plus';
import * as echarts from 'echarts';
import {gethydrostaticEcharts} from "@/api/project_management/hydrostatic/index.js";
import { queryList } from "@/api/project/index.js";

const projectOptions = ref([]);
const activeId = ref(null);
const chartRefs = ref([]);
const chartInstances = ref([]);
const chartsData = ref([]);
let timer = null;
const loading = ref(false);
const activeChartIndex = ref(null);

const shouldShowChart = (index) => {
  return activeChartIndex.value === null || (index + 1) === activeChartIndex.value;
};

const initSingleLineChart = (dom, chartData, index) => {
  const colorMap = {
    'aisle1': '#91CC75',  // 柔和的绿色
    'aisle2': '#5470C6',  // 深蓝色
    'aisle3': '#FAC858',  // 亮黄色
    'aisle4': '#EE6666',  // 珊瑚红
    'aisle5': '#73C0DE',  // 天蓝色
    'aisle6': '#3BA272',  // 深绿色
    'aisle7': '#9A60B4',  // 紫色
    'aisle8': '#FF9F7F',  // 橙粉色
    'aisle9': '#8378EA',  // 薰衣草紫
    'aisle10': '#E062AE', // 粉红色
    'aisle11': '#4EADFE', // 亮蓝色
    'aisle12': '#F6C54D', // 金黄色
    'aisle13': '#57C785'  // 薄荷绿
  }

  const option = {
    title: {
      text: `水准仪-通道${index + 1}`,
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
      axisLine: {},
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
      top: '18%',
      bottom: '20%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  const resizeHandler = () => chart.resize({animation: {duration: 300}});
  window.addEventListener('resize', resizeHandler);

  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};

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

      if (json.type === 'hydrostatic') {
        const chartNumber = json.number;
        if (chartNumber) {
          if (chartNumber >= 1 && chartNumber <= chartsData.value.length) {
            activeChartIndex.value = chartNumber;
          } else {
            console.warn(`Chart number ${chartNumber} is out of range`);
            activeChartIndex.value = null;
          }
        } else {
          activeChartIndex.value = null;
        }
        renderCharts();
      }

      if (json.command === "refresh") {
        getHydrostaticData();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({
      status: "ready",
      deviceCount: chartsData.value.length,
      deviceCodes: chartsData.value.map((chart, index) => ({
        number: index + 1,
        code: chart.deviceCode
      }))
    }));
  }
}

const getHydrostaticData = async () => {
  if (!activeId.value) {
    ElMessage.warning('请先选择项目');
    return;
  }

  loading.value = true;
  try {
    const {data: response} = await gethydrostaticEcharts(activeId.value);

    chartsData.value = response.flatMap(deviceData => {
      const seriesNames = ['aisle1', 'aisle2', 'aisle3', 'aisle4', 'aisle5', 'aisle6', 'aisle7','aisle8','aisle9','aisle10','aisle11','aisle12','aisle13'];
      return seriesNames.map(seriesName => ({
        deviceCode: deviceData.code,
        seriesName,
        seriesData: deviceData[seriesName] || [],
        timeData: deviceData.time || []
      })).filter(chart => chart.seriesData.length > 0);
    });

    activeChartIndex.value = null;
    await renderCharts();

    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({
        deviceCount: chartsData.value.length,
        deviceCodes: chartsData.value.map((chart, index) => ({
          number: index + 1,
          code: chart.deviceCode
        }))
      }));
    }
  } catch (error) {
    console.error('获取静力水准仪数据失败:', error);
    ElMessage.error('数据加载失败');
    chartsData.value = [];
  } finally {
    loading.value = false;
  }
}

const fetchProjectOptions = async () => {
  try {
    const response = await queryList();
    if (response.code === 200 && response.data?.records) {
      projectOptions.value = response.data.records.map(item => ({
        id: item.id,
        name: item.name,
      }));

      // 默认选择第一个项目
      if (projectOptions.value.length > 0) {
        activeId.value = projectOptions.value[0].id;
        // 自动加载数据
        await getHydrostaticData();
      }
    }
  } catch (error) {
    console.error("Error fetching project options:", error);
    ElMessage.error('项目列表加载失败');
  }
};

const renderCharts = async () => {
  chartInstances.value.forEach(instance => instance?.cleanup());
  chartInstances.value = [];

  await nextTick();

  chartInstances.value = chartsData.value.map((chartData, index) => {
    if (chartRefs.value[index] && shouldShowChart(index)) {
      return initSingleLineChart(chartRefs.value[index], chartData, index);
    }
    return null;
  }).filter(Boolean);
}

onMounted(async () => {
  setupVuplexListener();
  await fetchProjectOptions();
});

onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
  chartInstances.value.forEach(instance => instance?.cleanup());
  clearInterval(timer);
});
</script>

<style scoped lang="scss">
.container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px;
  height: auto;
  border-radius: 8px;

  .charts-wrapper {
    min-height: 300px;
    position: relative;
  }

  .chart-item {
    background-color: rgb(41, 45, 48);
    border-radius: 8px;
    width: 90%;
    height: 250px;
    margin: auto;
    margin-top: 10px;
  }
}
</style>