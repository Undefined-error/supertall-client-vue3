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
import {onMounted, onBeforeUnmount, ref} from 'vue'
import * as echarts from 'echarts';

let chartInstance = ref(null)
import {listFrequency} from "@/api/project_management/safety/index.js";
// 模拟数据
const projects = ref([]);
const chartRefs = ref([]);
// 修改后 (声明为响应式数组)
const chartInstances = ref([]);

const loading = ref(false);

const initChart = (dom, projectData) => {  // 修改为接收项目数据
  const option = {
    title: {
      text: projectData.projectName,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',  // 修改标题颜色
        fontSize: 14
      },
      top: '1%'
    },
    tooltip: {
      name: '倾斜量',
      trigger: 'axis',
      axisPointer: {type: 'shadow'},
      // backgroundColor: 'rgba(0,0,0,0.7)',
    },
    xAxis: {
      type: 'category',
      data: projectData.createTime.map(t => t.split(' ')[0]), // 取日期部分
      axisLine: {lineStyle: {color: '#fff'}},
      axisLabel: {color: '#fff'}
    },
    yAxis: [
      {
        name: '倾斜量',
        type: 'value',
        axisLabel: {color: '#fff'},
        splitLine: {lineStyle: {color: '#666'}}
      },
      {
        name: '变化趋势(%)',
        type: 'value',
        axisLabel: {color: '#fff'},
        splitLine: {show: false}
      }
    ],
    toolbox: {
      right:"10%",
      top:"2%",
      // iconStyle: {
      //   borderColor: '#fff'
      // },
      feature: {
        dataZoom: {
          yAxisIndex: 'none'
        },
        // restore: {},
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      }
    },
    series: [
      {
        name: '倾斜量',
        type: 'bar',
        data: projectData.inclination, // 柱状图数据
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: 'rgba(7,229,229,0.7)'},
            {offset: 1, color: 'rgba(4,100,100,0.7)'}
          ]),
          borderRadius: [5, 5, 0, 0]
        }
      },
      {
        name: '当前倾斜',
        type: 'line',
        data: projectData.inclination, // 第一条折线
        symbol: 'circle',
        showSymbol: false,
        symbolSize: 8, // 点的大小
        itemStyle: {color: '#ffd700'},
        lineStyle: {width: 3}
      },
      {
        name: '倾斜限值',
        type: 'line',
        // yAxisIndex: 1,
        data: projectData.inclinationLimit, // 第二条折线
        symbol: 'circle',
        showSymbol: false,
        symbolSize: 8,
        itemStyle: {color: '#ff0000'},
        lineStyle: {
          width: 2,
        }
      }
    ],
    grid: {
      top: 100,
      bottom: '5%',  // 改为百分比布局
      containLabel: true
    },
    legend: {
      data: ['倾斜量', '当前倾斜', '倾斜限值'],
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      textStyle: {color: '#fff'},
      bottom: '0%',    // 距离底部5%
      left: 'center'   // 保持水平居中
    },
  }
  const chart = echarts.init(dom);

  // 新增防模糊配置
  chart.setOption({
    ...option,
    // animation: false // 关闭初始动画
  }, true); // true表示不合并配置

  // // 添加窗口resize监听
  // const resizeHandler = () => chart.resize({animation: {duration: 300}});
  // window.addEventListener('resize', resizeHandler);
  //
  // // 在实例上保存清理方法
  // chart.cleanup = () => {
  //   window.removeEventListener('resize', resizeHandler);
  //   chart.dispose();
  // };

  // chart.setOption(option);
  return chart;
}

const lodaDatas = async () => {
  loading.value = true;
  try {
    const res = await listFrequency(1);
    await nextTick();
    if (res.code === 200) {
      // 过滤数据
      projects.value = res.data.filter(project =>
          project.projectId === "1902610188070813696" ||
          project.projectId === 1902610188070813696
      )
      await nextTick();

      // 修改后 (正确存储实例并返回)
      chartInstances.value = projects.value.map((project, index) => {
        return initChart(chartRefs.value[index], project);
      });

      await nextTick(() => {
        window.addEventListener('resize', () => {
          chartInstances.forEach(instance => instance.resize());
        });

      });

      loading.value = false;
    }
  } catch (error) {
    console.error("获取数据失败")
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await lodaDatas()
})

// In unmount hook
// 修改后 (使用ref.value遍历并正确清理)
onBeforeUnmount(() => {
  chartInstances.value.forEach(instance => instance.dispose());
  window.removeEventListener('resize', () => {
  });
});
</script>
<style scoped>
.container{

}
.chart-container {
 /**background-color: black; */
  width: 443px;
  height: 600px;
  margin-bottom: 40px;
  border-radius: 8px;
  box-sizing: border-box;
}

.chart-title {
  color: #fff;
  margin-bottom: 15px;
  font-size: 16px;
}
</style>


