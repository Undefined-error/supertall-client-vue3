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
      <el-table-column prop="chiller" label="冷水机组(%)" width="120">
        <template #default="{ row }">
          {{ (row.chiller * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="coolingWaterPump" label="冷却水泵(%)" width="120">
        <template #default="{ row }">
          {{ (row.coolingWaterPump * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="coolingTower" label="冷却塔(%)" width="120">
        <template #default="{ row }">
          {{ (row.coolingTower * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="chilledWaterPump" label="冷冻水泵(%)" width="120">
        <template #default="{ row }">
          {{ (row.chilledWaterPump * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="airConditioningUnit" label="空调机组(%)" width="120">
        <template #default="{ row }">
          {{ (row.airConditioningUnit * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="freshAirUnit" label="新风机组(%)" width="120">
        <template #default="{ row }">
          {{ (row.freshAirUnit * 100).toFixed(0) }}%
        </template>
      </el-table-column>
      <el-table-column prop="exhaustUnit" label="排风机组(%)" width="120">
        <template #default="{ row }">
          {{ (row.exhaustUnit * 100).toFixed(0) }}%
        </template>
      </el-table-column>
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
import { getRateList } from '@/api/project_management/green'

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
    const res = await getRateList(queryParams)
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
