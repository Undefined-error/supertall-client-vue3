<template>
  <div class="bg">
    <CustomHeader class="CustomHeader" title="评价指标" />
    <div class="scroll_list">
      <!-- 把监听到的数据传下去 -->
      <!--    <StatusRow :msg="msgData" />-->
      <Hotcol :msg="msgData" />
      <Envs :msg="msgData" />
      <Overcore :msg="msgData" />
    </div>

  </div>
</template>

<script setup>
import StatusRow from "./StatusRow.vue";
import Envs from "./Envs.vue";
import Hotcol from "./Hotcol.vue";
import Overcore from "./Overcore.vue";
import CustomHeader from "@/components/CustomHeader/index.vue";

// const msgData = ref(null);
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

<style scoped>
.bg{
  height: 100vh;
  .scroll_list{
    width: 100%;
    height: calc(100% - 40px);
    overflow-y: scroll;
  }
}
</style>