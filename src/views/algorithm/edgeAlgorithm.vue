<template>
  <div class="app-container">
    <!-- 标签页切换 -->
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="数据表格" name="table">
        <!-- 表格数据部分 -->
        <div class="table-container">

          <!--条件查询-->
          <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="68px">
            <el-form-item label="数据类型" prop="category">
              <el-select v-model="queryParams.category" placeholder="请选择数据类型" style="width: 160px">
                <el-option label="倾斜" value="1"></el-option>
                <el-option label="沉降" value="2"></el-option>
                <el-option label="应变值" value="3"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="项目名称" prop="projectName">
              <el-select v-model="queryParams.projectName" filterable clearable allow-create placeholder="请选择或输入项目名称"
                style="width: 240px">
                <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.name" />
              </el-select>
            </el-form-item>

            <el-form-item label="采集时间">
              <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至" start-placeholder="开始日期时间"
                end-placeholder="结束日期时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"
                @change="handleDateChange" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>

          <!--表格-->
          <el-table v-loading="loading" :data="tableData" v-show="inclinatorStatus">
            <!--      <el-table-column fixed label="ID" align="center" prop="id"/>-->
            <el-table-column fixed label="项目名称" align="center" prop="projectName" />
            <el-table-column fixed label="设备编码" align="center" width="350px" prop="code2" />
            <el-table-column label="x轴" align="center" prop="x">
              <template #default="{ row }">
                {{ row.x }}°
              </template>
            </el-table-column>
            <el-table-column label="y轴" align="center" prop="y">
              <template #default="{ row }">
                {{ row.y }}°
              </template>
            </el-table-column>
            <el-table-column label="z轴" align="center" prop="z">
              <template #default="{ row }">
                {{ row.z }}°
              </template>
            </el-table-column>
            <!--      <el-table-column label="floor" align="center" prop="floor"/>-->
            <el-table-column label="采集时间" align="center" width="200">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="发送时间" align="center" prop="sendTimestamp" />
            <el-table-column label="接收时间" align="center" prop="receiveTimestamp" />
            <el-table-column label="时间戳差值" align="center" width="120">
              <template #default="{ row }">
                {{ row.consumeTimestamp ? `${row.consumeTimestamp}ms` : '-' }}
              </template>
            </el-table-column>
          </el-table>

          <!--表格-->
          <el-table v-loading="loading" :data="tableData" v-show="hydrostaticStatus">
            <el-table-column fixed label="项目名称" align="center" width="150px" prop="projectName" />
            <el-table-column label="通道1" align="center" prop="aisle1" />
            <el-table-column label="通道2" align="center" prop="aisle2" />
            <el-table-column label="通道3" align="center" prop="aisle3" />
            <el-table-column label="通道4" align="center" prop="aisle4" />
            <el-table-column label="通道5" align="center" prop="aisle5" />
            <el-table-column label="通道6" align="center" prop="aisle6" />
            <el-table-column label="通道7" align="center" prop="aisle7" />
            <el-table-column label="通道8" align="center" prop="aisle8" />
            <el-table-column label="通道9" align="center" prop="aisle9" />
            <el-table-column label="通道10" align="center" prop="aisle10" />
            <el-table-column label="采集时间" align="center" width="200">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="发送时间" align="center" prop="sendTimestamp" width="140" />
            <el-table-column label="接收时间" align="center" prop="receiveTimestamp" width="140" />
            <el-table-column label="时间戳差值" align="center" width="120">
              <template #default="{ row }">
                {{ row.consumeTimestamp ? `${row.consumeTimestamp}ms` : '-' }}
              </template>
            </el-table-column>
          </el-table>

          <!--表格-->
          <el-table v-loading="loading" :data="tableData" v-show="stressometerStatus">
            <el-table-column fixed label="项目名称" align="center" width="150px" prop="projectName" />
            <el-table-column fixed label="设备编码" align="center" width="150px" prop="code2" />
            <el-table-column label="通道1" align="center" prop="zxZz1" />
            <el-table-column label="通道2" align="center" prop="zxZz2" />
            <el-table-column label="通道3" align="center" prop="zxZz3" />
            <el-table-column label="通道4" align="center" prop="zxZz4" />
            <el-table-column label="通道温度1" align="center" prop="zxSz1">
              <template #default="{ row }">
                {{ row.zxSz1 ? `${row.zxSz1}℃` : '' }}
              </template>
            </el-table-column>
            <el-table-column label="通道温度2" align="center" prop="zxSz2">
              <template #default="{ row }">
                {{ row.zxSz2 ? `${row.zxSz2}℃` : '' }}
              </template>
            </el-table-column>
            <el-table-column label="通道温度3" align="center" prop="zxSz3">
              <template #default="{ row }">
                {{ row.zxSz3 ? `${row.zxSz3}℃` : '' }}
              </template>
            </el-table-column>
            <el-table-column label="通道温度4" align="center" prop="zxSz4">
              <template #default="{ row }">
                {{ row.zxSz4 ? `${row.zxSz4}℃` : '' }}
              </template>
            </el-table-column>
            <el-table-column label="采集时间" align="center" width="200">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="发送时间" align="center" prop="sendTimestamp" width="140" />
            <el-table-column label="接收时间" align="center" prop="receiveTimestamp" width="140" />
            <el-table-column label="时间戳差值" align="center" width="120">
              <template #default="{ row }">
                {{ row.consumeTimestamp ? `${row.consumeTimestamp}ms` : '-' }}
              </template>
            </el-table-column>

          </el-table>
          <!--  分页栏-->
          <pagination v-show="total > 0" :total="total" background v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize" @pagination="getList" />
        </div>
      </el-tab-pane>
      <el-tab-pane label="数据图表" name="chart">
        <!-- 使用v-if确保完全重新渲染 -->
        <div class="charts-container" v-if="activeTab === 'chart'">
          <el-form v-if="chartsTypeStore.currentType == 2" :inline="true" class="chart-query-form">
            <el-form-item label="数据类型">
              <el-select v-model="chartsTypeStore.type" placeholder="请选择数据类型" style="width: 160px">
                 <el-option label="倾斜" value="1"></el-option>
                <el-option label="沉降" value="2"></el-option>
                <el-option label="应变值" value="3"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="项目选择">
              <el-select v-model="activeId" filterable clearable placeholder="请选择项目" style="width: 240px"
                @change="getHydrostaticChartData">
                <el-option v-for="item in projectOptions" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Refresh" @click="getHydrostaticChartData">刷新</el-button>
            </el-form-item>
          </el-form>

          <div class="charts-wrapper" v-loading="chartLoading">
            <!-- 当没有数据时显示空状态 -->
            <el-empty v-if="isEmptyData" description="暂无数据" />

            <!-- 每个设备对应一个区域 -->
            <div v-else v-for="(device, deviceIndex) in groupedChartsData" :key="deviceIndex" class="device-chart-area">
              <div v-if="chartsTypeStore.currentType == 2" class="device-header">
                <h3>{{ device.deviceName }} ({{ device.projectName }})</h3>
                <p class="device-code">设备编号: {{ device.code2 }}</p>
              </div>

              <!-- 每个通道对应一个图表 -->
              <div v-if="chartsTypeStore.currentType == 2" v-for="(chart, chartIndex) in device.charts"
                :key="chartIndex" :ref="el => chartRefs[deviceIndex * 5 + chartIndex] = el" class="chart-item"
                :style="{ display: shouldShowChart(deviceIndex * 5 + chartIndex) ? 'block' : 'none' }"></div>
              <Incl v-if="chartsTypeStore.currentType == 1" :showItem="chartsTypeStore.currentType == 1" />
              <Stre v-if="chartsTypeStore.currentType == 3" :showItem="chartsTypeStore.currentType == 3" />
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick, toRefs, watch, computed } from 'vue'
import { ElMessageBox, ElMessage, dayjs } from 'element-plus';
import Incl from "./inclinometer.vue"
import Stre from "./stressomete.vue"
import * as echarts from 'echarts';
import {
  getThreeTypeList,
  gethydrostaticEcharts
} from "@/api/project_management/hydrostatic/index.js";
import { queryList } from "@/api/project/index.js"  //项目列表
import useChartsTypeStore from '@/store/modules/chartsType'
// 标签页状态
const activeTab = ref('table');

