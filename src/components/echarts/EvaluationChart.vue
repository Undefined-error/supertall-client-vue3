<template>
  <div class="list_container" :class="`${max_list_width}`">
    <div class="item_container">
      <CustomHeader title="评价指标" />
      <div :class="`${max_list_width?'echart_list_w400':'echart_list'}`">
        <div
            :class="`${max_list_width?'echart_item':'echart_item_all'}`"
            v-for="(item,index) in chartOptionsList.slice(0,sliceNum)">
          <EchartBase
              :is-chart-style="chartStyle"
              :options="item"
              :legendTitle="`${item.legendTitle}`" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted ,onUnmounted,nextTick,computed} from "vue";
import CustomHeader from '@/components/CustomHeader'
import EchartBase from "@/components/EchartBase";
import {
  floorDisplacement,
  floorStiffness,
  maxDisplacementAngle,
  storeyShear,
  torque
} from "@/echartOptions/EvaluationChart/index.js";
const msgData = ref({ type: "channel", projectId: "1889510869507768320" });
const max_list_width = ref('max_list_width');
const sliceNum = ref(1)
const chartRefs  = ref([])
const projectId = ref('') //当前项目id
const chartOptionsList = [
  storeyShear,
  floorStiffness,
  floorDisplacement,
  torque,
  maxDisplacementAngle
]
// computed 根据 isChartStyle 判断样式
const chartStyle = computed(() => {
  return !!max_list_width.value
});

//监听unity展开事件
const handleSide = (status)=>{
  if(status==='sideOpen'||status==='sideClose'){
    max_list_width.value = status==='sideOpen'?'':'max_list_width'
    sliceNum.value = status==='sideOpen'?5:1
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
    sliceNum.value = 6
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
  max-width: 1500px;
  transition: width 0.5s ease-out;

}
.item_container{
  width: 100%;
}
.echart_list{
  max-width: 1500px;
  height: calc(100% - 40px);
  display: grid;
  grid-template-columns: repeat(5,1fr);
  grid-auto-rows: 460px;
}
.echart_item{
  width: 400px;
  height: 460px;
}
.echart_item_all{
  width: 280px;
  &:deep(.echart-wrapper){
    &:deep(.chart-container){
      height: calc(100% - 54px) !important;
      min-height: calc(100% - 54px) !important;
    }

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
:deep(canvas) {
  width: 100% !important;
  height: 100% !important;
}

</style>
