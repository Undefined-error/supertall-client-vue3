<template>
  <div class="app-container">
    <div class="card-boxs">
      <div class="left-card">
        <el-form :model="queryParams" ref="queryRef" :inline="true">
          <el-form-item label="项目" prop="category">
            <el-select v-model="queryParams.projectName" placeholder="请选择项目" style="width: 160px">
              <el-option label="前海大厦" value="前海大厦"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            <el-button type="primary" plain icon="Upload" @click="handleImport">
              数据导入
            </el-button>

            <el-button type="primary" plain icon="Download" @click="handleExport">
              成果导出
            </el-button>
             <el-button type="danger" plain icon="Delete" @click="handleDelete">
              清理数据
            </el-button>
          </el-form-item>
        </el-form>

        <div class="content">
          <div class="data-card">
            <p class="data-title">{{ msgdata?.inclinator?.name }}</p>
            <p class="data-value">[
              <span class="value-left">{{ msgdata?.inclinator?.min }}</span>-<span class="value-right">{{
                msgdata?.inclinator?.max }}</span>
              ]
            </p>
          </div>
          <div class="data-card">
            <p class="data-title">{{ msgdata?.hydrostatic?.name }}</p>
            <p class="data-value">[
              <span class="value-left">{{ msgdata?.hydrostatic?.min }}</span>-<span class="value-right">{{
                msgdata?.hydrostatic?.max }}</span>
              ]
            </p>
          </div>
          <div class="data-card">
            <p class="data-title">{{ msgdata?.stressometer?.name }}</p>
            <p class="data-value">[
              <span class="value-left">{{ msgdata?.stressometer?.min }}</span>-<span class="value-right">{{
                msgdata?.stressometer?.max }}</span>
              ]
            </p>
          </div>
          <div class="data-card abnormal-card">
            <p class="data-title">异常值数量</p>
            <p class="data-value errNum">{{ msgdata?.errorNum }}</p>
          </div>
        </div>
      </div>
    </div>
    <el-dialog v-model="showExprotDialog" title="Excel导出" width="30%" :close-on-click-modal="false">
      <el-radio-group v-model="radio">
        <el-radio :label="1">倾斜</el-radio>
        <el-radio :label="2">沉降</el-radio>
        <el-radio :label="3">应变</el-radio>
      </el-radio-group>

      <el-button type="primary" plain icon="Download" @click="exportTemplate" class="sci-fi-btn download-btn"
        style="margin-left: 75%; margin-top: -8%;">
        <span class="btn-glow">导出</span>
      </el-button>
    </el-dialog>

     <el-dialog v-model="showDeleteDialog" title="删除数据" width="30%" :close-on-click-modal="false">
      <el-radio-group v-model="radio">
        <el-radio :label="1">倾斜</el-radio>
        <el-radio :label="2">沉降</el-radio>
        <el-radio :label="3">应变</el-radio>
      </el-radio-group>

      <el-button type="primary" plain icon="Delete" @click="deleteTemplate" class="sci-fi-btn download-btn"
        style="margin-left: 75%; margin-top: -8%;">
        <span class="btn-glow">删除</span>
      </el-button>
    </el-dialog>


    <!-- 导入弹窗 -->
    <el-dialog v-model="showImportDialog" title="Excel导入" width="30%" :close-on-click-modal="false">
      <el-radio-group v-model="radio">
       <el-radio :label="1">倾斜</el-radio>
        <el-radio :label="2">沉降</el-radio>
        <el-radio :label="3">应变</el-radio>
      </el-radio-group>

      <el-button type="primary" plain icon="Download" @click="downloadOneTemplate" class="sci-fi-btn download-btn"
        style="margin-left: 75%; margin-top: -8%;">
        <span class="btn-glow">下载模板</span>
      </el-button>

      <el-upload ref="upload" class="upload-demo" drag :limit="1" :auto-upload="false" v-loading="uploadLoading"
        element-loading-text="文件上传中..." element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.8)" :http-request="handleUpload" :before-upload="beforeUpload"
        :on-change="handleFileChange" :on-success="handleSuccess" :on-error="handleError" :file-list="fileList"
        :multiple="false" accept=".xlsx">
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处或<em>点击上传</em>
        </div>
      </el-upload>
      <el-button type="success" @click="$refs.upload.submit()" :icon="Refresh">确定</el-button>
    </el-dialog>

    <div class="data-display-container" style="display: inline-block; margin-top: 15px; width: 100%;">
      <div style="display: block; margin-left: 1%; padding-top: 5px; font-size: 15px; font-weight: bold; ">数据评估与修正</div>
      <!-- 修复：v-loading绑定的loading变量已定义 -->
      <el-table v-loading="loading" :data="tableData" class="table-box sci-fi-table">
        <el-table-column label="序号" type="index"
          :index="(index) => (queryParams.pageNum - 1) * queryParams.pageSize + index + 1" width="200" align="center" />
        <el-table-column prop="category" label="数据类型" align="center" width="240">
          <template #default="{ row }">
            <div v-if="row.category == 1"><span>倾斜值</span></div>
            <div v-if="row.category == 2"><span>沉降值</span></div>
            <div v-if="row.category == 3"><span>应力值</span></div>
          </template>
        </el-table-column>
        <el-table-column label="时间" align="center" width="420">
          <template #default="{ row }">
            <div class="tech-time">
              <span class="millisecond">{{ formatTime(row.time) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="原始值" align="center" prop="old" width="240" />
        <el-table-column label="修正值" align="center" width="240">
          <template #default="{ row }">
            <div v-if="row.effective == 0" class="value-change">
              <span>{{ row.after }}</span>
            </div>
            <div v-if="row.effective == 1" class="value-change">
              <span>{{ row.old }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="effective" label="修正状态" align="center">
          <template #default="{ row }">
            <div v-if="row.effective == 0">
              <el-button type="warning">已修正</el-button>
            </div>
            <div v-if="row.effective == 1">
              <el-button type="success">正常</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="chart-container">
      <div style="display: block; margin-left: 1%; padding-top: 5px; font-size: 15px; font-weight: bold; ">数据修正结果可视化
      </div>
      <div ref="lineChart" style="width: 100%; height: 100%;"></div>
    </div>

    <div class="block" style="text-align: center;">
      <pagination v-show="total > 0" :total="total" background v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
  </div>
</template>


<script setup>
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { ElMessageBox, ElMessage, dayjs, ElLoading } from 'element-plus';
import { Refresh, UploadFilled } from '@element-plus/icons-vue';
import { getImportMsg, list, uploadExcel, downloadTemplate, exprot ,remove} from "@/api/multimode/index.js";
import * as echarts from 'echarts';

// 响应式数据
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    projectName: '前海大厦',
    params: {
      beginTime: null,
      endTime: null
    },
  },
  rules: {
    roleName: [
      { required: true, message: "角色名称不能为空", trigger: "blur" }
    ],
  },
  form: {},
});

