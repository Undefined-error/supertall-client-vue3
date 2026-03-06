<template>
  <div class="list_container">
    <PdfViewer :pdfSrc="pdfSrc" v-if="pdfSrc" />
  </div>
</template>

<script setup>
import { ref, onMounted ,onUnmounted,nextTick,computed} from "vue";
import PdfViewer from '@/components/PdfViewer'
const msgData = ref({ type: "channel", projectId: "1889510869507768320" });
const pdfSrc = ref('pdf/2.pdf')
const pdfList = [
  'pdf/1.pdf',
  'pdf/2.pdf',
  'pdf/3.pdf',
  'pdf/4.pdf',
  'pdf/5.pdf',
  'pdf/6.pdf',
]
const nextPdf = (row)=>{
  let num = Number(row?.data??0)
  let index = num-1>pdfList.length?0:num-1
  pdfSrc.value = pdfList[index]
}
// 监听消息
function handleMessage(event) {
  const json = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
  console.log("📩 收到 Unity 消息:", json);
  msgData.value = json; // 保存数据，传给子组件
  if(json.status==='nextPdf'){
    nextPdf(json)
  }
}

// 添加监听
function addMessageListener() {
  window.vuplex.addEventListener("message", handleMessage);
  // 通知 Unity：网页已准备好
  window.vuplex.postMessage(JSON.stringify({ status: "ready" }));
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
  width: 100%;
  height: 100vh;
  &::-webkit-scrollbar{
    display: none;
  }
  .btn{
    position: fixed;
    top: 0;
    z-index: 99;
  }
}


</style>