const tableData = ref([]); //表格数据
const loading = ref(true); //加载中
const total = ref(0);      //总数
const dateRange = ref([])
const projectOptions = ref([]); // 项目名称选项
const isEmptyData = ref(false); // 新增空数据状态
const hydrostaticStatus = ref(false);
const inclinatorStatus = ref(false);
const stressometerStatus = ref(false);

const data = reactive({   //响应数据
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    category: '1',
    projectName: null, // 新增项目名称查询参数
    params: {
      beginTime: null,  // 开始时间
      endTime: null    // 结束时间
    },
  },
  rules: {
    roleName: [
      { required: true, message: "角色名称不能为空", trigger: "blur" }
    ],
  },
  form: {},
});

// 图表查询参数
const chartQuery = reactive({
  projectId: null
});

const { queryParams, form, rules } = toRefs(data); //响应式数据
const fromDateRef = ref(null); //表单引用

// 图表数据相关
const chartRefs = ref([]);
const chartInstances = ref([]);
const chartsData = ref([]); // 存储所有图表的配置数据
let timer = null;
const chartLoading = ref(false);
const activeId = ref(null);
const activeChartIndex = ref(null); // 改为跟踪激活的图表索引
const showCharts = ref(null)

// 获取store实例
const chartsTypeStore = useChartsTypeStore();

