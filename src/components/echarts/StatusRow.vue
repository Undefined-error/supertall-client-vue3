<template>
  <div class="box" v-if="data">
    <div class="compare-item">
      <!-- 碳效等级 -->
      <div class="carbon-item">
        <div class="title">碳效等级</div>
        <div class="level-buttons">
          <button v-for="level in 5" :key="level" :class="{
            'level-btn': true,
            'after-active': level === data.afterCarbon,
          }">
            {{ level }}
          </button>
        </div>
        <div class="level-info" v-if="false">
          <span class="before-level">调节前: {{ data.beforeCarbon }}级</span>
          <span class="before-level">调节后: <span class="after-level">{{ data.afterCarbon }}级</span></span>
        </div>
      </div>
      <!-- 能效达成率 -->
      <div class="rate-item">
        <div class="title">能效达成率</div>
        <div class="progress-container">
          <!-- 调节前进度条 -->
          <div class="progress-bar base">
            <div class="progress before" :style="{ width: `${data.beforePower}%` }"></div>
          </div>
          <!-- 调节后进度条 -->
          <div class="progress-bar overlay">
            <div class="progress after" :style="{ width: `${data.afterPower}%` }"></div>
          </div>
        </div>
        <div class="rate-info">
          <span class="before-value">现状: {{ data.beforePower }}%</span>
          <span class="before-value">优化后: <span class="after-value">{{ data.afterPower }}%</span></span>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getCompareInfo } from "@/api/echart/index.js"

const data = ref({
  beforePower: 88,
  afterPower: 95,
  beforeCarbon: 2,
  afterCarbon: 1
})
let fetchTimer = null

async function fetchCompare(projectId) {
  if (!projectId) return
  try {
    const res = await getCompareInfo(projectId)
    if (res?.code === 200 && res.data) {
      data.value = res.data
    } else {
      data.value = {
        beforePower: 88,
        afterPower: 95,
        beforeCarbon: 2,
        afterCarbon: 1
      }
    }
  } catch (err) {
    console.error('[Compare] 数据请求失败:', err)
    data.value = {
      beforePower: 80,
      afterPower: 90,
      beforeCarbon: 2,
      afterCarbon: 1
    }
  }
}

function handleMessage(event) {
  const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
  const projectId = msg?.projectId
  if (!projectId) return

  if (fetchTimer) clearTimeout(fetchTimer)
  fetchTimer = setTimeout(() => {
    fetchCompare(projectId)
    fetchTimer = null
  }, 160)
}

function addUnityListener() {
  if (window.vuplex) {
    window.vuplex.addEventListener('message', handleMessage)
    window.vuplex.postMessage(JSON.stringify({ status: 'ready' }))
  } else {
    document.addEventListener('vuplexready', addUnityListener)
  }
}

onMounted(() => fetchCompare("1889510869507768320"))
onUnmounted(() => {
  if (window.vuplex) window.vuplex.removeEventListener('message', handleMessage)
  else document.removeEventListener('vuplexready', addUnityListener)
  if (fetchTimer) clearTimeout(fetchTimer)
})
</script>

<style scoped>
.box {
  max-width: 443px;
  background: transparent;
  box-sizing: border-box;
  margin-bottom: 10px;
}

.compare-item {
  /* background: #40526b; */
  backdrop-filter: blur(5px);
  border-radius: 8px;
  padding: 12px;
  color: #fff;
  font-size: 14px;
  line-height: 1.6;
  /* box-shadow: 1px 1px 10px rgba(0, 0, 0, 0.2); */
}

.title {
  font-weight: 500;
  color: #ffffff;
  margin-bottom: 10px;
  display: block;
  font-size: 16px;
}

/* 能效达成率进度条样式 */
.progress-container {
  position: relative;
  height: 8px;
  margin-bottom: 4px;
}

.progress-bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 6px;
  overflow: hidden;
}

.base {
  background-color: #0f172a;
}

.overlay {
  background-color: transparent;
}

.progress {
  height: 100%;
  transition: width 0.5s ease-in-out;
}

.before {
  background: linear-gradient(90deg, #f58a32 0%, #ffb74d 100%);
  border-radius: 6px;
}

.after {
  background: linear-gradient(90deg, #165ffd 0%, #0fc4c3 100%);
  border-radius: 6px;
}

.rate-info {
  display: flex;
  justify-content: space-between;
  padding: 0 2px;
}

.before-value {
  color: #ffffff;
}

.after-value {
  color: #ffffff;
}

/* 碳效等级样式 */
.carbon-item {
  margin-top: 10px;
}

.level-buttons {
  display: flex;
  gap: 10px;
  margin: 12px 0;
  justify-content: space-between;
}

.level-btn {
  width: 100%;
  padding: 4px 0;
  border-radius: 4px;
  background-color: #0f172a;
  border: none;
  color: #ffffff;
  font-size: 16px;
  cursor: default;
  transition: all 0.3s ease;
}

.after-active {
  background: linear-gradient(to right, #7b2bcd, #e10ca7);
}

.level-info {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  padding: 0 2px;
}

.before-level {
  color: #ffffff;
}

.after-level {
  color: #ffffff;
}
</style>
