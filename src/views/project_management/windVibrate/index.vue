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


      <el-form-item label="设备编码" prop="code">
        <el-select
            v-model="queryParams.code"
            filterable
            clearable
            placeholder="请选择设备编码"
            style="width: 240px"
            :disabled="!queryParams.projectName"
        >
          <el-option
              v-for="code in codeOptions"
              :key="code"
              :label="code"
              :value="code"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="接收时间">
        <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期时间"
            end-placeholder="结束日期时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="handleDateChange"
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
      <el-table-column label="通道1" align="center" prop="pass1"/>
      <el-table-column label="通道2" align="center" prop="pass2"/>
      <el-table-column label="通道3" align="center" prop="pass3"/>
      <el-table-column label="通道4" align="center" prop="pass4"/>
      <el-table-column label="通道5" align="center" prop="pass5"/>
      <el-table-column label="通道6" align="center" prop="pass6"/>
      <el-table-column label="通道7" align="center" prop="pass7"/>
      <el-table-column label="通道8" align="center" prop="pass8"/>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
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
import {ElMessageBox, ElMessage, dayjs} from 'element-plus';
import {
  listVibrate,
  delVibrate
} from "@/api/project_management/windvibrate/index.js";
import fromDate from './views/fromDate.vue';
import {queryList} from "@/api/project/index.js";

const tableData = ref([]); //表格数据
const loading = ref(true); //加载中
const total = ref(0);      //总数
const router = useRouter();

const dateRange = ref([]) //日期
const projectOptions = ref([]); // 项目名称选项
const codeOptions = ref([]); // 设备编码选项

const data = reactive({   //响应数据
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    projectName: null, // 新增项目名称查询参数
    params: {
      beginTime: null,  // 开始时间
      endTime: null    // 结束时间
    },
  },
  rules: {
    roleName: [
      {required: true, message: "角色名称不能为空", trigger: "blur"}
    ],
  },
});
const {queryParams, form, rules} = toRefs(data); //响应式数据
const fromDateRef = ref(null); //表单引用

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
    const category = 4;
    const response = await queryList(1, 15, "",category);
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
 * 格式化时间
 * @param time
 * @returns {string}
 */
const handleDateChange = (val) => {
  if (val && val.length === 2) {
    // 转换为年月日格式，时间部分设为00:00:00
    queryParams.value.params.beginTime = dayjs(val[0]).format('YYYY-MM-DD HH:mm:ss');
    queryParams.value.params.endTime = dayjs(val[1]).format('YYYY-MM-DD HH:mm:ss');
  } else {
    queryParams.value.params.beginTime = null;
    queryParams.value.params.endTime = null;
  }
}

const getList = async () => {
  loading.value = true;
  try {
    // 构造查询参数
    const vl = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
      projectName: queryParams.value.projectName,
      code: queryParams.value.code,
      params: {  // 时间参数封装在params对象中
        beginTime: queryParams.value.params.beginTime,
        endTime: queryParams.value.params.endTime
      }
    };

    const response = await listVibrate(vl);
    if (response.code === 200) {
      tableData.value = response.rows;
      total.value = response.total;
    } else {
      console.error("Error fetching data:", response.msg);
      ElMessage.error(response.msg || '获取数据失败');
    }
  } catch (error) {
    console.error("Error fetching list data:", error);
    ElMessage.error('获取数据失败');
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
  dateRange.value = [];
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    projectName: null,
    code: null,
    params: {
      beginTime: null,
      endTime: null
    }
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
        delVibrate(row.id).then(() => {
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
