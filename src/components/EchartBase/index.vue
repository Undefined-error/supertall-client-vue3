<template>
  <div class="echart-wrapper">
    <!-- 自定义图例 -->
    <div v-if="showCustomLegend||showCustomLegendTitle" class="chart-header">
      <div class="chart-title" v-if="showCustomLegendTitle">
        <img src="@/assets/svg/chart_title.svg" />
        <span>{{ legendTitle }}</span>
      </div>
      <div class="chart-legend" v-if="showCustomLegend">
        <span
            v-for="(item, index) in legendList"
            :key="index"
            class="legend-item"
            @click="toggleSeries(item.name)"
        >
          <span
              class="legend-icon"
              :style="{
              backgroundColor: item.color,
              opacity: item.visible ? 1 : 0.3,
            }"
          ></span>
          <span :style="{ opacity: item.visible ? 1 : 0.5 }">
            {{ item.name }}
          </span>
        </span>
      </div>
    </div>

    <!-- 图表 -->
    <div ref="chartRef" class="chart-container" :style="chartStyle"></div>
  </div>
</template>

<script setup>
import * as echarts from "echarts";
import { ref, onMounted, onBeforeUnmount, watch, nextTick,computed } from "vue";

const props = defineProps({
  options: { type: Object, required: true },
  theme: { type: String, default: "" },
  showCustomLegend: { type: Boolean, default: false },
  showCustomLegendTitle: { type: Boolean, default: true },
  legendTitle: { type: String, default: "图例标题" },
  isChartStyle:{ type: Boolean, default: true }
});
// computed 根据 isChartStyle 判断样式
const chartStyle = computed(() => {
  if (!props.isChartStyle) {
    return {}; // ❌ 不使用图表样式时，返回空对象
  }
  // ✅ 使用图表样式时返回默认样式
  return {
    minHeight: "260px",
  };
});
const chartRef = ref(null);
let chartInstance = null;
let resizeObserver = null;
let resizeTimer = null;

const legendList = ref([]);
const gridPadding = ref({ left: 20, right: 20 });

/**
 * 安全 resize：只有在容器宽高 > 0 时才触发
 */
const safeResize = () => {
  const el = chartRef.value;
  if (!el || !chartInstance) return;
  const { offsetWidth, offsetHeight } = el;
  if (offsetWidth === 0 || offsetHeight === 0) return;
  try {
    chartInstance.resize();
  } catch (e) {
    console.warn("ECharts resize error:", e);
  }
};

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return;

  const opts = JSON.parse(JSON.stringify(props.options)); // 深拷贝避免污染

  // 如果启用自定义图例
  if (props.showCustomLegend) {
    // 关闭默认图例
    opts.legend = { show: false };

    // 减小顶部间距，让图表贴近自定义图例
    if (opts.grid) {
      if (Array.isArray(opts.grid)) {
        opts.grid[0].top = 10;
      } else {
        opts.grid.top = 10;
      }
    } else {
      opts.grid = { top: 10, left: 40, right: 30, bottom: 20 };
    }
  }

  // 初始化实例
  chartInstance = echarts.init(chartRef.value, props.theme);
  chartInstance.setOption(opts);

  // 记录 grid 边距对齐标题
  const grid = chartInstance.getOption().grid?.[0] || {};
  gridPadding.value = {
    left: parseInt(grid.left || 0),
    right: parseInt(grid.right || 0),
  };

  // 初始化自定义图例
  if (props.showCustomLegend) {
    const legend =
        chartInstance
            .getOption()
            .series?.map((s, i) => ({
          name: s.name || `系列${i + 1}`,
          color:
              (s.itemStyle && s.itemStyle.color) ||
              chartInstance.getOption().color?.[i] ||
              "#999",
          visible: true,
        })) || [];
    legendList.value = legend;
  }

  // ✅ 使用 ResizeObserver + 防抖，避免 Unity 容器循环 resize
  resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      safeResize();
    }, 200);
  });
  resizeObserver.observe(chartRef.value);
};

// 点击图例控制显隐
const toggleSeries = (name) => {
  const item = legendList.value.find((l) => l.name === name);
  if (!item) return;
  item.visible = !item.visible;

  chartInstance.dispatchAction({
    type: "legendToggleSelect",
    name,
  });
};

// props变化时更新图表
watch(
    () => props.options,
    (newVal) => {
      if (chartInstance && newVal) {
        chartInstance.setOption(newVal, true);
      }
    },
    { deep: true }
);

onMounted(() => {
  nextTick(() => {
    initChart();

    // ✅ 监听窗口大小变化
    window.addEventListener("resize", safeResize);
  });
});

onBeforeUnmount(() => {
  clearTimeout(resizeTimer);
  if (resizeObserver) resizeObserver.disconnect();
  window.removeEventListener("resize", safeResize);
  if (chartInstance) chartInstance.dispose();
});

defineExpose({
  getChartInstance: () => chartInstance,
  initChart:()=>initChart,
  resizeChart: () => safeResize(), // ✅ 手动重绘接口
});
</script>

<style scoped>
.echart-wrapper {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

/* 图例标题区域 */
.chart-header {
  margin-bottom: 8px;
  padding-left: 15px;
  padding-right: 15px;
}

.chart-title {
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: bold;
  font-size: 16px;
  color: #ffffff;
  display: flex;
  align-items: center;
  &>img{
    margin-right: 8px;
    width: 12px;
    height: 12px;
  }
}

.chart-legend {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  height: 20px;
  overflow-y: scroll;
  &::-webkit-scrollbar{
    display: none;
  }
}

.legend-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 400;
  font-size: 14px;
  color: #ffffff;
}

.legend-icon {
  width: 12px;
  height: 4px;
  border-radius: 2px;
  margin-right: 8px;
}

.chart-container {
  flex: 1;
  width: 100%;
  height: 100%;
}

</style>
