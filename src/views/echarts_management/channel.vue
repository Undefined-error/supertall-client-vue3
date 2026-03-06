  <template>
     <div>
       <el-form :inline="true" class="chart-query-form">
         <el-form-item label="项目选择">
           <el-select
               v-model="activeId"
               filterable
               clearable
               placeholder="请选择项目"
               style="width: 240px"
               @change="handleProjectChange"
           >
             <el-option
                 v-for="item in projectOptions"
                 :key="item.id"
                 :label="item.name"
                 :value="item.id"
             />
           </el-select>
         </el-form-item>
         <el-form-item>
           <el-button type="primary" icon="Refresh" @click="refreshData">刷新</el-button>
         </el-form-item>
       </el-form>
       <!-- 空数据提示 -->
       <div class="container">


         <div v-for="(channel, index) in channels"
              :key="index"
              class="chart-container"
              :style="{ display: shouldShowChart(index) ? 'block' : 'none' }">
           <div :ref="el => chartRefs[index] = el" class="chart"></div>
         </div>
       </div>
     </div>

  </template>

  <script setup>
  import {ref, onMounted, onBeforeUnmount, reactive, nextTick} from 'vue';
  import * as echarts from 'echarts';
  import {getEchartData} from "@/api/project_management/windvibrate/index.js";
  import {ElMessage} from 'element-plus';
  import {queryList} from "@/api/project/index.js";

  const chartRefs = ref([]);
  const charts = ref([]);
  const activeChannel = ref(null);
  const projectOptions = ref([]);
  const activeId = ref(null);
  const loading = ref(false);
  const channels = ref([
    {name: 'pass1', title: '通道#001'},
    {name: 'pass2', title: '通道#002'},
    {name: 'pass3', title: '通道#003'},
    {name: 'pass4', title: '通道#004'},
    {name: 'pass5', title: '通道#005'},
    {name: 'pass6', title: '通道#006'},
    {name: 'pass7', title: '通道#007'},
    {name: 'pass8', title: '通道#008'},
  ]);

  const chartData = reactive({
    createTime: [],
    pass1: [], pass2: [], pass3: [], pass4: [],
    pass5: [], pass6: [], pass7: [], pass8: [],
  });

  // 初始化图表
  const initChart = (chart, channelName, index) => {
    const option = {
      title: {
        text: `振动-通道${index + 1}`,
        left: 'center',
        textStyle: {
          color: '#FFFFFF',
          fontSize: 14
        },
        top: '1%'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
      },
      grid: {
        left: '3%',
        right: '3%',
        top: '15%',
        bottom: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: true,
        data: chartData.createTime,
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
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: value => value.toFixed(1),
          color: '#fff'
        },
        axisLine: {
          show: false
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: 'rgba(255,255,255,0.1)'
          }
        }
      },
      toolbox: {
        right: "10%",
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
      series: [{
        type: 'line',
        data: chartData[channelName],
        showSymbol: false,
        smooth: true,
        lineStyle: {
          width: 2,
          color: getLineColor(channelName)
        },
        itemStyle: {
          color: getLineColor(channelName)
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: getLineColor(channelName, 0.5)},
            {offset: 1, color: getLineColor(channelName, 0.1)}
          ])
        }
      }]
    };

    chart.setOption(option);
  };

  // 获取通道颜色
  const getLineColor = (channelName, opacity = 1) => {
    const colors = {
      pass1: `rgba(64, 158, 255, ${opacity})`,
      pass2: `rgba(103, 194, 58, ${opacity})`,
      pass3: `rgba(230, 162, 60, ${opacity})`,
      pass4: `rgba(245, 108, 108, ${opacity})`,
      pass5: `rgba(144, 147, 153, ${opacity})`,
      pass6: `rgba(64, 196, 255, ${opacity})`,
      pass7: `rgba(133, 96, 136, ${opacity})`,
      pass8: `rgba(218, 197, 78, ${opacity})`
    };
    return colors[channelName] || `rgba(100, 100, 100, ${opacity})`;
  };

  // 判断是否显示图表
  const shouldShowChart = (index) => {
    return activeChannel.value === null || index === activeChannel.value - 1;
  };

  // 设置Vuplex监听器
  const setupVuplexListener = () => {
    if (window.vuplex) {
      addMessageListener();
    } else {
      window.addEventListener('vuplexready', addMessageListener);
    }
  };

  const addMessageListener = () => {
    window.vuplex.addEventListener('message', event => {
      try {
        const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        console.log('Message received from Unity:', json);

        if (json.type === 'channel') {
          const channelNum = parseInt(json.message);
          if (channelNum >= 1 && channelNum <= 8) {
            activeChannel.value = channelNum;
          } else {
            activeChannel.value = null;
          }
          renderCharts();
        }

        if (json.command === "refresh") {
          refreshData();
        }
      } catch (e) {
        console.error('Error processing Unity message:', e);
      }
    });

    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({status: "ready"}));
    }
  };

  // 获取图表数据
  const fetchChartData = async () => {
    try {
      if (!activeId.value) {
        ElMessage.warning('请先选择项目');
        return false;
      }

      loading.value = true;
      const {data: res} = await getEchartData({projectId: activeId.value}); // 传递项目ID作为参数
      const apiData = res?.[0] || {};

      Object.assign(chartData, {
        createTime: apiData.createTime || [],
        pass1: apiData.pass1 || [],
        pass2: apiData.pass2 || [],
        pass3: apiData.pass3 || [],
        pass4: apiData.pass4 || [],
        pass5: apiData.pass5 || [],
        pass6: apiData.pass6 || [],
        pass7: apiData.pass7 || [],
        pass8: apiData.pass8 || []
      });

      return true;
    } catch (error) {
      console.error('数据获取失败:', error);
      ElMessage.error('振动数据加载失败');
      return false;
    } finally {
      loading.value = false;
    }
  };

  // 渲染图表
  const renderCharts = async () => {
    const success = await fetchChartData();
    if (!success) return;

    await nextTick();

    channels.value.forEach((channel, index) => {
      if (!chartRefs.value[index]) return;

      let chart = charts.value[index];
      if (!chart) {
        chart = echarts.init(chartRefs.value[index]);
        charts.value[index] = chart;
        window.addEventListener('resize', () => chart.resize());
      }

      initChart(chart, channel.name, index);
    });
  };

  // 项目变更处理
  const handleProjectChange = () => {
    if (activeId.value) {
      renderCharts();
    } else {
      // 清空图表数据
      Object.assign(chartData, {
        createTime: [],
        pass1: [], pass2: [], pass3: [], pass4: [],
        pass5: [], pass6: [], pass7: [], pass8: []
      });
    }
  };

  // 刷新数据
  const refreshData = () => {
    if (!activeId.value) {
      ElMessage.warning('请先选择项目');
      return;
    }
    renderCharts();
  };

  // 获取项目列表
  const fetchProjectOptions = async () => {
    try {
      const response = await queryList();
      if (response.code === 200 && response.data?.records) {
        projectOptions.value = response.data.records.map(item => ({
          id: item.id,
          name: item.name,
        }));

        // 默认选择第一个项目
        if (projectOptions.value.length > 0) {
          activeId.value = projectOptions.value[0].id;
          // 自动加载第一个项目的数据
          await renderCharts();
        }
      }
    } catch (error) {
      console.error("Error fetching project options:", error);
      ElMessage.error('项目列表加载失败');
    }
  };

  onMounted(async () => {
    setupVuplexListener();
    await fetchProjectOptions();
  });

  onBeforeUnmount(() => {
    if (window.vuplex) {
      window.vuplex.removeEventListener('message', addMessageListener);
    }
    charts.value.forEach(chart => chart && chart.dispose());
  });
  </script>

  <style scoped lang="scss">
.chart-query-form{
  margin: 20px 10px 20px 20px;
}
  .container {
    display: flex;
    width: 90%;
    height: auto;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    margin: auto;
    gap: 20px;
    padding: 20px;

    .chart-container {
      background-color: rgb(41, 45, 48);
      width: 100%;
      height: 300px;
      border-radius: 10px;
      margin: auto;
      gap: 20px;

      .chart {
        width: 100%;
        height: 100%;
      }
    }
  }
  </style>