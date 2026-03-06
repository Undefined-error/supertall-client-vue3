<template>
  <div class="list_container" :class="`${max_list_width}`">
    <div class="list_wrap">
      <div class="item_container" v-for="(item,index) in chartOptionsList.slice(0,sliceNum)">
        <CustomHeader :title="item.headerTitle??'振动'" />
        <div :class="`${max_list_width?'echart_list_w400':'echart_list'}`">
          <div class="echart_item" >
            <EchartBase
                :options="item"
                :show-custom-legend-title="false"
                :legendTitle="`${item.legendTitle}`" />
          </div>
        </div>
      </div>
    </div>
    <div class="list_wrap">
      <div class="item_container" v-for="(item,index) in chartOptionsList2.slice(0,sliceNum)">
        <CustomHeader :title="item.headerTitle??'舒适度'"  />
        <div :class="`${max_list_width?'echart_list_w400':'echart_list'}`">
          <div class="echart_item" >
            <EchartBase
                :options="item"
                :show-custom-legend-title="false"
                :legendTitle="`${item.legendTitle}`" />
          </div>
        </div>
      </div>
    </div>
<!--    <div @click="handleBtn">展开</div>-->
  </div>
</template>

<script setup>
import { ref, onMounted ,onUnmounted,nextTick} from "vue";
import CustomHeader from '@/components/CustomHeader'
import EchartBase from "@/components/EchartBase";
import {getEchartData} from "@/api/project_management/windvibrate/index.js";
import {formatDate, getBaseEchartsOptions} from "@/utils/index.js";
import {gethydrostaticEcharts} from "@/api/project_management/hydrostatic/index.js";
import {getEchartDateById} from "@/api/project/index.js";
import {ComfortLevelData, SettlementData, VibrationData} from "../../echartOptions/VibrationPeriod/index.js";
const msgData = ref({ type: "channel", projectId: "1889510869507768320" });
const loading = ref(true)
const max_list_width = ref('max_list_width');
const sliceNum = ref(1)
const chartRefs  = ref([])
const projectId = ref('1902610188070813696') //当前项目id 赛格数据
const chartOptionsList = ref([
  VibrationData,
  SettlementData
])
const chartOptionsList2 = ref([
  ComfortLevelData,
])
//获取舒适度
const getComfortLevelData = ()=>{
  let params = {
    projectId:projectId.value
  }
  return new Promise(async(resolve, reject) => {
    let res = await getEchartData(params)
    if (res.code === 200) {
      let data = res?.data??[]
      if(data.length>0){
        let series = []
        let xAxisData = []
        let {
          createTime=[],
          pass1=[],
          pass2=[],
          pass3=[],
          pass4=[],
          pass5=[],
          pass6=[],
          pass7=[],
          pass8=[],
        } = data[0]
        xAxisData = createTime.map(i=>i)
        // 把所有 pass 数据放到数组里方便循环
        const passList = [pass1, pass2, pass3, pass4, pass5, pass6, pass7, pass8]
        for (let i = 0; i < 8; i++) {
          let seriesItem = {
            data:passList[i],
            name: '',
            type: 'line',
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: 'rgba(115, 117, 101, 0.5)'
                }, {
                  offset: 1, color: 'rgba(115, 117, 101, 0.1)'
                }]
              }
            }
          }
          series.push(seriesItem)
        }
        let custom = {
          headerTitle:"舒适度",
          grid: {
            top: 30, left: 60, right: 30, bottom: 40
          },
          xAxis:{
            data:xAxisData
          },
          series
        }
        const options = getBaseEchartsOptions(custom)
        chartOptionsList2.value.push(options)
      }
      resolve()
    }else{
      reject(res)
      proxy.$modal.msgError(res?.msg??"获取舒适指标失败");
    }
  })


}
//获取沉降指标
const getSettlementData = ()=>{
  return new Promise(async(resolve, reject) => {
    let res = await gethydrostaticEcharts(projectId.value)
    if (res.code === 200) {
      let data = res?.data??[]
      if(data.length>0){
        let series = []
        let xAxisData = []
        let {
          time=[],
          aisle2=[],
          aisle3=[],
          aisle4=[],
          aisle5=[],
          aisle6=[],
          aisle7=[],
        } = data[0]
        xAxisData = time.map(i=>i)
        // 把所有 pass 数据放到数组里方便循环
        const passList = [ aisle2, aisle3, aisle4, aisle5, aisle6, aisle7]
        for (let i = 0; i < 7; i++) {
          let seriesItem = {
            data:passList[i],
            name: '',
            type: 'line',
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: 'rgba(115, 117, 101, 0.5)'
                }, {
                  offset: 1, color: 'rgba(115, 117, 101, 0.1)'
                }]
              }
            }
          }
          series.push(seriesItem)
        }
        let custom = {
          headerTitle:"沉降",
          xAxis:{
            data:xAxisData
          },
          grid: {
            top: 30, left: 60, right: 30, bottom: 40
          },
          series
        }
        const options = getBaseEchartsOptions(custom)
        chartOptionsList.value.push(options)
      }
      resolve()
    }else{
      reject(res)
      proxy.$modal.msgError(res?.msg??"获取沉降指标失败");
    }
  })

}
//获取倾斜指标
const getTiltData = ()=>{
  return new Promise(async(resolve, reject) => {
    let res = await getEchartDateById(projectId.value)
    if (res.code === 200) {
      let data = res?.data?.data?.filter(i=>i.code==='DRG20250034')??[]
      if(data.length>0){
        let series = []
        let xAxisData = []
        let {
          timeList=[],
          xlist=[],
          ylist=[],
        } = data[0]
        xAxisData = timeList.map(i=>(formatDate(i)))
        // 把所有 pass 数据放到数组里方便循环
        const passList = [ xlist, ylist]
        let nameMap = {
          0:'x',
          1:'y'
        }
        for (let i = 0; i < 3; i++) {
          let seriesItem = {
            data:passList[i],
            name: nameMap[i],
            type: 'line',
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [{
                  offset: 0, color: 'rgba(115, 117, 101, 0.5)'
                }, {
                  offset: 1, color: 'rgba(115, 117, 101, 0.1)'
                }]
              }
            }
          }
          series.push(seriesItem)
        }
        let custom = {
          headerTitle:"倾斜",
          xAxis:{
            data:xAxisData
          },
          // yAxis:{
          //   min: -0.1,  // 设置最小值以更好地显示数据变化
          //   max: 0.1   // 设置最大值以更好地显示数据变化
          // },
          grid: {
            top: 30, left: 60, right: 30, bottom: 40
          },
          series
        }
        const options = getBaseEchartsOptions(custom)
        chartOptionsList2.value.push(options)
      }
      resolve()
    }else{
      reject(res)
      proxy.$modal.msgError(res?.msg??"获取倾斜指标失败");
    }
  })

}
//监听unity展开事件
const handleSide = (status)=>{
  if(loading.value) return proxy.$modal.msgError("数据正在请求中，请稍候再试");
  if(status==='sideOpen'||status==='sideClose'){
    max_list_width.value = status==='sideOpen'?'':'max_list_width'
    sliceNum.value = status==='sideOpen'?2:1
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
    sliceNum.value = 2
  }else {
    max_list_width.value = 'max_list_width'
    sliceNum.value = 1
  }
}
const handleResetSize = () => {
  nextTick(() => {
    chartRefs.value.forEach(c => {
      c?.getChartInstance?.()?.resize()
    })
  })
}
const fetchAllData = async ()=>{
    try{
      // 并行执行三个接口，等待所有完成（无论成功/失败）
      const results = await Promise.allSettled([
        getTiltData()
      ]);
    } finally {
      // 无论成功/失败，所有接口完成后结束加载
      loading.value = false;
    }
}
onMounted(() => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    document.addEventListener("vuplexready", addMessageListener);
  }
  fetchAllData()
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
  max-width: 860px;
  height: 900px;
  transition: width 0.5s ease-out;

}
.list_wrap{
  display: flex;
  max-width: 860px;
  height: calc(100% / 2);
  gap: 12px;
}
.item_container{
  width: 100%;
  height: 414px;
}
.echart_list{
  max-width: 860px;
  height: calc(100% - 40px);
  display: flex;
}
.echart_item{
  width: 100%;
  height: 100%;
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