// 正确的监视写法
watch(
  showCharts,
  (newValue) => {
    chartsTypeStore.setType(newValue);
  },
  { immediate: false } 
);

watch(
  () => chartsTypeStore.type,
  (newVal, oldVal) => {
    if (newVal === '2' && activeTab.value === 'chart') {
      getHydrostaticChartData();
    }
  },
  { immediate: true }
);


// 计算属性，将图表数据按设备分组(改变数据格式)
const groupedChartsData = computed(() => {
  const groups = {};

  chartsData.value.forEach(chart => {
    if (!groups[chart.deviceCode]) {
      groups[chart.deviceCode] = {
        code: chart.deviceCode,
        code2: chart.code2,
        deviceName: chart.deviceName,
        projectName: chart.projectName,
        charts: []
      };
    }
    groups[chart.deviceCode].charts.push(chart);
  });

  return Object.values(groups);
});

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
  if (queryParams.value.category === '1') {
    inclinatorStatus.value = true;
    hydrostaticStatus.value = false;
    stressometerStatus.value = false;
  }
  if (queryParams.value.category === '2') {
    hydrostaticStatus.value = true;
    inclinatorStatus.value = false;
    stressometerStatus.value = false;
  }
  if (queryParams.value.category === '3') {
    stressometerStatus.value = true;
    inclinatorStatus.value = false;
    hydrostaticStatus.value = false;
  }
  loading.value = true;
  try {
    const { rows, total: totalCount } = await getThreeTypeList(queryParams.value);
    tableData.value = rows;
    total.value = totalCount;

  } catch (error) {
    console.error("Error fetching list data:", error);
  } finally {
    loading.value = false;
  }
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
      }));

      // 默认选择第一个项目
      if (projectOptions.value.length > 0) {
        chartQuery.projectId = projectOptions.value[0].id;
        activeId.value = projectOptions.value[0].id;
      }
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

// 图表相关方法
/**
 * 检查是否应该显示图表
 */
const shouldShowChart = (index) => {
  return activeChartIndex.value === null || (index + 1) === activeChartIndex.value;
};

/**
 * 初始化单个线图的配置
 */
