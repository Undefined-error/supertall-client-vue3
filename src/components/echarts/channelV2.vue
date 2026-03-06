<template>
  <div class="container">
    <CustomScrollBar v-loading="loading" ref="scrollRef">
      <div class="chart-wrapper" v-for="(item, index) in chartOptionsList" :key="index">
        <EchartBase
            :options="item"
            :show-custom-legend-title="false"
            :showCustomLegendTitle="false"
            ref="echartRefs"
        />
      </div>
    </CustomScrollBar>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed, watch } from 'vue';
import * as echarts from "echarts";

import EchartBase from "@/components/EchartBase";
import CustomScrollBar from '@/components/CustomScrollBar'
import { getBaseEchartsOptions } from "@/utils/index.js";
import {
  pass1Data,
  pass2Data,
  pass3Data,
  pass4Data,
  pass5Data,
  pass6Data,
  pass7Data,
  pass8Data,
} from "@/echartOptions/channelData";
import moment from "moment/moment.js";

import { useRoute } from 'vue-router'
const route = useRoute()
const scrollRef = ref(null)
const echartRefs = ref([]) // 存储ECharts实例

const projectId = ref(null)
const loading = ref(true)
const activeChannel = ref(null)
const updateInterval = ref(null) // 定时更新计时器
const totalDataCount = ref(3000) // 核心修改：总数据量改为3000条（无需1万条）
const displayCount = ref(1000) // 核心修改：显示最近1000条（平衡性能与视觉）
const 波动Range = ref(0.090) // 数据波动范围（匹配原始数据量级）

// 工具函数：确保数据长度恰好为3000条（不足填充默认值，超出截取）
const fillDataToLength = (data) => {
  const result = [];
  const defaultVal = 0.05;
  for (let i = 0; i < totalDataCount.value; i++) {
    result.push(data?.[i] ?? defaultVal);
  }
  return result;
};

// 核心数据池：初始化时填充为3000条数据
const dataPool = ref({
  xAxisData: [],
  channels: [
    fillDataToLength(pass1Data),
    fillDataToLength(pass2Data),
    fillDataToLength(pass3Data),
    fillDataToLength(pass4Data),
    fillDataToLength(pass5Data),
    fillDataToLength(pass6Data),
    fillDataToLength(pass7Data),
    fillDataToLength(pass8Data),
  ]
})

// -------------------------- 时间轴生成（保持原有逻辑，适配3000条） --------------------------
const generateTimeAxis = (totalCount) => {
  const xAxisData = [];
  // 生成连续时间（从当前时间往前推3000秒）
  for (let i = 0; i < totalCount; i++) {
    const time = moment().subtract(totalCount - i - 1, 'seconds').format('HH:mm:ss');
    xAxisData.push(time);
  }
  return xAxisData;
};

// -------------------------- 核心：每秒更新逻辑（修改为循环替换前3000条） --------------------------
const updateRealTimeData = () => {
  if (!dataPool.value.xAxisData.length || !echartRefs.value.length) return;

  const { xAxisData, channels } = dataPool.value;
  const latestTime = moment().format('HH:mm:ss');

  // 1. X轴滚动（保持原有逻辑，3000条循环）
  xAxisData.shift();
  xAxisData.push(latestTime);

  // 2. 通道数据更新（核心修改：直接循环替换前3000条，无需随机索引）
  channels.forEach((channel, channelIdx) => {
    // 2.1 新增最新数据（保持原有逻辑）
    const lastValue = channel[channel.length - 1] || 0;
    const latestValue = parseFloat((lastValue + (Math.random() * 2 * 波动Range.value - 波动Range.value)).toFixed(5));
    channel.shift();
    channel.push(latestValue);

    // 2.2 核心修改：循环替换前3000条历史数据（满足2000-3000条更新量）
    // 直接遍历所有3000条，性能比随机索引更高
    for (let i = 0; i < totalDataCount.value; i++) {
      const originalValue = channel[i] || 0;
      channel[i] = parseFloat((originalValue + (Math.random() * 2 * 波动Range.value - 波动Range.value)).toFixed(5));
    }

    // 仅更新当前激活的图表（保留原有优化）
    if (!activeChannel.value || activeChannel.value - 1 === channelIdx) {
      updateSingleEchartView(channelIdx);
    }
  });

  // 3. 立即更新当前显示的图表（保证实时性）
  updateVisibleEchartsViews();
};