const { queryParams, rules } = toRefs(data);
const msgdata = ref({});
const tableData = ref([]);
const total = ref(0);
// 新增loading变量（修复核心）
const loading = ref(false); // 表格加载状态
const showImportDialog = ref(false);
const showExprotDialog = ref(false);
const showDeleteDialog = ref(false);
const fileList = ref([]);
const radio = ref(1);
const uploadLoading = ref(false);
const dateRange = ref([]);
const lineChart = ref(null);
let chartInstance = null;


// 生命周期
onMounted(() => {
  getList();
  handleImportMsg();
  initChart();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
  window.removeEventListener('resize', handleResize);
});

// 图表自适应
const handleResize = () => {
  chartInstance?.resize();
};

// 获取卡片数据
const handleImportMsg = () => {
  getImportMsg().then(res => {
    if (res.code === 200) {
      msgdata.value = res;
    }
  });
};

// 日期范围处理
const handleDateChange = (val) => {
  if (val && val.length === 2) {
    queryParams.value.params.beginTime = dayjs(val[0]).format('YYYY-MM-DD HH:mm:ss');
    queryParams.value.params.endTime = dayjs(val[1]).format('YYYY-MM-DD HH:mm:ss');
  } else {
    queryParams.value.params.beginTime = null;
    queryParams.value.params.endTime = null;
  }
};