const initSingleLineChart = (dom, chartData, index) => {
  const colorMap = {
    'aisle1': '#91CC75',
    'aisle2': '#5470C6',
    'aisle3': '#FAC858',
    'aisle4': '#EE6666',
    'aisle5': '#73C0DE',
    'aisle6': '#3BA272',
    'aisle7': '#9A60B4'
  };

  // 准备series数据，将timeAdd绑定到每个数据点
  const seriesData = chartData.seriesData.map((value, idx) => ({
    value,
    timeAdd: chartData.timeAdd?.[idx] || '无数据'
  }));

  const option = {
    title: {
      text: `水准仪-通道${index + 1}`,
      left: 'center',
      textStyle: {
        color: '#FFFFFF',
        fontSize: 14
      },
      top: '4%'
    },
    toolbox: {
      right: "10%",
      feature: {
        dataZoom: {
          yAxisIndex: 'none'
        },
        restore: {},
        saveAsImage: {
          pixelRatio: 2,
          backgroundColor: 'back'
        }
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        const date = params[0].axisValue;
        const timeAdd = params[0].data.timeAdd;
        const value = params[0].data.value;
        const color = params[0].color;
        const seriesName = params[0].seriesName;

        return `
          <div>处理前时间: ${date}</div>
          <div>处理后时间: ${timeAdd}</div>
          <div style="margin-top:5px;">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};"></span>
            ${seriesName}: ${value}
          </div>
        `;
      }
    },
    xAxis: {
      type: 'category',
      data: chartData.timeData,
      axisLabel: {
        color: '#FFFFFF',
      },
      axisLine: {
        lineStyle: {
          color: '#fff'
        }
      },
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#FFFFFF',
      },
      axisLine: {
        // show: true
      },
      axisTick: {
        show: true
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255,255,255,0.1)'
        }
      }
    },
    series: [
      {
        name: chartData.seriesName,
        data: seriesData,  // 使用包含timeAdd的数据
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 2,
          color: colorMap[chartData.seriesName]
        },
        itemStyle: {
          color: colorMap[chartData.seriesName]
        },
        emphasis: {
          focus: 'series'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
            offset: 0,
            color: `${colorMap[chartData.seriesName]}20`
          }, {
            offset: 1,
            color: `${colorMap[chartData.seriesName]}00`
          }])
        }
      }
    ],
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
        textStyle: {
          color: '#fff'
        }
      },
      {
        start: 0,
        end: 100,
        height: 15,
        handleSize: 8,
        textStyle: {
          color: '#fff'
        },
        handleStyle: {
          color: '#fff',
        }
      }
    ],
    grid: {
      left: '3%',
      right: '3%',
      top: '18%',
      bottom: '20%',
      containLabel: true
    }
  };

  const chart = echarts.init(dom);
  chart.setOption(option, true);

  const resizeHandler = () => chart.resize({ animation: { duration: 300 } });
  window.addEventListener('resize', resizeHandler);

  // 在实例上保存清理方法
  chart.cleanup = () => {
    window.removeEventListener('resize', resizeHandler);
    chart.dispose();
  };

  return chart;
};

/**
 * 设置Vuplex监听器
 */
const setupVuplexListener = () => {
  if (window.vuplex) {
    addMessageListener();
  } else {
    window.addEventListener('vuplexready', addMessageListener);
  }
};

/**
 * 添加消息监听器
 */
function addMessageListener() {
  window.vuplex.addEventListener('message', event => {
    try {
      const json = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      console.log('Message received from Unity:', json);

      // 处理静力水准仪选择消息
      if (json.type === 'hydrostatic') {
        const chartNumber = json.number;
        if (chartNumber) {
          // Keep the number as-is (1-based)
          if (chartNumber >= 1 && chartNumber <= chartsData.value.length) {
            activeChartIndex.value = chartNumber;
          } else {
            console.warn(`Chart number ${chartNumber} is out of range`);
            // 如果索引无效，显示所有图表
            activeChartIndex.value = null;
          }
        } else {
          // 如果没有提供number，显示所有图表
          activeChartIndex.value = null;
        }
        // 重新渲染图表
        renderCharts();
      }

      // 处理刷新命令
      if (json.command === "refresh") {
        getHydrostaticChartData();
      }
    } catch (e) {
      console.error('Error processing Unity message:', e);
    }
  });

  // 通知Unity前端已准备好
  if (window.vuplex) {
    window.vuplex.postMessage(JSON.stringify({
      status: "ready",
      deviceCount: chartsData.value.length,
      deviceCodes: chartsData.value.map((chart, index) => ({
        number: index + 1,
        code: chart.deviceCode
      }))
    }));
  }
}

/**
 * 获取静力水准仪图表数据并转换为图表数据
 */
