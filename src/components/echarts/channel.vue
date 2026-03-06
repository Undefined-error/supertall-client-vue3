<template>
  <div class="container">
    <CustomScrollBar>
      <div v-for="(channel, index) in channels" :key="index" class="chart-wrapper"
           :style="{ display: shouldShowChart(index) ? 'block' : 'none' }">
        <div :ref="el => chartRefs[index] = el" class="chart-container"></div>
      </div>
    </CustomScrollBar>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, reactive, nextTick } from 'vue';
import * as echarts from 'echarts';
import { getEchartData } from "@/api/project_management/windvibrate/index.js";
import { ElMessage } from 'element-plus';
import CustomScrollBar from '@/components/CustomScrollBar'
import { useRoute } from 'vue-router'
const route = useRoute()
const chartRefs = ref([]);
const charts = ref([]);
const activeChannel = ref(null);
const currentProjectId = ref("");
const channels = ref([
  { name: 'pass1', title: '通道#001' },
  { name: 'pass2', title: '通道#002' },
  { name: 'pass3', title: '通道#003' },
  { name: 'pass4', title: '通道#004' },
  { name: 'pass5', title: '通道#005' },
  { name: 'pass6', title: '通道#006' },
  { name: 'pass7', title: '通道#007' },
  { name: 'pass8', title: '通道#008' },
  { name: 'pass9', title: '通道#009' },
  { name: 'pass10', title: '通道#010' },
  { name: 'pass11', title: '通道#011' },
  { name: 'pass12', title: '通道#012' },
  { name: 'pass13', title: '通道#013' },
  { name: 'pass14', title: '通道#014' },
  { name: 'pass15', title: '通道#015' },
  { name: 'pass16', title: '通道#016' },
]);

const data = reactive({
  createTime: [],
  pass1: [], pass2: [], pass3: [], pass4: [],
  pass5: [], pass6: [], pass7: [], pass8: [],
  pass9: [], pass10: [], pass11: [], pass12: [],
  pass13: [], pass14: [], pass15: [], pass16: [],
});


const initChart = (chart, channelName, channelTitle, index) => {
  let titleText = `振动-通道`
  if(activeChannel.value){
    titleText += activeChannel.value
  }else{
    titleText += index+1
  }
  const option = {
    title: {
      text: titleText,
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
      data: data.createTime,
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
      name: channelTitle,
      type: 'line',
      data: data[channelName],
      smooth: true,
      showSymbol: false,
      lineStyle: {
        width: 2,
        color: getLineColor(channelName)
      },
      itemStyle: {
        color: getLineColor(channelName)
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: getLineColor(channelName, 0.5) },
          { offset: 1, color: getLineColor(channelName, 0.1) }
        ])
      }
    }]
  };

  chart.setOption(option);
};

// Get color for each channel
const getLineColor = (channelName, opacity = 1) => {
  const colors = {
    pass1: `rgba(64, 158, 255, ${opacity})`, // 亮蓝
    pass2: `rgba(103, 194, 58, ${opacity})`,  // 鲜绿
    pass3: `rgba(230, 162, 60, ${opacity})`,  // 暖橙
    pass4: `rgba(245, 108, 108, ${opacity})`, // 珊瑚红
    pass5: `rgba(144, 147, 153, ${opacity})`, // 浅灰
    pass6: `rgba(64, 196, 255, ${opacity})`,  // 天蓝
    pass7: `rgba(133, 96, 136, ${opacity})`,  // 紫褐
    pass8: `rgba(218, 197, 78, ${opacity})`,  // 鹅黄
    pass9: `rgba(22, 163, 74, ${opacity})`,    // 深绿（区别于鲜绿）
    pass10: `rgba(192, 38, 211, ${opacity})`,  // 深紫（区别于紫褐/淡紫）
    pass11: `rgba(239, 68, 68, ${opacity})`,   // 深红（区别于珊瑚红）
    pass12: `rgba(59, 130, 246, ${opacity})`,  // 宝蓝（区别于亮蓝/天蓝）
    pass13: `rgba(249, 115, 22, ${opacity})`,  // 深橙（区别于暖橙/橙黄）
    pass14: `rgba(107, 114, 128, ${opacity})`, // 深灰（区别于浅灰）
    pass15: `rgba(251, 113, 133, ${opacity})`, // 浅粉（全新色调）
    pass16: `rgba(34, 197, 94, ${opacity})`,   // 翠绿（区别于鲜绿/薄荷绿）
  };
  return colors[channelName] || `rgba(100, 100, 100, ${opacity})`;
};

