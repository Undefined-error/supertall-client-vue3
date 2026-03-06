<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" label-width="68px">
      <el-form-item label="项目名称" prop="projectName">
        <el-select
            v-model="queryParams.projectName"
            filterable
            clearable
            allow-create
            placeholder="请选择或输入项目名称"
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

      <el-form-item label="阶段" prop="stage">
        <el-select v-model="queryParams.stage" placeholder="请选择阶段" style="width: 240px" clearable>
          <el-option v-for="n in 5" :key="n" :label="String(n)" :value="n" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
            type="primary"
            plain
            icon="Plus"
            @click="handleAdd"
            v-hasPermi="['system:mode:add']"
        >
          新增
        </el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="modeList">
      <el-table-column label="项目名称" align="center" prop="projectName" />
      <el-table-column label="楼层" align="center" prop="floor" />
      <el-table-column label="竣工" align="center" prop="beCompleted" />
      <el-table-column label="长期服役" align="center" prop="longTermService" />
      <el-table-column label="去除桅杆" align="center" prop="removeMast" />
      <el-table-column label="阶段" align="center" prop="stage" />
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button
              size="small"
              type="text"
              icon="Edit"
              @click="handleUpdate(scope.row)"
          >
            修改
          </el-button>
          <el-button
              size="small"
              type="text"
              icon="Delete"
              @click="handleDelete(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
        class="common-pagination"
        v-model:current-page="queryParams.pageNum"
        :page-size="queryParams.pageSize"
        :background="true"
        layout="prev, pager, next, total, jumper"
        :total="total"
        @current-change="handleCurrentChange"
        style="float: right; margin: 20px 0;"
    />

    <ModelForm ref="modelFormRef" @Refresh="getList" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { listMode, delMode } from "@/api/mode/index.js";
import ModelForm from "./views/modeForm.vue";
import {queryList} from "@/api/project/index.js";

const loading = ref(true);
const total = ref(0);
const modeList = ref([]);
const modelFormRef = ref(null);
const queryForm = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  floor: null,
  beCompleted: null,
  longTermService: null,
  removeMast: null,
  stage: null,
  projectId: null,
  projectName: null
});

const form = ref({
  projectName: null,
  floor: null,
  beCompleted: null,
  longTermService: null,
  removeMast: null,
  stage: null,
  projectId: null
});

const projectOptions = ref([]);
const codeOptions = ref([]);

/** 查询长期服役振型列表 */
const getList = () => {
  loading.value = true;
  listMode(queryParams.value).then(response => {
    modeList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
};

// 表单重置
const reset = () => {
  form.value = {
    id: null,
    floor: null,
    beCompleted: null,
    longTermService: null,
    removeMast: null,
    createTime: null,
    projectId: null,
    projectName: null,
    stage: null
  };
  if (queryForm.value) {
    queryForm.value.resetFields();
  }
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  reset();
  handleQuery();
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  modelFormRef.value.handleOpen();
};

/** 修改按钮操作 */
const handleUpdate = (row) => {
  reset();
  modelFormRef.value.handleOpen(row);
};

/** 删除按钮操作 */
const handleDelete = (row) => {
  const ids = row.id;
  const projectName = row.projectName;
  ElMessageBox.confirm(`是否确认删除编号为"${ids}"的数据项？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    return delMode(ids);
  }).then(() => {
    getList();
    ElMessage.success("删除成功");
  }).catch(() => {
    ElMessage.info("已取消删除");
  });
};

const handleCurrentChange = (page) => {
  queryParams.value.pageNum = page;
  getList();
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

const fetchProjectOptions = async () => {
  try {
    const category = 1;
    const response = await queryList(1, 15, "", category);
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

onMounted(() => {
  fetchProjectOptions();
  getList();
});
</script>

<style scoped>

.common-pagination {
  margin: 20px auto;
}

:deep(.el-pagination) {
  justify-content: center;
}
</style>