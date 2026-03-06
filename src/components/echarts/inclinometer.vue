<template>
  <div class="container">
    <CustomScrollBar ref="scrollRef">
      <div class="charts-wrapper" v-loading="loading">
        <div v-for="(item, index) in filteredDevicesData" :key="index" :ref="el => chartRefs[index] = el"
             class="chart-item">
        </div>
      </div>
    </CustomScrollBar>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, computed } from 'vue';
import * as echarts from 'echarts';
import { getEchartDateById } from "@/api/project/index.js";
import { useRoute } from 'vue-router'
import CustomScrollBar from '@/components/CustomScrollBar'

const route = useRoute()
const scrollRef = ref(null)

// 图表相关引用和实例管理
const chartRefs = ref([]);
const chartInstances = ref([]);
const devicesData = ref([]);
const loading = ref(false);

// 项目和设备状态管理
const currentProjectId = ref(""); // 默认项目ID
const activeDeviceCode = ref(null);
const activeDeviceSerial = ref(null); //当前选中的下标号码默认不选中 只有一条数据的时候才去使用

// 根据活跃设备编码过滤数据
const filteredDevicesData = computed(() => {
  if (!activeDeviceCode.value) return devicesData.value;
  return devicesData.value.filter(device => device.code === activeDeviceCode.value)?.map(v=>{
    let item = {...v}
    if (activeDeviceSerial.value){
      item.textTitle = `倾角仪-#${(activeDeviceSerial.value).toString().padStart(3,'00')}`
    }
    return item
  });
});

// 初始化图表
const initChart = (dom, projectData, index) => {
  const option = {
    title: {
      text:projectData?.textTitle??`倾角仪-#${(index + 1).toString().padStart(3,'00')}`,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
      },
      top: '-1%',
      padding: [5, 0]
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
      axisPointer: { type: 'shadow' }
    },
    xAxis: {
      type: 'category',
      data: projectData?.timeList?.map(time => {
        const date = new Date(time);
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
      }) || [],
      axisLabel: { color: '#FFFFFF' },
      axisLine: { lineStyle: { color: '#fff' } },
      axisTick: { alignWithLabel: true }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#FFFFFF' },
      axisLine: {},
      axisTick: { show: true },
      splitLine: {
        show: true,
        lineStyle: { color: 'rgba(255,255,255,0.1)' }
      }
    },
    series: [
      {
        name: 'X轴数据',
        data: projectData?.xlist || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: '#67C23A' },
        itemStyle: { color: '#67C23A' },
        emphasis: { focus: 'series' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.2)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0)' }
          ])
        }
      },
      {
        name: 'Y轴数据',
        data: projectData?.ylist || [],
        type: 'line',
        smooth: true,
        showSymbol: false,
        itemStyle: { color: '#409EFF' },
        lineStyle: { width: 2, color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.2)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0)' }
          ])
        }
      }
    ],
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
        textStyle: { color: '#fff' }
      },
      {
        start: 0,
        end: 100,
        height: 15,
        handleSize: 8,
        textStyle: { color: '#fff' },
        handleStyle: { color: '#fff' }
      }
    ],
    grid: {
      left: '0',
      right: '10%',
      top: '8%',
      bottom: '7%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  // 封装resize处理和清理方法
  const resizeHandler = () => chart.resize({ animation: { duration: 300 } });
  window.addEventListener('resize', resizeHandler);

  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};

// Unity消息处理函数
const handleUnityMessage = async (event) => {
  try {
    let json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    if (typeof json === 'string') json = JSON.parse(json);

    if (json.type === 'inclinometer') {
      const { projectId, code , index=null} = json;

      // 项目ID变化时重新获取数据
      if (projectId && projectId !== currentProjectId.value) {
        currentProjectId.value = projectId;
        await getInclinometerData();
      }
      // 更新活跃设备编码
      activeDeviceSerial.value = index
      activeDeviceCode.value = code && devicesData.value.some(d => d.code === code) ? code : null;
      await renderCharts();

      // 发送处理完成响应
      sendUnityResponse({
        type: 'inclinometer',
        originalMessage: json,
        status: 'complete'
      });
    }
  } catch (e) {
    console.error('处理Unity消息错误:', e);
  }
};

// Vuplex监听器初始化
const setupVuplexListener = () => {
  if (window.vuplex) {
    initializeVuplex();
  } else {
    window.addEventListener('vuplexready', initializeVuplex, { once: true });
  }
};

// 初始化Vuplex通信
const initializeVuplex = () => {
  if (!window.vuplex) return console.error("window.vuplex未找到");

  // 先移除旧监听，防止重复绑定
  window.vuplex.removeEventListener('message', handleUnityMessage);
  window.vuplex.addEventListener('message', handleUnityMessage);

  // 发送初始化完成通知
  sendUnityResponse({
    type: 'inclinometer',
    status: 'init',
    projectId: currentProjectId.value,
    deviceCode: activeDeviceCode.value,
    timestamp: new Date().toISOString()
  });
};

// 发送消息到Unity
const sendUnityResponse = (data) => {
  if (!window.vuplex) {
    console.warn('Vuplex不可用，无法发送消息:', data);
    return;
  }
  window.vuplex.postMessage(JSON.stringify({ ...data }));
};

// 获取倾角仪数据
const getInclinometerData = async () => {
  loading.value = true;
  try {
    const { data: response } = await getEchartDateById(currentProjectId.value);

    // 过滤有效数据
    const resData = (response?.data || []).filter(item =>
      (item?.timeList?.length || 0) > 0 ||
      (item?.ylist?.length || 0) > 0 ||
      (item?.xlist?.length || 0) > 0 ||
      (item?.zlist?.length || 0) > 0
    );

    devicesData.value = resData;
    await renderCharts();

    // 通知Unity设备信息
    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({
        deviceCount: devicesData.value.length,
        deviceCodes: devicesData.value.map(device => device.code)
      }));
    }
  } catch (error) {
    console.error('获取倾角仪数据失败:', error);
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

  // 创建新图表实例
  chartInstances.value = filteredDevicesData.value.map((project, index) => {
    if (chartRefs.value[index]) {
      return initChart(chartRefs.value[index], project, index);
    }
    return null;
  }).filter(Boolean);
};

// 组件挂载时初始化
onMounted(async () => {
  currentProjectId.value = route.query?.projectId??""
  setupVuplexListener();
  if(currentProjectId.value){
    await getInclinometerData();
  }
});

// 组件卸载前清理监听
onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', handleUnityMessage);
  }
  // 清理所有图表实例
  chartInstances.value.forEach(instance => instance?.cleanup());
});
</script>

<style scoped lang="scss">
.container {
  width: 443px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px;
  height: auto;
  border-radius: 8px;
  /* 限制容器高度才会出现滚动（根据需求调整，也可保留auto但需内容足够长） */
  &:deep(.custom-scroll-container){
    padding-right: 24px;
  }


  .chart-item {
    border-radius: 8px;
    width: 100%;
    height: 400px;
    margin: auto;
    margin-bottom: 20px;
  }
}
</style>
