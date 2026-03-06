<template>
  <div class="container" >
    <CustomScrollBar  v-loading="loading" ref="scrollRef">
      <div v-for="(chart, index) in chartsData" :key="index" :ref="el => chartRefs[index] = el" class="chart-item"
           :style="{ display: shouldShowChart(index) ? 'block' : 'none' }">
      </div>
    </CustomScrollBar>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { ElLoading } from 'element-plus';
import * as echarts from 'echarts';
import { gethydrostaticEcharts } from "@/api/project_management/hydrostatic/index.js";
import CustomScrollBar from '@/components/CustomScrollBar'

import { useRoute } from 'vue-router'
const scrollRef = ref(null)
const chartRefs = ref([]);
const chartInstances = ref([]);
const chartsData = ref([]);
const loading = ref(false);
const route = useRoute()
// 当前项目ID、设备代码和激活的图表索引(1-based)
const currentProjectId = ref("");
const currentDeviceCode = ref(null);
const activeChartIndex = ref(null);

// 检查是否应该显示图表
const shouldShowChart = (index) => {
  return activeChartIndex.value === null || (index + 1) === activeChartIndex.value;
};

// 初始化单个图表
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
      text: `水准仪-#${(index + 1).toString().padStart(3,'00')}`,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 14
      },
      top: '4%'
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
        // show: true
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
      top: '18%',
      bottom: '20%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  const resizeHandler = () => chart.resize({ animation: { duration: 300 } });
  window.addEventListener('resize', resizeHandler);

  // 在实例上保存清理方法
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
  window.vuplex.addEventListener('message', handleUnityMessage);

  // 发送初始化完成消息
  sendUnityResponse({
    type: 'hydrostatic',
    status: "init",
    projectId: currentProjectId.value,
    deviceCode: currentDeviceCode.value,
    timestamp: new Date().toISOString()
  });
};

// 处理Unity消息
const handleUnityMessage = async (event) => {
  try {
    // 解析消息
    const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    // console.log('Message received from Unity:', json);

    // 处理不同类型的消息
    if (json.type === 'hydrostatic') {
      await handleHydrostaticMessage(json);
    }

    // 处理完成后发送完成通知
    sendUnityResponse({
      type: 'hydrostatic',
      originalMessage: json,
      status: "complete",
      activeChart: activeChartIndex.value,
      chartCount: chartsData.value.length
    });

  } catch (e) {
    console.error('Error processing Unity message:', e);
  }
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

// 处理水准仪消息
const handleHydrostaticMessage = async (message) => {
  let needRefresh = false;
  // 更新项目ID（如果变化）
  if (message.projectId && message.projectId !== currentProjectId.value) {
    currentProjectId.value = message.projectId;
    needRefresh = true;
  }

  // 更新设备代码（如果变化）
  if (message.code !== currentDeviceCode.value) {
    currentDeviceCode.value = message.code || null;
    needRefresh = true;
  }

  // 如果需要刷新数据
  if (needRefresh) {
    await getHydrostaticData();
  }

  // 处理图表显示逻辑
  if (message.number) {
    // 验证number是否有效（1-based）
    const num = parseInt(message.number);
    activeChartIndex.value = (num > 0 && num <= chartsData.value.length) ? num : null;
  } else {
    activeChartIndex.value = null; // 不传number则显示全部
  }

  await renderCharts();
};

// 获取静力水准仪数据
const getHydrostaticData = async () => {
  loading.value = true;
  try {
    // if (!currentProjectId.value) {
    //   currentProjectId.value = "1889510417768644608";
    // }
    const { data: response } = await gethydrostaticEcharts(currentProjectId.value, currentDeviceCode.value);
    // 转换数据格式
    chartsData.value = response.flatMap(deviceData => {
      const seriesNames = ['aisle1', 'aisle2', 'aisle3', 'aisle4', 'aisle5',
        'aisle6', 'aisle7', 'aisle8', 'aisle9', 'aisle10',
        'aisle11', 'aisle12', 'aisle13'];
      return seriesNames.map(seriesName => ({
        deviceCode: deviceData.code,
        seriesName,
        seriesData: deviceData[seriesName] || [],
        timeData: deviceData.time.map(t => {
          if (typeof t === 'string') {
            const parts = t.split(" ");
            if (parts[1]) return parts[1].slice(0, 5);
          }
          return t;
        }) || []
      })).filter(chart => chart.seriesData.length > 0);
    }).map(item => ({
      ...item,
      seriesData: item.seriesData.filter(value => value !== null)
    }))
        // 再过滤掉seriesData为空的对象
    .filter(item => item.seriesData.length > 0);
    console.log(chartsData.value)

    // 重置图表索引
    activeChartIndex.value = null;
    await renderCharts();

  } catch (error) {
    console.error('获取静力水准仪数据失败:', error);
  } finally {
    loading.value = false;
    scrollRef.value?.refreshScroll()
  }
};

// 渲染图表
const renderCharts = async () => {
  // 清理现有图表
  chartInstances.value.forEach(instance => instance?.cleanup());
  chartInstances.value = [];

  await nextTick();

  // 初始化新图表
  chartInstances.value = chartsData.value
    .map((data, index) =>
      chartRefs.value[index] && shouldShowChart(index)
        ? initSingleLineChart(chartRefs.value[index], data, index)
        : null
    )
    .filter(Boolean);
};

// 生命周期
onMounted(async () => {
  currentProjectId.value = route.query?.projectId??""
  setupVuplexListener();
  if(currentProjectId.value){
    await getHydrostaticData();
  }

});

onBeforeUnmount(() => {
  // 清理事件监听器和图表实例
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', handleUnityMessage);
  }
  chartInstances.value.forEach(instance => instance?.cleanup());
});
</script>

<style scoped lang="scss">
.container {
  width: 443px;
  overflow: hidden;
  /* 限制容器高度才会出现滚动（根据需求调整，也可保留auto但需内容足够长） */
  &:deep(.custom-scroll-container){
    padding-right: 24px;
  }

}
.chart-item {
  //background-color: rgb(41, 45, 48);
  border-radius: 8px;
  width: 90%;
  height: 250px;
  margin: 2px;
}
</style>