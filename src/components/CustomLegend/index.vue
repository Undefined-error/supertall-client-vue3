<script setup>
const props = defineProps({
  legendList: {
    type: Array,
    default:()=>[
      {
        name:"2000年竣工验收",
        color:'#5470c6'
      },
      {
        name:"518震动检测(含桅杆)",
        color:'#91cc75'
      },
      {
        name:"518震动检测(不桅杆)",
        color:'#fac858'
      },
      {
        name:"2021年10月台风“圆规”",
        color:'#ee6666'
      },
      {
        name:"2025年台风“桦加沙”",
        color:'#73c0de'
      },
      {
        name:"2025年9月26号检测",
        color:'#3ba272'
      },
    ]
  }
});
</script>

<template>
  <div class="chart-legend">
        <span
            v-for="(item, index) in legendList"
            :key="index"
            class="legend-item"
        >
          <span
              class="legend-icon"
              :style="{
              backgroundColor: item.color,
            }"
          ></span>
          <span>
            {{ item.name }}
          </span>
        </span>
  </div>
</template>

<style scoped lang="scss">
.chart-legend {
  margin-top: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  width: 100%;
  height: 50px;
}

.legend-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 400;
  font-size: 14px;
  color: #ffffff;
}

.legend-icon {
  width: 24px;
  height: 12px;
  border-radius: 2px;
  margin-right: 8px;
}

.chart-container {
  flex: 1;
  width: 100%;
  height: 100%;
}
</style>