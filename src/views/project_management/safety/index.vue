<template>
  <div class="app-container">
    <el-main>
      <!-- 新增查询表单 -->
      <el-form :model="queryParams" class="query-form" inline ref="queryForm">
        <el-form-item label="项目名称" prop="projectName">
          <el-select
              v-model="queryParams.projectName"
              filterable
              clearable
              placeholder="请选择或者输入项目名称"
              style="width: 240px"
              @change="handleProjectChange"
          >
            <el-option
                v-for="item in projectOptions"
                :key="item.id"
                :label="item.name"
                :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="queryParams.type" placeholder="请选择类型" style="width: 200px;" clearable>
            <el-option label="频率" :value="0" />
            <el-option label="倾斜" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-row :gutter="10">
        <el-col>
          <el-button type="primary" plain icon="Plus" size="small" @click="handleAdd">新增</el-button>
        </el-col>
        <el-table ref="singleTableRef" :data="safetyList" highlight-current-row
                  style="width: 100% ;margin-top: 10px;">

          <el-table-column prop="projectName" label="项目" align="center" width="200" fixed show-overflow-tooltip/>
          <el-table-column prop="type" label="类型" width="150" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.type === 0" type="success">频率</el-tag>
              <el-tag v-if="scope.row.type === 1" type="danger">倾斜</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="safeLevel" label="安全等级" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.safeLevel === '0'" type="success">安全</el-tag>
              <el-tag v-if="scope.row.safeLevel === '1'" type="warning">健康</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startFrequency" label="初始频率" align="center"/>
          <el-table-column prop="nowFrequency" label="当前频率" align="center"/>
          <el-table-column prop="inclination" label="倾斜率" align="center"/>
          <el-table-column prop="inclinationLimit" label="倾斜率限值" align="center"/>
          <el-table-column prop="time" label="日期" align="center"/>
          <el-table-column label="操作" prop="action" align="center" width="300">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleForm(scope.row)"
                         icon="Edit">编辑
              </el-button>
              <el-button type="primary" size="small" @click="handleRemove(scope.row)"
                         icon="Delete">删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination class="common-pagination"
                       v-model:current-page="queryParams.pageNum"
                       :page-size="queryParams.pageSize"
                       :background="true"
                       layout="prev, pager, next,total, jumper"
                       :total="total"
                       @current-change="handleCurrentChange" />
      </el-row>
    </el-main>

    <safety-form ref="safetyForm" @refresh="fetchData" @success="fetchData"/>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listSafety, delSafety } from "@/api/system/safety"
import SafetyForm from "./views/safetyForm.vue"
import { queryList } from "@/api/project/index.js";

const queryParams = ref({
  projectName: '', //项目名称
  type: '', // 新增类型筛选字段
  startFrequency: '',
  pageNum: 1,
  pageSize: 10,
})
const codeOptions = ref([]); // 设备编码选项
const safetyList = ref([])
const total = ref(0)
const loading = ref(false)
const projectOptions = ref([])
const safetyForm = ref(null)
const singleTableRef = ref(null)
const queryForm = ref(null)

const fetchData = () => {
  loading.value = true
  listSafety(queryParams.value).then(response => {
    safetyList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

const handleQuery = () => {
  fetchData()
}

const resetQuery = () => {
  queryParams.value.projectName = ''
  queryParams.value.type = '' // 新增重置类型
  queryParams.value.pageNum = 1
  fetchData()
}

const handleCurrentChange = (page) => {
  queryParams.value.pageNum = page
  fetchData()
}

const handleForm = (row) => {
  console.log("修改", row)
  safetyForm.value.edit(row.id)
}

const handleAdd = () => {
  console.log("添加")
  safetyForm.value.reset()
  safetyForm.value.add()
}

const handleRemove = (row) => {
  const ids = row.id
  ElMessageBox.confirm(
      `是否确认删除编号为"${ids}"的数据项？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(() => {
    delSafety(row.id).then(response => {
      fetchData()
    })
    ElMessage({
      type: 'success',
      message: '删除成功!'
    })
  }).catch(() => {
    ElMessage({
      type: 'info',
      message: '已取消删除'
    })
  })
}

/**
 * 获取项目列表用于下拉框
 */
const fetchProjectOptions = async () => {
  try {
    const response = await queryList();
    if (response.code === 200 && response.data && response.data.records) {
      projectOptions.value = response.data.records.map(item => ({
        id: item.id,
        name: item.name,
        codes: item.codes || []
      }));
    }
  } catch (error) {
    console.error("Error fetching project options:", error);
  }
};

/**
 * 处理项目选择变化
 */
const handleProjectChange = (projectName) => {
  // 清除之前选择的code
  queryParams.value.code = null;
  codeOptions.value = [];

  if (projectName) {
    // 找到选中的项目
    const selectedProject = projectOptions.value.find(project => project.name === projectName);
    if (selectedProject && selectedProject.codes) {
      codeOptions.value = selectedProject.codes;
    }
  }
}

onMounted(() => {
  fetchProjectOptions();//加载可选项目
  fetchData() // 组件挂载时获取数据
})
</script>

<style scoped>
.common-pagination {
  margin-top: 20px;
  margin-left: auto;
}
</style>