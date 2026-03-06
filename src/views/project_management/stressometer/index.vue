<template>
  <div class="app-container">
    <!--条件查询-->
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

      <el-form-item label="接受时间">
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
    <!--表格-->
    <el-table v-loading="loading" :data="tableData">
      <el-table-column fixed label="项目名称" align="center" width="150px" prop="projectName"/>
      <el-table-column fixed label="设备编码" align="center" width="150px" prop="code2"/>
      <el-table-column label="通道1" align="center" prop="zxZz1"/>
      <el-table-column label="通道2" align="center" prop="zxZz2"/>
      <el-table-column label="通道3" align="center" prop="zxZz3"/>
      <el-table-column label="通道4" align="center" prop="zxZz4"/>
      <el-table-column label="通道1温度" align="center" prop="zxSz1">
        <template #default="{row}">
          {{ row.zxSz1 ? `${row.zxSz1}℃` : '' }}
        </template>
      </el-table-column>
      <el-table-column label="通道2温度" align="center" prop="zxSz2">
        <template #default="{row}">
          {{ row.zxSz2 ? `${row.zxSz2}℃` : '' }}
        </template>
      </el-table-column>
      <el-table-column label="通道3温度" align="center" prop="zxSz3">
        <template #default="{row}">
          {{ row.zxSz3 ? `${row.zxSz3}℃` : '' }}
        </template>
      </el-table-column>
      <el-table-column label="通道4温度" align="center" prop="zxSz4">
        <template #default="{row}">
          {{ row.zxSz4 ? `${row.zxSz4}℃` : '' }}
        </template>
      </el-table-column>
       <el-table-column label="采集时间" align="center" width="200">
        <template #default="{row}">
          {{ formatTime(row.createTime) }}
        </template>
      </el-table-column>
      <!-- <el-table-column label="发送时间" align="center" prop="sendTimestamp" width="140"/>
      <el-table-column label="接受时间" align="center" prop="receiveTimestamp" width="140"/> -->
      <!-- <el-table-column label="时间戳差值" align="center" width="120">
        <template #default="{row}">
          {{ row.consumeTimestamp ? `${row.consumeTimestamp}ms` : '-' }}
        </template>
      </el-table-column> -->
      <!--      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">-->
      <!--        <template #default="scope">-->
      <!--                    <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>-->
      <!--          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>-->
      <!--        </template>-->
      <!--      </el-table-column>-->
    </el-table>
    <!--  分页栏-->
    <pagination
        v-show="total>0"
        :total="total"
        background
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
    />
  </div>
</template>


<script setup>
import {ref, reactive, onMounted, toRefs} from 'vue'
import {ElMessageBox, ElMessage, dayjs} from 'element-plus';
import {
  getStressometerList
} from "@/api/project_management/stressometer/index.js";

const tableData = ref([]); //表格数据
const loading = ref(true); //加载中
const total = ref(0);      //总数
const dateRange =ref([])
import { queryList } from "@/api/project/index.js"  //项目列表

const projectOptions = ref([]); // 项目名称选项
const codeOptions = ref([]); // 设备编码选项

const data = reactive({   //响应数据
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    projectName: null, // 新增项目名称查询参数
    code:null, //设备编码
    params:{
      beginTime: null,  // 开始时间
      endTime: null    // 结束时间
    },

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
 * 处理日期范围变化
 */
const handleDateChange = (val) => {
  if (val && val.length === 2) {
    // 转换为时间戳
    queryParams.value.params.beginTime = dayjs(val[0]).format('YYYY-MM-DD HH:mm:ss');
    queryParams.value.params.endTime = dayjs(val[1]).format('YYYY-MM-DD HH:mm:ss');
  } else {
    queryParams.value.params.beginTime = null;
    queryParams.value.params.endTime = null;
  }
}


/**
 * 格式化时间
 * @param {string|number} time - 时间字符串或时间戳
 * @returns {string} 格式化后的时间字符串
 */
const formatTime = (time) => {
  if (!time) return '--';
  try {
    return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
  } catch (error) {
    console.error('Error formatting time:', error);
    return '--';
  }
};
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
      code: queryParams.value.code,
      params: {
        beginTime: queryParams.value.params.beginTime,
        endTime: queryParams.value.params.endTime
      }
    };

    const {rows, total: totalCount} = await getStressometerList(params);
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
onMounted(()=>{
  fetchProjectOptions();//加载可以选
  getList();
})


/**
 * 获取项目列表用于下拉框
 */
const fetchProjectOptions = async () => {
  try {
    const category = 3;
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

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/**
 * 重置查询
 */
const resetQuery = () => {
  dateRange.value = [];
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    projectName: null,
    params: {
      beginTime: null,
      endTime: null
    }
  };
  handleQuery();
}




</script>


<style scoped lang="scss">

</style>
