<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getCompareInfo } from "@/api/echart/index.js"
import StatusRow from "@/components/echarts/StatusRow.vue";
const msgData = ref({ type: "channel", projectId: "1889510869507768320" });
// 监听消息
function handleMessage(event) {
  const json = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
  console.log("📩 收到 Unity 消息:", json);
  msgData.value = json; // 保存数据，传给子组件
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

<template>
    <div class="bg">
      <StatusRow :msg="msgData" />
    </div>
</template>

<style scoped lang="scss">
.bg{
  width: 433px;
  height: 200px;
}
</style>