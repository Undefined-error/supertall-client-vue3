<template>
  <div class="app-container">
    <!-- 查询条件 -->
    <el-form :inline="true" :model="queryParams" class="filter-form">
      <el-form-item label="项目名称">
        <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="fetchList">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格 -->
    <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%; margin-top: 20px;">
      <el-table-column type="index" label="#" width="60" />
      <el-table-column prop="projectName" label="项目名称" min-width="160" />
      <el-table-column prop="time" label="时间" width="100" />
      <el-table-column prop="outTemperature" label="室外温度(℃)" width="120" />
      <el-table-column prop="outHumidity" label="室外湿度(%)" width="120">
        <template #default="{ row }">
          {{ (row.outHumidity * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="outCo2" label="室外CO₂(ppm)" width="140" />
      <el-table-column prop="inTemperature" label="室内温度(℃)" width="120" />
      <el-table-column prop="inHumidity" label="室内湿度(%)" width="120">
        <template #default="{ row }">
          {{ (parseFloat(row.inHumidity) * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="inCo2" label="室内CO₂(ppm)" width="140" />
      <el-table-column prop="outEnthalpy" label="室外焓值" width="120" />
      <el-table-column prop="inEnthalpy" label="室内焓值" width="120" />
      <el-table-column prop="instructions" label="说明" min-width="300" show-overflow-tooltip />
    </el-table>

    <!-- 分页 -->
    <div style="margin-top: 20px; text-align: right;">
      <el-pagination background layout="prev, pager, next, jumper, ->, total" :total="total"
        v-model:current-page="queryParams.pageNum" v-model:page-size="queryParams.pageSize" @current-change="fetchList"
        @size-change="fetchList" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getEnvironmentList } from '@/api/project_management/green'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

// 查询条件
const queryParams = reactive({
  projectName: '',
  pageNum: 1,
  pageSize: 10
})

// 获取列表
const fetchList = async () => {
  loading.value = true
  try {
    const res = await getEnvironmentList(queryParams)
    tableData.value = res.rows || []
    total.value = res.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 重置
const resetQuery = () => {
  queryParams.projectName = ''
  queryParams.pageNum = 1
  fetchList()
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.filter-form {
  margin-bottom: 20px;
}
</style>