const shouldShowChart = (index) => {
  if (activeChannel.value === null) {
    return true;
  }
  return index === activeChannel.value - 1;
};


const setupVuplexListener = () => {
  if (window.vuplex) {
    initializeVuplex()
  } else {
    window.addEventListener('vuplexready', initializeVuplex);
  }
};

const initializeVuplex = () => {
  if (!window.vuplex) {
    console.error("window.vuplex is not available!");
    return;
  }

  // 添加消息监听器
  window.vuplex.addEventListener('message', addMessageListener);

  // 发送初始化完成消息
  sendUnityResponse({
    type: 'channel',
    status: "init",
    projectId: currentProjectId.value,
    timestamp: new Date().toISOString()
  });
};

const sendUnityResponse = (data) => {
  if (!window.vuplex) {
    console.warn('Vuplex not available, cannot send message:', data);
    return;
  }

  const message = {
    ...data
  };

  window.vuplex.postMessage(JSON.stringify(message));
};

function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      // Handle channel selection message
      if (json.type === 'channel') {
        // 获取projectId
        currentProjectId.value = json.projectId;

        // 处理channelNum
        if (json.channelNum !== undefined) {
          const channelNum = parseInt(json.channelNum);
          if (channelNum&&!isNaN(channelNum)) {
            activeChannel.value = channelNum;
          } else {
            activeChannel.value = null; // 无效的channelNum，显示全部
          }
        } else {
          activeChannel.value = null; // 没有channelNum，显示全部
        }

        renderCharts(); // 重新渲染图表
        // 处理完成后发送完成通知
        // sendUnityResponse({
        //   type: 'channel',
        //   originalMessage: json,
        //   status: "complete",
        // });
      }

      if (json.command === "refresh") {
        renderCharts();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

}

const getChannelData = async ()=>{
  const params = currentProjectId.value ? { projectId: currentProjectId.value } : {};
  const { data: res } = await getEchartData(params);
  const apiData = res?.[0] || {};
  Object.assign(data, {
    createTime: (apiData.createTime || []).map(t => {
      // 如果是 "YYYY-MM-DD HH:mm:ss"
      if (typeof t === 'string') {
        const parts = t.split(" ");
        if (parts[1]) {
          return parts[1].slice(0, 5); // 取 "HH:mm"
        }
      }
      return t;
    }),
    pass1: apiData.pass1 || [],
    pass2: apiData.pass2 || [],
    pass3: apiData.pass3 || [],
    pass4: apiData.pass4 || [],
    pass5: apiData.pass5 || [],
    pass6: apiData.pass6 || [],
    pass7: apiData.pass7 || [],
    pass8: apiData.pass8 || [],
    pass9: apiData.pass9 || [],
    pass10: apiData.pass10 || [],
    pass11: apiData.pass11 || [],
    pass12: apiData.pass12 || [],
    pass13: apiData.pass13 || [],
    pass14: apiData.pass14 || [],
    pass15: apiData.pass15 || [],
    pass16: apiData.pass16 || [],
  });
}
// Render all charts
const renderCharts = async () => {
  try {
    // 使用currentProjectId获取数据
    if(!activeChannel.value){
      await getChannelData()
      await nextTick();
    }


    channels.value.forEach((channel, index) => {
      if (!chartRefs.value[index]) return;

      let chart = charts.value[index];
      if (!chart) {
        chart = echarts.init(chartRefs.value[index]);
        charts.value[index] = chart;
        window.addEventListener('resize', () => chart.resize());
      }

      initChart(chart, channel.name, channel.title, index);
    });

  } catch (error) {
    console.error('数据获取失败:', error);
    ElMessage.error('振动数据加载失败');
  }
};

onMounted(async() => {
  currentProjectId.value = route.query?.projectId??""
  setupVuplexListener();
  if(currentProjectId.value){
    await renderCharts();
  }
});

onBeforeUnmount(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
  charts.value.forEach(chart => chart && chart.dispose());
});
</script>

<style scoped lang="scss">
.container{
  width: 443px;
  overflow: hidden;
  /* 限制容器高度才会出现滚动（根据需求调整，也可保留auto但需内容足够长） */
  &:deep(.custom-scroll-container){
    padding-right: 24px;
  }
}

.charts-container {
  display: grid;
  gap: 20px;
  //background: #0a192f;


}



.chart-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 250px;
  width: 443px;
}

.chart-container {
  width: 100%;
  height: 100%;
  border-radius: 4px;
}
</style>