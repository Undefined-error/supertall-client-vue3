<template>
  <div class="box-container" v-loading="loading">

    <!-- 第一个图表 -->
    <div
        v-for="(project, index) in projects"
        :key="project.projectId"
        :ref="el => chartRefs[index] = el"
        class="chart-container"
    ></div>

    <!-- 第二个图表 -->
    <div
        v-for="(project, index) in projects1"
        :key="project.projectId + '-1'"
        :ref="el => chartRefs1[index] = el"
        class="chart-container1"
    ></div>

    <!-- 第三个图表 -->
    <div
        v-for="(project, index) in projects2"
        :key="project.projectId + '-2'"
        :ref="el => chartRefs2[index] = el"
        class="chart-container2"
    ></div>
  </div>
</template>

<script setup>
import {ref, onMounted, onUnmounted, nextTick} from 'vue';
import * as echarts from 'echarts';
import {getServiceVibrationModeEcharts} from "@/api/mode/index.js";
import {ElLoading} from 'element-plus';
// 在现有响应式变量后添加
const loading = ref(false);
// 在响应式引用部分添加缺失的 ref
const chartRefs = ref([]);
const chartRefs1 = ref([]);  // 新增第二个图表的引用
const chartRefs2 = ref([]);  // 新增第三个图表的引用
const projects = ref([]);
const projects1 = ref([]);
const projects2 = ref([]);
let chartInstances = [];
let chartInstances1 = [];
let chartInstances2 = [];

