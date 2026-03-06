<template>
  <div class="list_container" :class="`${max_list_width}`">
    <div class="item_container">
      <CustomHeader title="承载力" />
      <div :class="`${max_list_width?'echart_list_w400':'echart_list'}`">
        <div class="echart_item" v-for="(item,index) in chartOptionsList.slice(0,sliceNum)">
          <EchartBase
              :options="item"
              :legendTitle="`${item.legendTitle}`" />
        </div>
      </div>
    </div>
    <!--    <el-button @click="handleBtn">切换</el-button>-->
  </div>
</template>

<script setup>
import { ref, onMounted ,onUnmounted,nextTick} from "vue";
import CustomHeader from '@/components/CustomHeader'
import EchartBase from "@/components/EchartBase";
import {frameBeam, frameColumn, shearWall, supportTruss} from "@/echartOptions/Bearing/index.js";
const msgData = ref({ type: "channel", projectId: "1889510869507768320" });
const max_list_width = ref('max_list_width');
const sliceNum = ref(1)
const chartRefs  = ref([])
const chartOptions = {
  tooltip: { trigger: "axis" },
  xAxis: { type: "category",
    axisLabel: { color: "#fff" }, // ✅ X轴文字
    axisTick: { show: false }, // ✅ 去除刻度线
    axisLine: {
      lineStyle: {
        color: "#fff",
      },
    },
    data: ["Mon", "Tue", "Wed", "Thu", "Fri"] },
  yAxis: { type: "value",
    axisLabel: { color: "#fff" }, // ✅ Y轴文字
    splitLine: {
      show: true,
      lineStyle: {
        color: "#fff" ,
        type: "dashed", // ✅ 分割线虚线
      },
    },
  },
  series: [
    {
      name: "温度",
      type: "line",
      data: [10, 15, 20, 25, 30],
      itemStyle: { color: "#5470C6" },
    },
    {
      name: "湿度",
      type: "line",
      data: [50, 55, 60, 62, 65],
      itemStyle: { color: "#91CC75" },
    },
  ],
};
const projectId = ref('') //当前项目id
const chartOptionsList = [
  shearWall,
  frameColumn,
  frameBeam,
  supportTruss
]


//监听unity展开事件
const handleSide = (status)=>{
  if(status==='sideOpen'||status==='sideClose'){
    max_list_width.value = status==='sideOpen'?'':'max_list_width'
    sliceNum.value = status==='sideOpen'?4:1
    setTimeout(handleResetSize, 300)
  }
}
// 监听消息
function handleMessage(event) {
  const json = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
  console.log("📩 收到 Unity 消息:", json);
  msgData.value = json; // 保存数据，传给子组件
  handleSide(json.status)
}

// 添加监听
function addMessageListener() {
  window.vuplex.addEventListener("message", handleMessage);
  // 通知 Unity：网页已准备好
  window.vuplex.postMessage(JSON.stringify({ status: "ready" }));
}

const handleBtn = ()=>{
  if(sliceNum.value===1){
    max_list_width.value = ''
    sliceNum.value = 3
  }else {
    max_list_width.value = 'max_list_width'
    sliceNum.value = 1
  }
}
const handleResetSize = () => {
  isRender.value = true
  nextTick(() => {
    chartRefs.value.forEach(c => {
      c?.getChartInstance?.()?.resize()
    })
  })
}
onMounted(() => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    document.addEventListener("vuplexready", addMessageListener);
  }
});

onUnmounted(() => {
  if (window.vuplex) {
    window.vuplex.removeEventListener("message", handleMessage);
  } else {
    document.removeEventListener("vuplexready", addMessageListener);
  }
});
</script>
<style scoped>
.list_container{
  display: flex;
  flex-direction: column;
  max-width: 1200px;
  height: 414px;
  transition: width 0.5s ease-out;

}
.item_container{
  width: 100%;
  height: 414px;
}
.echart_list{
  max-width: 1200px;
  height: calc(100% - 40px);
  display: flex;
}
.echart_item{
  flex: 1;
  height: inherit;
  &:deep(canvas) {
    width: 100% !important;
    height: 100% !important;
  }
}
.echart_list_w400{
  width: 400px !important;
  height: calc(100% - 40px);
  display: block !important;
}
.max_list_width{
  width: 400px !important;
  display: block !important;
}
</style>