// 搜索与重置
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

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
  // 修复：原代码中codeOptions未定义，注释掉
  // codeOptions.value = [];
  handleQuery();
};

// 获取表格数据（添加loading状态）
const getList = async () => {
  loading.value = true; // 开始加载
  try {
    const { rows, total: totalCount } = await list(queryParams.value);
    tableData.value = rows;
    total.value = totalCount;
  } catch (error) {
    console.error("Error fetching list data:", error);
    ElMessage.error('数据加载失败');
  } finally {
    loading.value = false; // 结束加载
  }
};

// 时间格式化
const formatTime = (time) => {
  if (!time) return '--';
  try {
    return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
  } catch (error) {
    console.error('Error formatting time:', error);
    return '--';
  }
};

// 图表初始化
const initChart = () => {
  if (chartInstance) {
    chartInstance.dispose();
  }
  if (!lineChart.value) return;

  chartInstance = echarts.init(lineChart.value, '', {
    height: 450,
    theme: {
      backgroundColor: 'rgba(0, 20, 40, 0.8)',
      globalCoordination: true
    }
  });

  const option = {
    legend: {
      data: [ { name: '原始数据', itemStyle: {color: 'gray'} },
     { name: '修正后数据',  itemStyle: {color: '#67C23A'} },
     { name: '有效区间',itemStyle: {color: '#ff2d55'} }],
      textStyle: { fontSize: 14, fontWeight: 'bold' },
      itemWidth: 16,
      itemHeight: 8,
      selected: { '有效区间': true },
      //icon: 'none'
    },
    xAxis: {
      type: 'category',
      data: tableData.value.map(item => item.time),
      axisLine: { lineStyle: { width: 2 } },
      axisLabel: { fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        show: true,
        lineStyle: { color: 'rgba(74,144,226,0.3)', type: 'dotted' }
      },
      axisLine: { show: false }
    },
    series: [
      {
        name: '原始数据',
        data: tableData.value.map(item => ({
          value: item.old,
          itemStyle: { color: item.effective === 0 ? 'gray' : 'gray' }
        })),
        type: 'line',
        lineStyle: {
          width: 2,
          type: 'dashed',
          color: (params) => {
            const curr = tableData.value[params.dataIndex]?.effective;
            const prev = tableData.value[params.dataIndex - 1]?.effective;
            return curr === 0 || prev === 0 ? '#ff0000' : '#67C23A';
          }
        }
      },
      {
        name: '修正后数据',
        data: tableData.value.map(item => ({
          value: item.effective === 0 ? item.after : item.old,
          itemStyle: { color: '#67C23A' }
        })),
        type: 'line',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0,242,255,0.4)' },
            { offset: 1, color: 'rgba(0,242,255,0.01)' }
          ])
        }
      },
      {
        name: '有效区间',
        data: tableData.value.map(item => item.maxValue),
        type: 'line',
        lineStyle: {
          width: 2,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#ff2d55' },
            { offset: 1, color: 'rgba(255,45,85,0.8)' }
          ])
        },
        symbol: 'none'
      },
      {
        name: '有效区间',
        data: tableData.value.map(item => item.minValue),
        type: 'line',
        lineStyle: { width: 2, color: 'rgba(255,45,85,0.8)' },
        symbol: 'none'
      }
    ]
  };
  chartInstance.setOption(option);

  chartInstance.on('legendselectchanged', (params) => {
    if (params.name === '有效区间') {
      const isSelected = params.selected['有效区间'];
      chartInstance.setOption({
        series: [
          { name: '有效区间', lineStyle: { width: isSelected ? 2 : 0 } },
          { name: '有效区间', lineStyle: { width: isSelected ? 2 : 0 } }
        ]
      });
    }
  });
};

// 监听表格数据更新图表
watch(tableData, (newVal) => {
  if (chartInstance && newVal.length) {
    chartInstance.setOption({
      xAxis: { data: newVal.map(item => item.time) },
      series: [
        {
          data: newVal.map(item => ({
            value: item.old,
            itemStyle: { color: item.effective === 0 ? 'gray' : 'gray' }
          })),
          lineStyle: {
            color: (params) => {
              const curr = newVal[params.dataIndex]?.effective;
              const prev = newVal[params.dataIndex - 1]?.effective;
              return curr === 0 || prev === 0 ? '#ff0000' : '#67C23A';
            }
          }
        },
        {
          data: newVal.map(item => ({
            value: item.effective === 0 ? item.after : item.old,
            itemStyle: { color: '#67C23A' }
          }))
        },
        { name: '有效区间', data: newVal.map(item => item.maxValue) },
        { name: '有效区间', data: newVal.map(item => item.minValue) }
      ]
    });
  }
});

