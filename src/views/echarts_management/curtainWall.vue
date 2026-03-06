<template>
  <div class="container">
    <div
        v-for="(item, index) in chartData"
        :key="index"
        :ref="el => { if (el) chartRefs[index] = el }"
        class="chart-container">
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, nextTick } from 'vue';
import * as echarts from 'echarts';
import { getCurtainWallList } from "@/api/project_management/curtainWall/index.js";

const chartRefs = ref([]);
const chartInstances = ref([]);
const chartData = ref([]);

const initCharts = () => {
  // 先销毁所有现有实例
  chartInstances.value.forEach(instance => {
    if (instance) instance.dispose();
  });
  chartInstances.value = [];

  // 为每个数据项初始化图表
  chartData.value.forEach((item, index) => {
    if (!chartRefs.value[index]) return;

    const chartInstance = echarts.init(chartRefs.value[index]);
    chartInstances.value[index] = chartInstance;

    const option = {
      color: ['#e19a2b'],
      title: {
        text: item.projectName,
        left: 'center',
        textStyle: {
          color: '#FFFFFF',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'item'
      },
      legend: {
        data: [item.projectName],
        textStyle: { color: '#fff' ,fontSize: 10,fontWeight: 'bold'},
        // textStyle: { color: '#fff' },
        bottom: '5%',
        left: 'center',
        icon: 'circle', // 新增图标类型设置
        itemWidth: 15,   // 调整图标宽度
        itemHeight: 15,   // 调整图标高度
      },
      radar: {
        indicator: item.name.map(name => ({ text: name, max: 100 })),
        radius: '65%',
        startAngle: 50,
        splitNumber: 4,
        shape: 'circle',
        axisName: {
          color: '#FFFF',
          formatter: (value) => {
            const maxLen = 4;
            const words = value.split('');
            return words.reduce((acc, cur, i) => {
              return acc + cur + ((i + 1) % maxLen === 0 ? '\n' : '');
            }, '').trim();
          }
        },
        splitArea: {
          areaStyle: {
            color: ['#3e7fab', 'rgba(38,195,190,0)', '#1686d2', 'rgba(38,195,190,0)'],
            shadowColor: 'rgba(0, 0, 0, 0.2)',
            shadowBlur: 10
          }
        },
        axisLine: {
          lineStyle: {
            color: 'rgb(44,190,203)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgb(44,190,203)',
          }
        }
      },
      toolbox: {
        right:"20%",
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
      series: [{
        type: 'radar',
        data: [{
          value: item.evaluate,
          name: item.projectName,
          areaStyle: {
            color: '#e19a2b'
          },
          lineStyle: {
            color: '#e19a2b'
          }
        }]
      }]
    };

    chartInstance.setOption(option);
  });
};

const handleResize = () => {
  chartInstances.value.forEach(instance => {
    if (instance) instance.resize();
  });
};

onMounted(async () => {
  await getCurtainWallList().then(res => {
    const responseData = res?.data ?? [];
    chartData.value = responseData.filter(item =>
        Array.isArray(item?.evaluate) &&
        Array.isArray(item?.name) &&
        item?.evaluate?.length > 0 &&
        item?.name?.length === item?.evaluate?.length
        // &&item?.allEvaluate?.projectId === "1902610188070813696"  // 只显示赛格大厦的
    );

    nextTick(() => {
      initCharts();
      window.addEventListener('resize', handleResize);
    });
  });
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstances.value.forEach(instance => {
    if (instance) instance.dispose();
  });
});
</script>

<style scoped lang="scss">
.container {
  align-items: center;
  display: flex;
  // grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
  height: auto;
  width: 90%;
  padding: 20px;
  margin: auto;
}

.chart-container {
  border-radius: 8px;
  width: 100%;
  height: 800px;
  justify-items: center;
  align-items: center;
  background-color: rgb(41, 45, 48);
  // background-color: rgb(41, 45, 48);
}
</style>