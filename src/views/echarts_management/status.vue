<template>
  <div class="box">
    <div>
      <el-form :inline="true" class="chart-query-form">
        <el-form-item label="项目选择">
          <el-select v-model="activeId" filterable clearable placeholder="请选择项目" style="width: 240px">
            <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Refresh" @click="getList">刷新</el-button>
        </el-form-item>
      </el-form>

    </div>
    <div class="compare-container">
      <!-- 冷冻水量 -->
      <div class="item">
        <span class="label">冷冻水量</span>
        <span class="sub-item">调整前 {{ data.beforeFreeze }}m³</span>
        <span class="sub-item adjusted">调整后 {{ data.afterFreeze }}m³</span>
      </div>

      <!-- 冷冻水温 -->
      <div class="item">
        <span class="label">冷冻水温</span>
        <span class="sub-item">调整前 {{ data.beforeWaterTemperature }}℃</span>
        <span class="sub-item adjusted">调整后 {{ data.afterWaterTemperature }}℃</span>
      </div>

      <!-- 总送风量 -->
      <div class="item">
        <span class="label">总送风量</span>
        <span class="sub-item">调整前 {{ data.beforeWind }}m³</span>
        <span class="sub-item adjusted">调整后 {{ data.afterWind }}m³</span>
      </div>

      <!-- 新风比例 -->
      <div class="item">
        <span class="label">新风比例</span>
        <span class="sub-item">调整前 {{ data.beforeNewWind }}%</span>
        <span class="sub-item adjusted">调整后 {{ data.afterNewWind }}%</span>
      </div>

      <!-- 能效对比（拆分优化前/后为独立模块） -->
      <div class="item">
        <span class="label">能源效率</span>
        <span class="sub-item">优化前 {{ data.beforePower }}%</span>
        <span class="sub-item adjusted">优化后 {{ data.afterPower }}%</span>
      </div>

      <div class="item">
        <span class="label">碳排放量等级</span>
        <span class="sub-item">优化前 {{ data.beforeCarbon }}</span>
        <span class="sub-item adjusted">优化后 {{ data.afterCarbon }}</span>
      </div>

      <!-- 设备状态 -->
      <div class="item">
        <span class="label">表冷器调节阀</span>
        <span class="sub-item adjusted">{{ valveStatus }}</span>
      </div>

      <div class="item">
        <span class="label">加热器</span>
        <span class="sub-item" :style="{ color: heaterColor }">{{ heaterStatus }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { getCompareInfo } from "@/api/echart/index.js";
import { queryList } from "@/api/project/index.js";
const activeId = ref(null)
const projectOptions = ref([])

const data = ref({
  beforeFreeze: 1000,
  afterFreeze: 1500,
  beforeWaterTemperature: 10,
  afterWaterTemperature: 8,
  beforeWind: 180,
  afterWind: 210,
  beforeNewWind: 35,
  afterNewWind: 50,
  beforePower: 85,
  afterPower: 99,
  beforeCarbon: 2,
  afterCarbon: 1,
  controlValve: 8, // 80%开度
  heater: false
});


async function getList() {
  try {
    const res = await getCompareInfo(activeId.value);
    if (res.code === 200) {
      data.value = res.data;
    }
  } catch (error) {
    console.error('数据获取失败', error);
  }
}

async function getProjectList() {
  const res = await queryList()
  if (res && res.code == 200) {
    console.log(res);
    projectOptions.value = res.data?.records
    activeId.value = res.data?.records[0].id
  }
}

onMounted(async () => {
  await getProjectList()
  await getList()
});


// 派生状态
const valveStatus = computed(() => `开启${data.value.controlValve * 10}%`);
const heaterStatus = computed(() => data.value.heater ? '开启' : '关闭');
const heaterColor = computed(() => data.value.heater ? '#f56c6c' : '#b8b9c3');
</script>

<style scoped>
.box {
  padding: 12px;
}

.compare-container {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(5, 1fr);
  padding: 20px;
  box-sizing: border-box;
}

.item {
  /* flex: 1 1 calc(50% - 20px); */
  /* 每行2列 */
  background: #3c3e4f;
  border-radius: 8px;
  padding: 16px;
  color: #fff;
  font-size: 14px;
  line-height: 1.6;
  box-sizing: border-box;
  width: 200px;
}

.label {
  font-weight: 500;
  color: #d1d2d8;
  margin-bottom: 4px;
  display: block;
}

.sub-item {
  color: #b8b9c3;
  display: block;
  margin-bottom: 2px;
}

.adjusted {
  color: #67c23a;
}
</style>