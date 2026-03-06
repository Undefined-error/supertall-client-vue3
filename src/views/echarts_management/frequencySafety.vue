<template>
  <div class="container">
    <div
        v-for="(project, index) in projects"
        :key="project.projectId"
        :ref="el => chartRefs[index] = el"
        class="chart-container"
    >
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { listFrequency } from "@/api/project_management/safety/index.js";

const chartRefs = ref([]);
const projects = ref([]);
let chartInstances = [];

// 初始化单个图表
const initChart = (dom, projectData) => {
  const option = {

    title: {
      left: 'center',
      text: projectData.projectName,
        textStyle: {
          color: '#FFFFFF',  // 修改标题颜色
          fontSize: 14
        }
    },
    tooltip: { // 配置提示框
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '8%',  // 增加底部间距
      containLabel: true
    },
    legend: {
      data: ['初始频率', '当前频率', '变化率'],
      textStyle: { color: '#fff' },
      bottom: '0%',
      left: 'center',
      icon: 'circle', // 新增图标类型设置
      itemWidth: 15,   // 调整图标宽度
      itemHeight: 15   // 调整图标高度
    },
    xAxis: [{
      type: 'category',
      data: projectData.createTime.map(t => t.split(' ')[1]), // 取时间部分（时分秒）
      axisTick: { alignWithLabel: true }, // 使刻度线与标签对齐
      axisLine: { lineStyle: { color: '#fff' } }, // 轴线颜色
      axisLabel: { color: '#fff' } // 标签颜色
    }],
    yAxis: [{
      type: 'value',
      axisLabel: { color: '#fff' },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    }],
    toolbox: {
      right:"10%",
      feature: {
        // dataZoom: {
        //   yAxisIndex: 'none'
        // },
        // restore: {},
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      }
    },
    series: [
      {
        name: '初始频率',
        type: 'bar',
        barWidth: '30%',
        data: projectData.startFrequency,
        itemStyle: {
          color: 'rgba(7,229,229,0.7)',
        },
        label: {
          show: true,
          position: 'top',  // 从insideTop改为顶部外部
          formatter: ({ value }) => value > 0 ? `+${value}` : value,
          color: '#fff',
          textStyle: {
            fontSize: 12  // 新增字体大小设置
          }
        }
      },
      {
        name: '当前频率',
        type: 'bar',
        barWidth: '30%',
        data: projectData.nowFrequency,
        stack: 'stack1',
        itemStyle: {
          color: 'rgb(232,105,37)',
        },
        label: {
          show: true,
          position: 'insideTop',
          formatter: ({ value }) => value > 0 ? `+${value}` : value,
          color: '#fff',
          textStyle: {
            fontSize: 12  // 新增字体大小设置
          }
        }
      },
      {
        name: '变化率',
        type: 'bar',
        barWidth: '30%',
        data: projectData.rate,
        stack: 'stack1',
        itemStyle: {
          color: '#f30606',
        },
      }
    ],
    barGap: '20%',
    barCategoryGap: '30%'
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
};

onMounted(async () => {
  const res = await listFrequency(0);
  if (res.code === 200) {
    // 只保留 projectId 为 1902610188070813696 的赛格数据
    // projects.value = res.data.filter(project => project.projectId === 1902610188070813696);
    projects.value = res.data;

    await nextTick();
    chartInstances = projects.value.map((project, index) => {
      if (chartRefs.value[index]) {
        return initChart(chartRefs.value[index], project);
      }
      return null;
    }).filter(instance => instance !== null);

    window.addEventListener('resize', () => {
      chartInstances.forEach(instance => instance && instance.resize());
    });
  }
});

onUnmounted(() => {
  chartInstances.forEach(instance => {
    if (instance) {
      instance.dispose();
    }
  });
  window.removeEventListener('resize', () => {
    chartInstances.forEach(instance => instance && instance.resize());
  });
});
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 90%;
  height: auto;
  box-sizing: border-box;
  padding: 20px;
  gap: 20px;
  margin: auto;
}

.chart-container {
  background-color: rgb(41, 45, 48);
  width: 100%;
  height: 800px;
  border-radius: 8px;
  box-sizing: border-box;
}
</style>