//第一个
const initChart = (dom, projectData) => {
  const option = {
    title: {
      text: "Ⅰ阶振型",  // 动态标题
      textStyle: {color: '#fff', fontSize: 15, fontWeight: 'bold'},  // 标题样式
      left: 'center',  // 水平居中
    },
    legend: {
      data: ['竣工', '去除桅杆'],
      textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      top: '5%',
      left: 'center'
    },
    tooltip: { // 配置提示框
      trigger: 'axis',
      axisPointer: {type: 'shadow'},

    },
    grid: {
      top: '15%',  // 距离顶部20%
      left: '3%',
      right: '4%',
      bottom: '10%',  // 增加底部间距
      containLabel: true
    },

    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: projectData.floor, // 取时间部分（时分秒）
      axisLabel: {
        color: '#fff',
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


    yAxis: [
      {
        type: 'value',
        axisLabel: {color: '#fff'},
        axisTick: {
          lineStyle: {
            type: 'dashed',//
            color: '#fff'  // 保持与轴线颜色一致
          }
        },
        splitLine: {
          lineStyle: {
            // type: 'dashed',  // 虚线
            color: 'rgba(255,255,255,0.1)'
          }
        }
      }],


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
    toolbox: {
      right:"10%",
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
    series: [
      {
        name: '竣工',
        type: 'line',
        showSymbol: false, // 不显示数据点
        data: projectData?.beCompleted || [],
        smooth: true, // 平滑曲线

        itemStyle: {
          color: 'rgba(7,229,229,0.7)',
        }
      },
      {
        name: '去除桅杆',
        type: 'line',
        smooth: true, // 平滑曲线
        // symbol: 'circle', // 数据点形状
        showSymbol: false, // 不显示数据点
        data: projectData?.removeMast || [],
        itemStyle: {
          color: 'rgb(232,105,37)',
          // borderRadius: [5, 5, 0, 0]
        }
      },

    ],
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
};

const initChart1 = (dom, projectData) => {
  const option = {
    title: {
      text: "Ⅱ阶振型",  // 动态标题
      textStyle: {color: '#fff', fontSize: 15, fontWeight: 'bold'},  // 标题样式
      left: 'center',  // 水平居中
    },
    legend: {
      data: ['竣工', '去除桅杆'],
      textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      top: '5%',
      left: 'center'
    },
    tooltip: { // 配置提示框
      trigger: 'axis',
      axisPointer: {type: 'shadow'},
    },
    grid: {
      top: '15%',  // 距离顶部20%
      left: '3%',
      right: '4%',
      bottom: '10%',  // 增加底部间距
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: projectData.floor, // 取时间部分（时分秒）
      axisLabel: {
        color: '#fff',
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
    // initChart1的yAxis修改
    yAxis: [
      {
        type: 'value',
        axisLabel: {color: '#fff'},
        axisTick: {
          lineStyle: {
            type: 'dashed',//
            color: '#fff'  // 保持与轴线颜色一致
          }
        },
        splitLine: {
          lineStyle: {
            // type: 'dashed',  // 虚线
            color: 'rgba(255,255,255,0.1)'
          }
        }
      }],
    toolbox: {
      right:"10%",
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
    series: [
      {
        name: '竣工',
        type: 'line',
        showSymbol: false, // 不显示数据点
        data: projectData?.beCompleted || [],
        smooth: true, // 平滑曲线

        itemStyle: {
          color: 'rgba(7,229,229,0.7)',
        }
      },
      {
        name: '去除桅杆',
        type: 'line',
        smooth: true, // 平滑曲线
        // symbol: 'circle', // 数据点形状
        showSymbol: false, // 不显示数据点
        data: projectData?.removeMast || [],
        itemStyle: {
          color: 'rgb(232,105,37)',
          // borderRadius: [5, 5, 0, 0]
        }
      },

    ],
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
};

const initChart2 = (dom, projectData) => {
  const option = {
    title: {
      text: "Ⅲ阶振型",  // 动态标题
      textStyle: {color: '#fff', fontSize: 15, fontWeight: 'bold'},  // 标题样式
      left: 'center',  // 水平居中
    },
    legend: {
      data: ['竣工', '去除桅杆'],
      textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      top: '5%',
      left: 'center'

    },
    tooltip: { // 配置提示框
      trigger: 'axis',
      axisPointer: {type: 'shadow'},
    },
    grid: {
      top: '15%',  // 距离顶部20%
      left: '3%',
      right: '4%',
      bottom: '10%',  // 增加底部间距
      containLabel: true
    },

    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: projectData.floor, // 取时间部分（时分秒）
      axisLabel: {
        color: '#fff',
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
    // initChart2的yAxis修改
    yAxis: [
      {
        type: 'value',
        axisLabel: {color: '#fff'},
        axisTick: {
          lineStyle: {
            type: 'dashed',//
            color: '#fff'  // 保持与轴线颜色一致
          }
        },
        splitLine: {
          lineStyle: {
            // type: 'dashed',  // 虚线
            color: 'rgba(255,255,255,0.1)'
          }
        }
      }],
    // 在三个initChart函数中找到dataZoom配置部分，统一修改为：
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
    toolbox: {
      right:"10%",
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
    series: [
      {
        name: '竣工',
        type: 'line',
        showSymbol: false, // 不显示数据点
        data: projectData?.beCompleted || [],
        smooth: true, // 平滑曲线
        itemStyle: {
          color: 'rgba(7,229,229,0.7)',
        }
      },

      {
        name: '去除桅杆',
        type: 'line',
        smooth: true, // 平滑曲线
        // symbol: 'circle', // 数据点形状
        showSymbol:false, //不显示数据点
        data: projectData?.removeMast || [],
        itemStyle: {
          color: 'rgb(232,105,37)',
          // borderRadius: [5, 5, 0, 0]
        }
      },

    ],
  };

  const chart = echarts.init(dom);
  chart.setOption(option);
  return chart;
};


onMounted(async () => {
  loading.value = true;
  try {
    const res = await getServiceVibrationModeEcharts();
    if (res.code === 200) {
      // 分配三个项目数据（根据实际接口数据结构调整）
      projects.value = res.data.slice(0, 1);  // 第一个图表数据
      projects1.value = res.data.slice(1, 2); // 第二个图表数据
      projects2.value = res.data.slice(2, 3); // 第三个图表数据

      // console.log(projects2)
      await nextTick();
      // 修正初始化逻辑，使用对应的ref数组
      chartInstances = projects.value.map((project, index) => {
        return initChart(chartRefs.value[index], project);
      });
      chartInstances1 = projects1.value.map((project, index) => {
        return initChart1(chartRefs1.value[index], project); // 使用chartRefs1
      });
      chartInstances2 = projects2.value.map((project, index) => {
        return initChart2(chartRefs2.value[index], project);
      });

      await nextTick(() => {
        window.addEventListener('resize', () => {
          chartInstances.forEach(instance => instance.resize());
          chartInstances1.forEach(instance => instance.resize());
          chartInstances2.forEach(instance => instance.resize());
        });
        loading.value = false;
      });
    }
  } catch (error) {
    console.error('获取振动模态数据失败:', error);
  } finally {
    loading.value = false;
  }
});

// 修正卸载逻辑
onUnmounted(() => {
  [chartInstances, chartInstances1, chartInstances2].forEach(instances => {
    instances.forEach(instance => {
      instance.dispose();
      window.removeEventListener('resize', instance.resize);
    });
  });
});
</script>

<style scoped>
.box-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: auto;
  margin: 20px;
  gap: 20px;
}

.chart-container {
  width: 500px;
  height: 650px;
  border-radius: 8px;
  background-color: rgb(41, 45, 48);
  box-sizing: border-box;
}

.chart-container1 {
  width: 500px;
  height: 650px;
  border-radius: 8px;
  box-sizing: border-box;
  background-color: rgb(41, 45, 48);
}

.chart-container2 {
  width: 500px;
  height: 650px;
  border-radius: 8px;
  box-sizing: border-box;
  background-color: rgb(41, 45, 48);
}


</style>
