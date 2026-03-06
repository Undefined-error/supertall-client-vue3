<template>
  <div class="block text-center">
    <div class="carousel-wrapper" v-loading="loading">
      <el-carousel
          height="820px"
          direction="vertical"
          :autoplay="true"
          :interval="5000"
          trigger="click"
          v-if="devicesData.length > 0"
      >
        <el-carousel-item
            v-for="(item, index) in devicesData"
            :key="index"
            class="carousel-item"
        >
          <div
              :ref="el => chartRefs[index] = el"
              class="chart-item1"
          ></div>
          <div
              :ref="el => chartRefs2[index] = el"
              class="chart-item2"
          ></div>
        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount} from 'vue';
import {ElLoading} from 'element-plus'; // 新增Loading组件
import * as echarts from 'echarts';
import {getServiceabilityEcharts} from "@/api/project_management/serviceability/index.js"


// 使用组合式API定义props
const props = defineProps({
  id: {
    type: String,
    default: ''
  },
});

const chartRefs = ref([]);
const chartRefs2 = ref([]);
const chartInstances = ref([]);
const devicesData = ref([]);
let timer = null;
const loading = ref(false);

// 初始化图表配置
// 在initChart和initChart2函数中添加以下事件监听
const initChart = (dom, projectData, index) => {
  const option = {
    title: {
      text: projectData.typeName,  // 项目名称,
      left: 'center',
      // top: '1%',  // 距离顶部20%
      textStyle: {
        color: '#FFFFFF',  // 修改标题文字颜色
        fontSize: 15,  // 调整标题文字大小
      }
    },
    legend: {
      data: ['x-dir修正前', 'x-dir修正后'],  // 修改图例名称
      // top: 'bottom',
      textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      top: '5%',
      left: '0%'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#fff'
        }
      }
    },
    toolbox: {
      show: true,
      feature: {
        dataZoom: {
          yAxisIndex: 'none',
          title: {
            zoom: '区域缩放',
            back: '区域还原',
            fontSize: 10  // 添加字体大小
          }
        },
        restore: {
          title: {
            title: '刷新',
            fontSize: 10  // 统一字体大小
          }
        },
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      },
      right: 30,
      top: 15,
    },
    dataZoom: [
      {
        type: 'slider',
        orient: 'vertical',
        show: true,
        left: '3%',
        width: 15,
        zoomOnMouseWheel: false,
        moveOnMouseMove: true,
        moveOnMouseWheel: true,
        textStyle: {
          color: '#fff',
          fontSize: 10
        },
        handleStyle: {
          color: '#409EFF',
          borderColor: '#fff'
        }
      },
      {
        type: 'inside',
        orient: 'vertical',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        zoomLock: false
      }
    ],
    yAxis:
        [
          {
            type: 'category',
            // name:"层",
            data: projectData?.floor || [],  // 使用projectData中的dat
            axisLabel: {
              color: '#FFFFFF',
              // rotate: 0,  // 强制水平显示
              align: 'right',  // 标签右对齐
              // margin: 5,  // 增加间距
              // verticalAlign: 'middle'  // 垂直居中
            },
            axisTick: {
              alignWithLabel: true  // 刻度与标签对齐
            }
          },
          //   {
          //   type: 'category',
          //   name:"x-dir",
          //   data: projectData?.floor || [],  // 使用projectData中的dat
          //   axisLabel: {
          //     color: '#FFFFFF',
          //     // rotate: 0,  // 强制水平显示
          //   }
          // }
        ],
    xAxis: {
      type: 'value',
      name: projectData.type === 2 ? '亿' : '',
      axisLabel: {
        color: '#FFFFFF',
        rotate: 325,
        formatter: function(value) {
          // 添加条件判断，仅在type=2时添加单位
          return projectData.type === 2 ? `${value}亿` : value;
        }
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
        name: 'x-dir修正前',
        data: projectData?.agoXdir || [],
        type: 'line',
        smooth: true,
        showSymbol: false, //不显示数据点
        itemStyle: {
          color: '#67C23A'
        },
      },
      {
        name: 'x-dir修正后',
        data: projectData?.afterXdir || [],
        type: 'line',
        smooth: true,
        showSymbol: false, //不显示数据点
        itemStyle: {
          color: '#409EFF'
        }
      },
    ],
    grid: {
      top: '15%',  // 距离顶部20%
      left: '12%',
      right: '17%',
      bottom: '10%',  // 增加底部间距容纳工具栏（原为14%）
      containLabel: true
    }
  };
  const chart = echarts.init(dom);
  // 新增防模糊配置
  chart.setOption({
    ...option,
    // animation: false // 关闭初始动画
  }, true); // true表示不合并配置

  // 添加窗口resize监听
  const resizeHandler = () => chart.resize({animation: {duration: 300}});
  window.addEventListener('resize', resizeHandler);

  // 在实例上保存清理方法
  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };
  //
  // chart.on('datazoom', (params) => {
  //   const { start, end } = params;
  //   const targetChart = chartInstances.value[index][1]; // 获取对应的第二个图表
  //   if(targetChart && !targetChart._updating) {
  //     targetChart.dispatchAction({
  //       type: 'dataZoom',
  //       start,
  //       end
  //     });
  //   }
  // });
  return chart;
};