const getHydrostaticChartData = async () => {
  if (!activeId.value) {
    ElMessage.warning('请先选择项目');
    return;
  }

  chartLoading.value = true;
  isEmptyData.value = false; // 重置空数据状态

  try {
    const { data: response } = await gethydrostaticEcharts(activeId.value);

    // 检查返回数据是否为空
    if (!response || response.length === 0) {
      isEmptyData.value = true;
      chartsData.value = [];
      return;
    }

    // 转换数据格式，为每个数据系列创建单独的图表配置
    chartsData.value = response.flatMap(deviceData => {
      const seriesNames = ['aisle1', 'aisle2', 'aisle3', 'aisle4', 'aisle5'];
      return seriesNames.map(seriesName => ({
        deviceCode: deviceData.code,
        deviceName: deviceData.deviceName,
        projectName: deviceData.projectName,
        code2: deviceData.code2,
        seriesName,
        seriesData: deviceData[seriesName] || [],
        timeData: deviceData.time || [],
        timeAdd: deviceData.timeAdd || [],

      })).filter(chart => chart.seriesData.length > 0);
    });

    // 检查是否有有效数据
    if (chartsData.value.length === 0) {
      isEmptyData.value = true;
    } else {
      isEmptyData.value = false;
    }

    activeChartIndex.value = null; // 重置为显示所有图表
    await renderCharts();

    // 通知Unity设备数量更新
    if (window.vuplex) {
      window.vuplex.postMessage(JSON.stringify({
        deviceCount: chartsData.value.length,
        deviceCodes: chartsData.value.map((chart, index) => ({
          number: index + 1,
          code: chart.deviceCode
        }))
      }));
    }
  } catch (error) {
    console.error('获取静力水准仪数据失败:', error);
    ElMessage.error('获取数据失败，请稍后重试');
    isEmptyData.value = true;
  } finally {
    chartLoading.value = false;
  }
}

/**
 * 渲染所有图表
 */
const renderCharts = async () => {
  // 清理旧图表
  chartInstances.value.forEach(instance => instance?.cleanup());
  chartInstances.value = [];

  await nextTick();

  // 初始化所有图表
  let chartIndex = 0;
  chartInstances.value = [];

  /**
   * 根据项目设备分组
   */
  groupedChartsData.value.forEach(device => {
    device.charts.forEach((chartData, i) => {
      if (chartRefs.value[chartIndex] && shouldShowChart(chartIndex)) {
        //进行图表渲染
        const chart = initSingleLineChart(chartRefs.value[chartIndex], chartData, i);
        chartInstances.value.push(chart);
      }
      chartIndex++;
    });
  });

  // 手动触发一次resize确保图表尺寸正确
  setTimeout(() => {
    chartInstances.value.forEach(instance => instance?.resize());
  }, 100);
}

// 生命周期钩子
onMounted(async () => {
  setupVuplexListener(); //unit 选择器
  await fetchProjectOptions(); // 项目列表查询
  getList(); //数据列表

  // 预加载图表数据
  if (activeId.value) {
    await getHydrostaticChartData();
  }
});

onBeforeUnmount(() => {
  // 清理监听器和图表
  if (window.vuplex) {
    window.vuplex.removeEventListener('message', addMessageListener);
  }
  chartInstances.value.forEach(instance => instance?.cleanup());
  clearInterval(timer);
});

// 监听标签页切换
watch(activeTab, async (newVal) => {
  if (newVal === 'chart') {
    // 确保DOM更新完成
    await nextTick();
    // 如果还没有数据，则加载数据
    if (chartsData.value.length === 0 && activeId.value) {
      await getHydrostaticChartData();
    } else {
      // 已经有数据，只需要重新渲染图表
      await renderCharts();
    }
  }
});
</script>

<style scoped lang="scss">
.app-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  .table-container {
    padding: 20px;
  }

  .charts-container {
    width: 100%;
    min-height: 500px;
    display: flex;
    flex-direction: column;
    padding: 10px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    .chart-query-form {
      padding: 10px 2px;
      background: #f5f7fa;
      border-radius: 4px;
      margin-bottom: 10px;
    }

    .charts-wrapper {
      width: 100%;
      flex: 1;
      position: relative;

      .device-chart-area {
        margin-bottom: 20px;
        border: 1px solid #ebeef5;
        border-radius: 8px;
        padding: 15px;
        background-color: #fafafa;

        .device-header {
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #ddd;

          h3 {
            margin: 0;
            color: #333;
            font-size: 16px;
          }

          .device-code {
            margin: 5px 0 0;
            color: #666;
            font-size: 14px;
          }
        }

        .chart-item {
          background-color: rgb(41, 45, 48);
          border-radius: 8px;
          width: 100%;
          height: 300px;
          margin: 15px 0;
        }
      }
    }
  }

  :deep(.el-tabs__content) {
    padding: 1px;
  }
}
</style>