// 导入导出相关
const handleImport = () => {
  showImportDialog.value = true;
};

const handleExport = () => {
  showExprotDialog.value = true;
};

const handleDelete = () => {
  showDeleteDialog.value = true;
};

const handleFileChange = (file) => {
  fileList.value = [file];
};

const beforeUpload = (file) => {
  const isExcel = file.type.includes('excel') || file.name.endsWith('.xlsx');
  if (!isExcel) {
    ElMessage.error('仅支持Excel文件');
    return false;
  }
  return true;
};

const handleUpload = () => {
  if (fileList.value.length === 0) {
    ElMessage.error('请选择文件');
    return;
  }

  const loading = ElLoading.service({
    lock: true,
    text: '文件上传中',
    background: 'rgba(0, 0, 0, 0.7)'
  });

  const formData = new FormData();
  formData.append('file', fileList.value[0].raw);
  formData.append('type', radio.value);

  uploadExcel(formData)
    .then(res => {
      if (res.code === 200) {
        ElMessage.success('导入成功');
        getList();
        handleImportMsg();
        showImportDialog.value = false;
        fileList.value = [];
      }
    })
    .catch(() => {
      ElMessage.error('导入失败');
    })
    .finally(() => {
      loading.close();
    });
};

const downloadOneTemplate = () => {
  downloadTemplate({ type: radio.value }).then(res => {
    const blob = new Blob([res]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${radio.value}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    ElMessage.success('下载成功');
  });
};

const exportTemplate = () => {
  exprot({ category: radio.value }).then(res => {
    const blob = new Blob([res]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `成果_${radio.value}.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  });
};


const deleteTemplate = () => {
  remove({ category: radio.value}).then(res => {
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getList();
      handleImportMsg();
      showDeleteDialog.value = false;
    }
  });
};

const formatNumber = (value) => {
  const num = parseFloat(value);
  return isNaN(num) ? '--' : num.toFixed(8);
};
</script>


<style scoped lang="scss">
.upload-demo {
  margin: 20px auto;
  width: 80%;
}

.chart-container {
  flex: 1;
  height: 450px;
  margin-bottom: 10px;
  margin-top: 20px;
}

.left-card {
  border: none;
  background-color: #fcfcfc;
  padding: 10px 0;

  .content {
    display: flex;
    // justify-content: space-between;
    box-sizing: border-box;
    margin-top: 14px;
    margin-bottom: 14px;

    .data-card {
      border-left: 4px solid #4c97b7;
      border-radius: 5px;
      padding-left: 12px;
      padding-right: 30px;
      background-color: #fff;
      box-shadow: 0 0 4px 2px rgba(228, 228, 228, 0.418);
      min-width: 160px;
      max-height: 90px;
      margin-right: 50px;

      .data-title {
        color: #bcb8b4;
        font-size: 12px;
      }

      .data-value {
        .value-left {
          color: #348fb5;
          font-size: 22px;
          margin-right: 12px;
        }

        .value-right {
          color: #f5ae5a;
          font-size: 22px;
          margin-left: 12px;
        }
      }

      .errNum {
        font-size: 32px;
        color: #f3523e;
        margin: 0;
      }
    }
  }
}

.scroll-container {
  margin-bottom: 5px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 8px;
}

.grid-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.item {
  flex: 0 0 calc(50% - 4px);
  padding: 2px;
  border-radius: 4px;
  box-sizing: border-box;
}

.el-table {
  width: 100%;
  height: 300px;
  background: linear-gradient(135deg, #79a5e9 0%, #90cf83 100%);
}

.sci-fi-table {
  .value-change {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .tech-time {
    font-family: 'Courier New', monospace;

    .millisecond {
      font-size: 0.9em;
    }
  }
}
</style>