const initChart2 = (dom, projectData, index) => {
  const option = {
    legend: {
      data: ['x-变化率',],  // 修改图例名称
      textStyle: {color: '#fff', fontSize: 10, fontWeight: 'bold'},
      icon: 'circle',  // 新增图标类型
      itemWidth: 15,    // 设置图标宽度
      itemHeight: 15,   // 设置图标高度
      top: '5%',
      left: '0%'
    },
    tooltip: {
      trigger: 'axis',
    },
    toolbox: {
      show: true,
      feature: {
        dataZoom: {
          yAxisIndex: 'none',
          title: {
            zoom: '区域缩放',
            back: '区域还原',
            fontSize: 10  // 添加字体大小
          }
        },
        restore: {
          title: {
            title: '刷新',
            fontSize: 10  // 统一字体大小
          }
        },
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      },
      right: 30,
      top: 15,
    },
    dataZoom: [
      {
        type: 'slider',
        orient: 'vertical',
        show: true,
        left: '3%',
        width: 15,
        zoomOnMouseWheel: false,
        moveOnMouseMove: true,
        moveOnMouseWheel: true,
        textStyle: {
          color: '#fff',
          fontSize: 10
        },
        handleStyle: {
          color: '#409EFF',
          borderColor: '#fff'
        }
      },
      {
        type: 'inside',
        orient: 'vertical',
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
        zoomLock: false
      }
    ],
    xAxis: {
      type: 'value', // 改为数值型
      axisLabel: {
        color: '#FFFFFF',
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    },

    yAxis:
        [
          {
            type: 'category',
            // name:"层",
            data: projectData?.floor || [],  // 使用projectData中的dat
            axisLabel: {
              color: '#FFFFFF',
              // rotate: 0,  // 强制水平显示
              align: 'right',  // 标签右对齐
              // margin: 5,  // 增加间距
              // verticalAlign: 'middle'  // 垂直居中
            },
            axisTick: {
              alignWithLabel: true  // 刻度与标签对齐
            },

          },
          //   {
          //   type: 'category',
          //   name:"x-dir",
          //   data: projectData?.floor || [],  // 使用projectData中的dat
          //   axisLabel: {
          //     color: '#FFFFFF',
          //     // rotate: 0,  // 强制水平显示
          //   }
          // }
        ],
    series: [
      {
        name: 'x-变化率',
        data: projectData?.xrate || [],
        type: 'line',
        smooth: true,
        showSymbol: false, //不显示数据点
        itemStyle: {
          color: 'red'
        },
      },
    ],
    grid: {
      // top: '59%',  // 距离顶部20%
      left: '12%',
      right: '15%',
      bottom: '10%',  // 增加底部间距容纳工具栏（原为14%）
      containLabel: true
    }

  };
  const chart = echarts.init(dom);

  // 新增防模糊配置
  chart.setOption({
    ...option,
    // animation: false // 关闭初始动画
  }, true); // true表示不合并配置

  // 添加窗口resize监听
  const resizeHandler = () => chart.resize({animation: {duration: 300}});
  window.addEventListener('resize', resizeHandler);

  // 在实例上保存清理方法
  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  // chart.on('datazoom', (params) => {
  //   const { start, end } = params;
  //   const targetChart = chartInstances.value[index][0]; // 获取对应的第一个图表
  //   if(targetChart && !targetChart._updating) {
  //     targetChart._updating = true;
  //     targetChart.dispatchAction({
  //       type: 'dataZoom',
  //       start,
  //       end
  //     });
  //     setTimeout(() => targetChart._updating = false, 100);
  //   }
  // });

  return chart;
};

// 2、根据项目id获取项目详情
const getInclinometerData = async () => {
  loading.value = true;
  try {
    const {data: response} = await getServiceabilityEcharts();
    // 修改后的数据处理逻辑
    //  const processedData = response.map(item => ({
    //     ...item,
    //     afterXdir: item.type === 2 ? item.afterXdir.map(v => `${v}亿`) : item.afterXdir,
    //     agoXdir: item.type === 2 ? item.agoXdir.map(v => `${v}亿`) : item.agoXdir
    //   }));
    devicesData.value = response;
    await nextTick();
    // // 直接初始化图表
    // chartInstances.value = devicesData.value.map((project, index) => {
    //   return initChart(chartRefs.value[index], project, index);
    // });

    chartInstances.value = devicesData.value.map((project, index) => {
      const chart1 = initChart(chartRefs.value[index], project, index);
      const chart2 = initChart2(chartRefs2.value[index], project, index);
      return [chart1, chart2];
    });
    loading.value = false;

  } catch (error) {
    console.error('获取倾角仪数据失败:', error);
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await nextTick(); // 等待activeId更新
  await getInclinometerData() // 2、根据项目id获取项目详情
});

onBeforeUnmount(() => {
  clearInterval(timer);
  // 展平二维数组并销毁所有图表实例
  chartInstances.value.flat().forEach(instance => {
    if (instance && typeof instance.dispose === 'function') {
      instance.dispose();
    }
  });
  chartInstances.value = [];
});

</script>


<style scoped lang="scss">
.block {
  display: flex;
  // flex-direction: column;
  width: 430px;
  // padding: 10px;


  .chart-item1 {
    width: 400px;
    height: 400px; /* 原为400px，增加高度容纳工具栏 */
    //background-color: black;

  }
  .chart-item2 {
    width: 400px;
    height: 390px; /* 原为400px，增加高度容纳工具栏 */
    //background-color: black;
    //margin-top: 10px;
  }
}

.demonstration {
  color: var(--el-text-color-secondary);
  margin-bottom: 20px;
}

:deep(.el-carousel) {
  width: 440px;
  margin: 0 auto;

  .el-carousel__item {
    padding: 20px;

    h3 {
      color: #475669;
      opacity: 0.75;
      line-height: 200px;
      margin: 0;
      text-align: center;
    }
  }

  .el-carousel__indicators {
    right: 30px;
    left: auto;

    button {
      background-color: var(--el-color-primary);
    }
  }
}

.date-pickers {
  display: flex;
  gap: 10px;
}

.el-select {
  width: 300px;
}
</style>


<style scoped>
.carousel-wrapper {
  position: relative;
  min-height: 800px;
}
</style>
