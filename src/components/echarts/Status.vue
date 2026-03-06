<template>
  <div class="box" v-if="data">
    <CustomHeader class="CustomHeader" title="优化策略" />
    <div class="compare-container">
      <!-- 冷冻水温 -->
      <div class="item">
        <div class="label-box">
          <span class="label">冷冻水温</span>
          <span class="status"><el-icon>
              <Refresh />
            </el-icon>已调节</span>
        </div>
        <div class="item_content">
          <div class="desc-box">
            <span class="sub-item">调整前</span>
            <span class="sub-item adjusted-low">{{ data.beforeWaterTemperature }}℃</span>
          </div>
          <div class="desc-box">
            <span class="sub-item">调整后</span>
            <span class="sub-item adjusted">{{ data.afterWaterTemperature }}℃</span>
          </div>
        </div>
        <div class="pg">
          <el-progress :percentage="calcPercent(data.afterWaterTemperature,10,0)" :show-text="false" />
          <div class="pg-area">
            <span>5°C</span>
            <span>10°C</span>
          </div>
        </div>
      </div>

      <!-- 冷冻水量 -->
      <div class="item">
        <div class="label-box">
          <span class="label">冷冻水量</span>
          <span class="status"><el-icon>
              <Refresh />
            </el-icon>已调节</span>
        </div>
        <div class="item_content">
          <div class="desc-box">
            <span class="sub-item">调整前</span>
            <span class="sub-item adjusted-low">{{ data.beforeFreeze }}m³/h</span>
          </div>
          <div class="desc-box">
            <span class="sub-item">调整后</span>
            <span class="sub-item adjusted">{{ data.afterFreeze }}m³/h</span>
          </div>
        </div>
        <div class="pg">
          <el-progress :percentage="calcPercent(data.afterFreeze,1800,0)" :show-text="false" />
          <div class="pg-area">
            <span>800m³/h</span>
            <span>1800m³/h</span>
          </div>
        </div>
      </div>

      <!-- 总送风量 -->
      <div class="item">
        <div class="label-box">
          <span class="label">总送风量</span>
          <span class="status"><el-icon>
              <Refresh />
            </el-icon>已调节</span>
        </div>
        <div class="item_content">
          <div class="desc-box">
            <span class="sub-item">调整前</span>
            <span class="sub-item adjusted-low">{{ data.beforeWind }}m³/h</span>
          </div>
          <div class="desc-box">
            <span class="sub-item">调整后</span>
            <span class="sub-item adjusted">{{ data.afterWind }}m³/h</span>
          </div>
        </div>
        <div class="pg">
          <el-progress :percentage="calcPercent(data.afterWind,300,0)" :show-text="false" />
          <div class="pg-area">
            <span>100m³/h</span>
            <span>300m³/h</span>
          </div>
        </div>
      </div>

      <!-- 新风比例 -->
      <div class="item">
        <div class="label-box">
          <span class="label">新风比例</span>
          <span class="status"><el-icon>
              <Refresh />
            </el-icon>已调节</span>
        </div>
        <div class="item_content">
          <div class="desc-box">
            <span class="sub-item">调整前</span>
            <span class="sub-item adjusted-low">{{ data.beforeNewWind }}%</span>
          </div>
          <div class="desc-box">
            <span class="sub-item">调整后</span>
            <span class="sub-item adjusted">{{ data.afterNewWind }}%</span>
          </div>
        </div>
        <div class="pg">
          <el-progress :percentage="data.afterNewWind" :show-text="false" />
          <div class="pg-area">
            <span>0%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      <!-- 设备状态 -->
      <div class="item">
        <div class="label-box">
          <span class="label">调节阀比例</span>
          <span class="status grayStatus">
            <el-icon>
              <VideoPause />
            </el-icon>保持
          </span>
        </div>
        <div class="item_content">
          <div class="desc-box">
            <span class="sub-item">调整前</span>
            <span class="sub-item adjusted-low">{{ data.beforeControlValue }}%</span>
          </div>
          <div class="desc-box">
            <span class="sub-item">调整后</span>
            <span class="sub-item adjusted">{{ data.controlValve }}%</span>
          </div>
        </div>
        <div class="pg">
          <el-progress :percentage="data.controlValve" :show-text="false" />
          <div class="pg-area">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { getCompareInfo } from "@/api/echart/index.js";
