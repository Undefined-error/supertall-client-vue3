<template>

  <div>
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
import {onMounted, onUnmounted, ref} from 'vue'
import * as echarts from 'echarts';

let chartInstance = null
import {
  getEchartData,
} from "@/api/project_management/windvibrate/index.js";
// 模拟数据
const projects = ref([]);
const chartRefs = ref([]);
let chartInstances = [];

const initChart = (dom, projectData) => {  // 修改为接收项目数据
  const option = {
    legend: { //设置图例
      data: ["风速"], // 图例名称
      textStyle: {color: '#fff'}, // 图例文字颜色
      top: 10, // 图例距离容器顶部的距离
      left: 'center' // 图例水平居中
    },
    title: {  //设置标题
    //   text: "风速图表",
      textStyle: {color: '#fff'},
      left: 'left'
    },
    type: 'scatter',  // 设置图的类型

    tooltip: {  //设置提示框
      show: true,
      trigger: 'axis',
      axisPointer: {type: 'shadow'},
      // backgroundColor: 'rgba(0,0,0,0.7)',
    },
    xAxis: {  //设置x轴
      type: 'category', // 设置x轴类型为类目轴
      data: projectData.createTime.map(t => t.split(' ')[1]), // 取时间部分（时分秒）
      axisLine: {lineStyle: {color: '#fff'}}, // 设置x轴线颜色
      axisLabel: {color: '#fff', rotate: 45} // 设置x轴标签颜色和旋转角度
    },
    yAxis: [ //设置y轴
      {
        // name: '风速(km/h)',
        type: 'value',
        axisLabel: {color: '#fff'},
        splitLine: {lineStyle: {color: '#666'}},
        // min: 0, // 设置y轴最小值为0
        // max: 50, // 设置y轴最大值为50
      },
    ],
    series: [
      {
        name: '风速', // 显示在图例中的名称
        type: 'line', // 折线图
        data: projectData.windSpeed1, // 渲染数据
        smooth: true, // 平滑曲线
        symbol: 'circle', // 数据点形状
        symbolSize: 8, // 数据点大小
        itemStyle: {
          color: 'rgba(11,220,220,0.7)', // 数据点颜色
          borderColor: 'rgba(11,220,220,0.7)', // 数据点边框颜色
          borderWidth: 2 // 数据点边框宽度
        }, // 数据点颜色
        lineStyle: {
          width: 2, // 线条宽度
          color: 'rgba(11,220,220,0.7)' // 线条颜色
        },
        //   areaStyle: { // 填充区域
        //     color: 'rgba(11,220,220,0.3)', // 填充颜色
        //     opacity: 0.3 // 填充透明度
        //   },
        // 线条宽度
        //   label: {
        //     show: true,// 标签的文字。
        //     formatter: '{c} km/h', // 显示数据值，单位为 km/h
        //     position: 'top', // 标签位置
        //     color: '#fff', // 标签颜色
        //     fontSize: 10, // 标签字体大小
        //     },
      }
    ],
    grid: { // 控制图表的大小和位
      top: 100,
      bottom: 30,
      containLabel: true
    }
  }
  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
}

onMounted(async () => {
  // 获取振动数据
  const res = await getEchartData();
  //  console.log(JSON.stringify(res))
  if (res.code === 200) {
    projects.value = res.data;
    //   console.log("获取数据："+projects.value);
    await nextTick();
    chartInstances = projects.value.map((project, index) => {
      return initChart(chartRefs.value[index], project);
    });

   nextTick(() => {
    window.addEventListener('resize', () => {
      chartInstances.forEach(instance => instance.resize());
    });

  });
  }

})

onUnmounted(() => {
  if (chartInstance) { // 确保 chartInstance 存在
    chartInstance.dispose() // 销毁实例
    window.removeEventListener('resize', chartInstance.resize) // 移除监听

  }
})
</script>


<style scoped>
.chart-container {
   background-color: black;
  width: 443px;
  height: 400px;
  margin-bottom: 40px;
  padding: 20px;
  border-radius: 8px;

  box-sizing: border-box;
  margin-left: auto;
  margin-right: auto;
}

.chart-title {
  color: #fff;
  margin-bottom: 15px;
  font-size: 16px;
}
</style>