// -------------------------- 图表配置与更新（适配3000条数据） --------------------------
// 图表配置列表（修改dataZoom起始位置，适配1000条显示）
const chartOptionsList = computed(() => {
  if (!dataPool.value.xAxisData.length || !dataPool.value.channels.length) return [];

  // 计算dataZoom起始位置（显示最近1000条：3000条中取后1000条）
  const dataZoomStart = Math.max(0, 100 - (displayCount.value / totalDataCount.value) * 100);

  return dataPool.value.channels.map((channelData, index) => {
    const channelNum = index + 1;

    // 过滤未选中的通道（保留原有逻辑）
    if (activeChannel.value && channelNum !== activeChannel.value) return null;

    // 截取最近1000条数据（核心修改：从3000条中取后1000条）
    const startIdx = totalDataCount.value - displayCount.value;
    const displayData = channelData.slice(startIdx);
    const displayXData = dataPool.value.xAxisData.slice(startIdx);

    const custom = {
      title: {
        text: `振动-通道${channelNum}`,
        left: 'center',
        textStyle: { color: '#FFFFFF', fontSize: 14 },
        top: '1%'
      },
      grid: { left: 30, right: 30, top: '15%', bottom: '20%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: displayXData,
        axisLabel: {
          color: '#fff',
          interval: Math.ceil(displayCount.value / 10), // 1000条显示10个标签
          rotate: 45,
          fontSize: 11,
          show: false
        },
        axisLine: { lineStyle: { color: '#fff' } },
        axisTick: { show: false } // 隐藏刻度，减少渲染
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#fff', fontSize: 11 },
        axisLine: { show: false },
        splitLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.08)' } },
        // 动态适配数据范围（保留原有逻辑）
        min: (() => {
          const channelMin = Math.min(...displayData);
          return isFinite(channelMin) ? (channelMin - 0.005).toFixed(2) : 0.01;
        })(),
        max: (() => {
          const channelMax = Math.max(...displayData);
          return isFinite(channelMax) ? (channelMax + 0.005).toFixed(2) : 0.15;
        })()
      },
      series: [
        {
          name: `pass${channelNum}`,
          type: 'line',
          data: displayData,
          smooth: true,
          showSymbol: false, // 隐藏标记点，提升性能
          lineStyle: { width: 1.2, color: getLineColor(`pass${channelNum}`) },
          itemStyle: { color: getLineColor(`pass${channelNum}`) },
          areaStyle: null, // 关闭面积图，核心性能优化
          emphasis: { disabled: true } // 禁用高亮，减少交互开销
        }
      ],
      // ECharts性能优化配置（适配1000条渲染）
      animation: false,
      animationDurationUpdate: 0,
      progressive: 1000, // 分批渲染1000条
      roam: false,
      silent: true // 禁用所有交互事件
    };
    let opt = getBaseEchartsOptions(custom);
    delete opt.dataZoom
    return opt
  }).filter(Boolean);
});

// 通道颜色配置（保持原有）
const getLineColor = (channelName, opacity = 1) => {
  const colors = {
    pass1: `rgba(64, 158, 255, ${opacity})`,
    pass2: `rgba(103, 194, 58, ${opacity})`,
    pass3: `rgba(230, 162, 60, ${opacity})`,
    pass4: `rgba(245, 108, 108, ${opacity})`,
    pass5: `rgba(144, 147, 153, ${opacity})`,
    pass6: `rgba(64, 196, 255, ${opacity})`,
    pass7: `rgba(133, 96, 136, ${opacity})`,
    pass8: `rgba(218, 197, 78, ${opacity})`,
  };
  return colors[channelName] || `rgba(100, 100, 100, ${opacity})`;
};

// 更新单个图表视图（保持原有逻辑）
const updateSingleEchartView = (channelIdx) => {
  const echartComp = echartRefs.value.find((_, idx) => {
    return !activeChannel.value || idx === 0; // 单通道时只有一个图表实例
  });
  if (!echartComp?.chartInstance) return;

  const channelData = dataPool.value.channels[channelIdx];
  const startIdx = totalDataCount.value - displayCount.value;
  const displayData = channelData.slice(startIdx);
  const displayXData = dataPool.value.xAxisData.slice(startIdx);

  echartComp.chartInstance.setOption({
    xAxis: { data: displayXData },
    series: [{ index: 0, data: displayData }]
  }, false);
};

// 更新所有可见图表视图（保持原有逻辑）
const updateVisibleEchartsViews = () => {
  echartRefs.value.forEach((echartComp, index) => {
    if (!echartComp?.chartInstance) return;

    const channelIndex = activeChannel.value ? activeChannel.value - 1 : index;
    const channelData = dataPool.value.channels[channelIndex];
    const startIdx = totalDataCount.value - displayCount.value;
    const displayData = channelData.slice(startIdx);
    const displayXData = dataPool.value.xAxisData.slice(startIdx);

    echartComp.chartInstance.setOption({
      xAxis: { data: displayXData },
      series: [{ index: 0, data: displayData }]
    }, false);
  });
};

