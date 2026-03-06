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
      <el-table-column prop="projectName" label="项目名称" min-width="180" />

      <!-- 制冷量 -->
      <el-table-column label="制冷量(kW·h)" align="center">
        <el-table-column prop="beforeFreeze" label="改造前" width="120" />
        <el-table-column prop="afterFreeze" label="改造后" width="120" />
      </el-table-column>

      <!-- 水温 -->
      <el-table-column label="水温(℃)" align="center">
        <el-table-column prop="beforeWaterTemperature" label="改造前" width="100" />
        <el-table-column prop="afterWaterTemperature" label="改造后" width="100" />
      </el-table-column>

      <!-- 风量 -->
      <el-table-column label="风量(m³/h)" align="center">
        <el-table-column prop="beforeWind" label="改造前" width="120" />
        <el-table-column prop="afterWind" label="改造后" width="120" />
      </el-table-column>

      <!-- 新风量 -->
      <el-table-column label="新风量(m³/h)" align="center">
        <el-table-column prop="beforeNewWind" label="改造前" width="120" />
        <el-table-column prop="afterNewWind" label="改造后" width="120" />
      </el-table-column>

      <!-- 能耗 -->
      <el-table-column label="能耗(kWh)" align="center">
        <el-table-column prop="beforePower" label="改造前" width="120" />
        <el-table-column prop="afterPower" label="改造后" width="120" />
      </el-table-column>

      <!-- 碳排放 -->
      <el-table-column label="碳排放(t)" align="center">
        <el-table-column prop="beforeCarbon" label="改造前" width="120" />
        <el-table-column prop="afterCarbon" label="改造后" width="120" />
      </el-table-column>

      <el-table-column prop="controlValve" label="控制阀(%)" width="120" />
      <el-table-column prop="heater" label="是否有加热" width="100">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.heater">是</el-tag>
          <el-tag type="info" v-else>否</el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div style="margin-top: 20px; text-align: right;">
      <el-pagination background layout="prev, pager, next, jumper, ->, total" :total="total"
        v-model:current-page="queryParams.pageNum" v-model:page-size="queryParams.pageSize" @current-change="fetchList"
        @size-change="fetchList" />
    </div>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="editVisible" title="编辑项目数据" width="600px">
      <el-form :model="editForm" label-width="120px">
        <el-form-item label="项目名称">
          <el-input v-model="editForm.projectName" disabled />
        </el-form-item>
        <el-form-item label="制冷量(前)">
          <el-input-number v-model="editForm.beforeFreeze" :min="0" />
        </el-form-item>
        <el-form-item label="制冷量(后)">
          <el-input-number v-model="editForm.afterFreeze" :min="0" />
        </el-form-item>
        <el-form-item label="水温(前)">
          <el-input-number v-model="editForm.beforeWaterTemperature" :min="0" />
        </el-form-item>
        <el-form-item label="水温(后)">
          <el-input-number v-model="editForm.afterWaterTemperature" :min="0" />
        </el-form-item>
        <el-form-item label="能耗(前)">
          <el-input-number v-model="editForm.beforePower" :min="0" />
        </el-form-item>
        <el-form-item label="能耗(后)">
          <el-input-number v-model="editForm.afterPower" :min="0" />
        </el-form-item>
        <el-form-item label="是否有加热">
          <el-switch v-model="editForm.heater" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getCompareList, fixCompare } from '@/api/project_management/green'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

// 查询条件
const queryParams = reactive({
  projectName: '',
  pageNum: 1,
  pageSize: 10
})

// 编辑弹窗
const editVisible = ref(false)
const editForm = reactive({})

// 获取列表
const fetchList = async () => {
  loading.value = true
  try {
    const res = await getCompareList(queryParams)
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

// 编辑
const handleEdit = (row) => {
  Object.assign(editForm, row) // 拷贝当前行数据
  editVisible.value = true
}

// 保存编辑
const submitEdit = async () => {
  try {
    await fixCompare(editForm) // 调接口
    ElMessage.success('修改成功')
    editVisible.value = false
    fetchList()
  } catch (e) {
    console.error(e)
    ElMessage.error('修改失败')
  }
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