import CustomHeader from "@/components/CustomHeader/index.vue";

// const data = ref(null);  // 初始为空
const data = ref({ type: "channel", projectId: "1889510869507768320" });

let fetchTimer = null;

// 派生状态
const valveStatus = computed(() => {
  if (!data.value) return '';
  const v = data.value.controlValve;
  if (typeof v === 'number') {
    if (v <= 1) return `开启 ${(v * 100).toFixed(0)}%`;
    return `开启 ${v * 10}%`;
  }
  return '未知';
});
const heaterStatus = computed(() => (data.value?.heater ? '开启' : '关闭'));

// 请求接口
async function fetchCompare(projectId) {
  if (!projectId) return;
  try {
    const res = await getCompareInfo(projectId);
    if (res?.code === 200 && res.data) {
      data.value = res.data;
    }
  } catch (err) {
    console.error('[Compare] 请求失败:', err);
  }
}

// Unity 消息处理
function handleMessage(event) {
  const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
  const projectId = msg?.projectId;
  if (!projectId) return;

  if (fetchTimer) clearTimeout(fetchTimer);
  fetchTimer = setTimeout(() => {
    fetchCompare(projectId);
    fetchTimer = null;
  }, 160);
}

// 添加监听
function addUnityListener() {
  if (window.vuplex) {
    window.vuplex.addEventListener('message', handleMessage);
    window.vuplex.postMessage(JSON.stringify({ status: 'ready' }));
  } else {
    document.addEventListener('vuplexready', addUnityListener);
  }
}

// 计算百分比
function calcPercent(current, total, fixed = 2) {
  if (total === 0) return 0; // 防止除零
  return ((current / total) * 100).toFixed(fixed);
}

onMounted(() => fetchCompare("1889510869507768320")); // 测试
// onMounted(() => addUnityListener());
onUnmounted(() => {
  if (window.vuplex) window.vuplex.removeEventListener('message', handleMessage);
  else document.removeEventListener('vuplexready', addUnityListener);
  if (fetchTimer) clearTimeout(fetchTimer);
});
</script>

<style lang="scss" scoped>
.box {
  background: transparent;

  /* 外层容器透明 */
}

.compare-container {
  max-width: 433px;
  height: calc(100% - 40px);
  padding: 16px;
  box-sizing: border-box;
}

.item {
  // background: #ffffff42;
  backdrop-filter: blur(6px);
  border-radius: 2px;
  padding: 10px;
  color: #fff;
  font-size: 16px;
  /* 默认字体 */
  line-height: 1.6;
  border: 2px solid #09b4ffd6;
  transition: transform 0.2s ease;
  margin-bottom: 15px;
}

.item:hover {
  transform: translateY(-3px);
}


.label-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;

  .label {
    color: #ffffff;
    display: block;
    font-size: 18px;
  }

  .status {
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #03b03134;
    padding: 4px 6px;
    border-radius: 25px;
    color: #09ce3d;
    font-size: 14px;

    .el-icon {
      margin-right: 2px;
    }
  }

  .grayStatus {
    background-color: #0f172a;
    color: #94a3b8;
  }
}

.desc-box {
  display: flex;
  flex-direction: column;
  // background-color: #1a2336;
  padding: 6px 10px;
  border-radius: 6px;
  width: 46%;
  height: 60px;
}

.item_content {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;

  // .desc-box:last-child {
  //   border: 2px solid #365188bd;
  // }
}

.pg {
  width: 100%;

  .pg-area {
    width: 100%;
    display: flex;
    justify-content: space-between;
    color: #ffffff;
    font-size: 14px;
  }
}

.sub-item {
  color: #ffffff;
}

.adjusted-low {
  color: #ffffff;
  font-weight: 500;
}

.adjusted {
  color: #ffffff;
  font-weight: 600;
}

:deep(.el-progress-bar__outer) {
  background-color: #0f172a;
}

:deep(.el-progress-bar__inner) {
  background-color: #165dff;
}
</style>
