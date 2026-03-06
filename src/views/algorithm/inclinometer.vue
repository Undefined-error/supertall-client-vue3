<template>
  <div class="container">
    <el-form :inline="true" class="chart-query-form">
      <!-- 图表查询条件 -->
      <el-form-item v-if="showItem" label="数据类型">
        <el-select v-model="chartsTypeStore.type" placeholder="请选择数据类型" style="width: 160px">
         <el-option label="倾斜" value="1"></el-option>
                <el-option label="沉降" value="2"></el-option>
                <el-option label="应变值" value="3"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="项目选择">
        <el-select v-model="activeId" filterable clearable placeholder="请选择项目" style="width: 240px"
          @change="getInclinometerData">
          <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Refresh" @click="getInclinometerData">刷新</el-button>
      </el-form-item>
    </el-form>

    <div class="charts-wrapper" v-loading="loading">
      <!-- 根据activeDeviceCode显示对应图表 -->

      <el-empty v-if="!loading && devicesData.length === 0" description="暂无数据" :image-size="100" />

      <div v-for="(item, index) in devicesData" :key="index" :ref="el => chartRefs[index] = el" class="chart-item"
        :style="{ display: shouldShowChart(item.code) ? 'block' : 'none' }">
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { ElLoading, ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { getEchartDateById } from "@/api/project/index.js";
import { queryList } from "@/api/project/index.js";
import useChartsTypeStore from '@/store/modules/chartsType'

const props = defineProps({
  id: {
    type: String,
    default: ''
  },
  showItem: {
    type: Boolean,
    default: false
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
    console.log(newValue, '===========倾角仪');
  },
  { immediate: false } // 可选：是否在初始时立即执行一次，默认为false
);

const chartRefs = ref([]);
const chartInstances = ref([]);
const devicesData = ref([]);
const projectOptions = ref([]);
let timer = null;
const loading = ref(false);

const activeId = ref(null);
const activeDeviceCode = ref(null);

// 检查是否应该显示图表
const shouldShowChart = (code) => {
  return !activeDeviceCode.value || code === activeDeviceCode.value;
};

// 初始化图表配置
const initChart = (dom, projectData, index) => {

  const option = {
    title: {
      text: `倾角仪#00${index + 1}`,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 14
      },
      top: '1%'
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
    legend: {
      data: ['X轴数据', 'Y轴数据', 'Z轴数据'],
      icon: 'circle',
      itemWidth: 15,
      itemHeight: 15,
      textStyle: { color: '#fff' },
      bottom: '0%',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        // 获取当前数据在数组中的索引（所有系列共享同一x轴索引）
        const index = params[0].dataIndex;
        // 原始时间（来自timeList，需格式化）
        const rawTime = projectData.timeList[index];
        // 加工后时间（直接取自addDates）
        const processedTime = projectData.addDates[index];

        // 格式化原始时间（将ISO格式转为"年-月-日 时:分:秒"）
        const formatRawTime = () => {
          const date = new Date(rawTime);
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
        };

        // 当前系列的样式和数据
        const color = params[0].color;
        const seriesName = params[0].seriesName;
        const value = params[0].data;

        return `
      <div>处理前时间: ${formatRawTime()}</div>
      <div>处理后时间: ${processedTime}</div>
      <div style="margin-top:5px;">
        <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};"></span>
        ${seriesName}: ${value}
      </div>
    `;
      }
    },
    xAxis: {
      type: 'category',
      data: projectData?.timeList?.map(time => {
        const date = new Date(time);
        return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月${String(date.getDate()).padStart(2, '0')}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
      }) || [],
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
        name: 'X轴数据',
        data: projectData?.xlist || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: '#67C23A'
        },
        itemStyle: {
          color: '#67C23A'
        },
        emphasis: {
          focus: 'series'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: 'rgba(103, 194, 58, 0.2)'
          }, {
            offset: 1,
            color: 'rgba(103, 194, 58, 0)'
          }])
        }
      },
      {
        name: 'Y轴数据',
        data: projectData?.ylist || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        itemStyle: {
          color: '#409EFF'
        },
        lineStyle: {
          width: 2,
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: 'rgba(64, 158, 255, 0.2)'
          }, {
            offset: 1,
            color: 'rgba(64, 158, 255, 0)'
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
      top: '8%',
      bottom: '10%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  const resizeHandler = () => chart.resize({ animation: { duration: 300 } });
  window.addEventListener('resize', resizeHandler);

  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};

// 设置Vuplex监听器
const setupVuplexListener = () => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    window.addEventListener('vuplexready', addMessageListener);
  }
};

// 添加消息监听器
function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      if (json.type === 'inclinometer') {
        const deviceCode = json.code;
        if (deviceCode) {
          const deviceExists = devicesData.value.some(device => device.code === deviceCode);
          if (deviceExists) {
            activeDeviceCode.value = deviceCode;
          } else {
            console.warn(`Device with code ${deviceCode} not found`);
            activeDeviceCode.value = null;
          }
        } else {
          activeDeviceCode.value = null;
        }
        renderCharts();
      }

      if (json.command === "refresh") {
        getInclinometerData();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({
      status: "ready",
      deviceCount: devicesData.value.length,
      deviceCodes: devicesData.value.map(device => device.code)
    }));
  }
}

// 获取项目列表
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
      }
    }
  } catch (error) {
    console.error("Error fetching project options:", error);
    ElMessage.error('项目列表加载失败');
  }
};

// 获取倾角仪数据
const getInclinometerData = async () => {
  if (!activeId.value) {
    ElMessage.warning('请先选择项目');
    return;
  }

  loading.value = true;
  try {
    const { data: response } = await getEchartDateById(activeId.value);

    const resData = (response?.data || []).filter(item =>
      (item?.timeList?.length || 0) > 0 ||
      (item?.ylist?.length || 0) > 0 ||
      (item?.xlist?.length || 0) > 0 ||
      (item?.zlist?.length || 0) > 0
    );

    devicesData.value = resData;
    activeDeviceCode.value = null;
    await renderCharts();

    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({
        deviceCount: devicesData.value.length,
        deviceCodes: devicesData.value.map(device => device.code)
      }));
    }
  } catch (error) {
    console.error('获取倾角仪数据失败:', error);
    ElMessage.error('数据加载失败');
  } finally {
    loading.value = false;
  }
}

// 渲染所有图表
const renderCharts = async () => {
  chartInstances.value.forEach(instance => instance?.cleanup());
  chartInstances.value = [];

  await nextTick();

  chartInstances.value = devicesData.value.map((project, index) => {
    if (chartRefs.value[index] && shouldShowChart(project.code)) {
      return initChart(chartRefs.value[index], project, index);
    }
    return null;
  }).filter(Boolean);
}

onMounted(async () => {
  setupVuplexListener();
  await fetchProjectOptions();
  await getInclinometerData();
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

  .chart-item {
    background-color: rgb(41, 45, 48);
    border-radius: 8px;
    width: 90%;
    height: 450px;
    margin: auto;
    margin-top: 10px;
  }
}
</style>