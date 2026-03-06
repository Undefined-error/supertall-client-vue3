<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="68px">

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

      <el-form-item label="图片名称">
        <el-input
            v-model="queryParams.label"
            placeholder="请输入图片名称"
            clearable
            @keyup.enter="handleQuery"
            style="width: 240px"
        />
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
            v-hasPermi="['system:role:add']"
        >新增
        </el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="tableData">
      <el-table-column label="项目名称" align="center" prop="projectName"/>
      <el-table-column label="图片名称" align="center" prop="label"/>
      <el-table-column label="经度" align="center" prop="longitude"/>
      <el-table-column label="维度" align="center" prop="latitude"/>
      <el-table-column label="高度" align="center" prop="altitude"/>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
<!--          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>-->
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
        v-show="total>0"
        :total="total"
        background
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
    />

    <from-date ref="fromDateRef" @success="handleQuery"/>

  </div>
</template>


<script setup>
import {ref, reactive, onMounted, toRefs} from 'vue'
import {useRouter} from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus';
import {
  listWaypoints,
  addWaypoints,
  updateWaypoints,
  delWaypoints,
  getWaypoints
} from "@/api/project_management/waypoint/index.js";
import fromDate from './views/fromDate.vue';
import {queryList} from "@/api/project/index.js";

const tableData = ref([]); //表格数据
const loading = ref(true); //加载中
const total = ref(0);      //总数

const router = useRouter();

const data = reactive({   //响应数据
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    projectName: null,

  },
  rules: {
    roleName: [
      {required: true, message: "角色名称不能为空", trigger: "blur"}
    ],
  },
  form: {},
});
const {queryParams, form, rules} = toRefs(data); //响应式数据

const fromDateRef = ref(null); //表单引用


const projectOptions = ref([]); // 项目名称选项
const codeOptions = ref([]); // 设备编码选项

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

/**
 * 获取项目列表用于下拉框
 */
const fetchProjectOptions = async () => {
  try {

    const response = await queryList(1, 15, "");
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

// /**
//  * 获取列表数据
//  * @returns {Promise<void>}
//  */
// const getList = async () => {
//   loading.value = true;
//   try {
//     console.log("提交的表单" + JSON.stringify(queryParams.value));
//     const {rows, total: totalCount} = await listWaypoints(queryParams.value);
//     tableData.value = rows;
//     console.log(totalCount);
//     total.value = totalCount;
//   } catch (error) {
//     console.error("Error fetching list data:", error);
//   } finally {
//     loading.value = false;
//   }
// }


/**
 * 获取列表数据
 * @returns {Promise<void>}
 */
const getList = async () => {
  loading.value = true;
  try {
    // 构造查询参数
    const params = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
      projectName: queryParams.value.projectName,
      label: queryParams.value.label,

    };

    const {rows, total: totalCount} = await listWaypoints(params);
    tableData.value = rows;
    total.value = totalCount;
  } catch (error) {
    console.error("Error fetching list data:", error);
  } finally {
    loading.value = false;
  }
}


/**
 * 初始化挂载数据
 */
onMounted(() => {
  fetchProjectOptions();
  getList();
})


/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    projectName: null,
    label:null

  };
  codeOptions.value = [];
  handleQuery();
}

/** 新增按钮操作 */
const handleAdd = () => {
  console.log("点击新增")
  fromDateRef.value.handleOpen(); // 使用表单的打开方法

  // router.push({ name: 'fromDate' });  //换成路由跳转
}

/** 修改按钮操作 */
const handleUpdate = async (row) => {
  console.log("修改" + row.id)
  fromDateRef.value.handleOpen(row); // 使用表单的打开方法
}
/** 删除按钮操作 */
const handleDelete = (row) => {
  const ids = row.id;
  ElMessageBox.confirm(
      `是否确认删除编号为"${ids}"的数据项？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        delWaypoints(row.id).then(() => {
          handleQuery(); // 刷新列表
          ElMessage({
            type: 'success',
            message: '删除成功!',
          });
        });
      })
      .catch(() => {
        ElMessage({
          type: 'info',
          message: '已取消删除',
        });
      });

}

</script>


<style scoped lang="scss">

</style>