// -------------------------- 定时更新与生命周期（保持原有逻辑） --------------------------
// 启动每秒更新（确保稳定执行）
const startUpdateInterval = () => {
  // 清除旧计时器，避免重复
  if (updateInterval.value) clearInterval(updateInterval.value);

  // 每秒执行1次更新
  updateInterval.value = setInterval(() => {
    updateRealTimeData();
  }, 1000);
  console.log('定时更新已启动，每秒执行1次');
};

// 停止更新
const stopUpdateInterval = () => {
  if (updateInterval.value) {
    clearInterval(updateInterval.value);
    updateInterval.value = null;
    console.log('定时更新已停止');
  }
};

// 监听Unity消息（保持原有功能）
function handleMessage(event) {
  try {
    const json = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
    console.log("收到Unity消息:", json);

    if (json.type === 'channel') {
      stopUpdateInterval();
      const channelNum = parseInt(json.channelNum);
      // 仅支持1-16通道
      activeChannel.value = (channelNum && !isNaN(channelNum) && channelNum >= 1 && channelNum <= 16)
          ? channelNum
          : null;
      // 切换通道后重新初始化图表并启动更新
      nextTick(() => {
        echartRefs.value.forEach(comp => comp?.initChart());
        startUpdateInterval();
        scrollRef.value?.refreshScroll();
      });
    }

    if (json.command === "refresh") {
      stopUpdateInterval();
      // 重置数据池为原始数据（修改为3000条）
      resetDataPool();
      initData();
    }
  } catch (e) {
    console.error('处理Unity消息错误:', e);
  }
}

// 重置数据池（恢复3000条原始静态数据）
const resetDataPool = () => {
  dataPool.value = {
    xAxisData: [],
    channels: [
      fillDataToLength(pass1Data),
      fillDataToLength(pass2Data),
      fillDataToLength(pass3Data),
      fillDataToLength(pass4Data),
      fillDataToLength(pass5Data),
      fillDataToLength(pass6Data),
      fillDataToLength(pass7Data),
      fillDataToLength(pass8Data),
    ]
  };
  console.log('数据池已重置为3000条原始数据');
};

// 初始化数据（核心：确保3000条数据正确加载）
const initData = () => {
  try {
    loading.value = true;
    console.log('开始初始化3000条数据...');

    // 1. 生成3000条时间轴
    const xAxisData = generateTimeAxis(totalDataCount.value);
    dataPool.value.xAxisData = xAxisData;
    console.log('时间轴初始化完成，长度:', xAxisData.length);

    // 2. 验证通道数据长度（确保都是3000条）
    dataPool.value.channels.forEach((channel, idx) => {
      console.log(`通道${idx+1}数据长度:`, channel.length);
    });

    // 3. 触发图表更新并启动定时任务
    nextTick(() => {
      loading.value = false;
      scrollRef.value?.refreshScroll();
      startUpdateInterval();
      console.log('初始化完成，图表已加载');
    });
  } catch (error) {
    console.error('初始化数据失败:', error);
    loading.value = false;
  }
};

// 添加Unity消息监听（保持原有）
function addMessageListener() {
  if (window.vuplex) {
    window.vuplex.addEventListener("message", handleMessage);
    window.vuplex.postMessage(JSON.stringify({ status: "ready" }));
    console.log('Unity消息监听已添加');
  }
}

// 生命周期钩子（保持原有）
onMounted(() => {
  projectId.value = route.query?.projectId ?? "";

  // 添加Unity消息监听
  addMessageListener();

  // 初始化3000条数据
  resetDataPool();
  initData();

  // 窗口大小变化时自适应图表
  window.addEventListener('resize', () => {
    echartRefs.value.forEach(comp => {
      comp?.chartInstance?.resize();
    });
  });
});

onUnmounted(() => {
  // 清理所有资源，避免内存泄漏
  if (window.vuplex) {
    window.vuplex.removeEventListener("message", handleMessage);
  }
  stopUpdateInterval();
  // 销毁所有ECharts实例
  echartRefs.value.forEach(comp => {
    comp?.chartInstance?.dispose();
  });
  console.log('组件已卸载，资源已清理');
});
</script>

<style scoped lang="scss">
.container {
  width: 443px;
  overflow: hidden;
  height: 100vh; // 确保容器有足够高度，滚动正常
  &:deep(.custom-scroll-container) {
    padding-right: 24px;
    height: 100%;
  }
}

.chart-wrapper {
  height: 250px;
  width: 443px;
  margin-bottom: 12px;
  transform: translateZ(0); // 开启GPU加速，提升渲染流畅度
  backface-visibility: hidden; // 避免闪烁
}

// 优化滚动条样式
:deep(.custom-scrollbar) {
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.3);
    border-radius: 3px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

// 加载状态样式优化
:deep(.el-loading-mask) {
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 10;
}
</style>