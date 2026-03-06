<template>
  <div class="container">
    <div class="headBtn">
      <el-button size="small" @click="changeComp('Nape')">返回</el-button>
    </div>

    <el-table :data="dataSource" border :span-method="objectSpanMethod" table-layout="auto">
      <el-table-column prop="primaryIndex" label="一级指标">
        <template #default="scope">
          <div class="oneLevel">
            <span>{{ scope.row.primaryIndex }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="样本数量">
        <template #default="{ row }">
          <el-input 
            v-model="row.numberOfSamples"
            class="inputSty"
            @change="updateOriginalData"
          ></el-input>
        </template>
      </el-table-column>
      
      <el-table-column label="合格率">
        <template #default="{ row }">
          <el-input
            v-model="row.trueRate"
            class="inputSty"
            @change="updateOriginalData"
            type="number"
            :min="0"
            :max="100"
          >
            <template #append>%</template>
          </el-input>
        </template>
      </el-table-column>
      <el-table-column prop="secondaryIndex" label="二级指标"></el-table-column>
      <el-table-column label="评价">
        <template #default="scope">
          <el-radio-group v-model="scope.row.overallEvaluation" class="evaluation-radios">
            <el-radio value="A">A</el-radio>
            <el-radio value="B">B</el-radio>
            <el-radio value="C">C</el-radio>
          </el-radio-group>
        </template>
      </el-table-column>
      <el-table-column label="示例图片">
        <template #default="{ row }">
          <el-upload action="#" multiple :file-list="row.fileList" :auto-upload="true"
            :http-request="(options) => customUpload(options, row)" list-type="picture-card"
            :on-remove="(file, fileList) => handleRemove(file, fileList, row)" :on-preview="handlePictureCardPreview">
            <el-icon>
              <Plus />
            </el-icon>
          </el-upload>
        </template>
      </el-table-column>
    </el-table>

    <div class="evaluation">
      <div class="evaluation-item">
        <span class="evaluation-title">整体评价</span>
        <el-radio-group v-model="overallEvaluation" class="evaluation-radios">
          <el-radio value="A">A</el-radio>
          <el-radio value="B">B</el-radio>
          <el-radio value="C">C</el-radio>
        </el-radio-group>
      </div>
      <div class="evaluation-item">
        <span>A: 指标内容清楚适</span>
      </div>
      <div class="evaluation-item">
        <span>B: 指标内容清楚</span>
      </div>
      <div class="evaluation-item">
        <span>C: 指标内容清楚适</span>
      </div>
    </div>

    <div class="actions">
      <el-button @click="handleReset">重置</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>

    <el-dialog v-model="dialogVisible">
      <img class="preview-img" :src="dialogImageUrl" alt="Preview Image" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { curtainWallEvaluationAddOrUpdate, uploadImage, deleteImage } from "@/api/project/index.js";
import { ElMessage, ElMessageBox } from 'element-plus'
import { mediaBlobUrl } from "@/api/media/media.js"
const props = defineProps({
  params: Array,
  changeComp: Function
});

const dataSource = ref([]);
const overallEvaluation = ref('');
const dialogImageUrl = ref('')
const dialogVisible = ref(false)

const getUrl = async (row) => {
  if (!row.exampleImage) return;
  const keyArr = row.exampleImage.split(",");
  row.fileList = await Promise.all(
    keyArr.map(async (key) => {
      const { url } = await mediaBlobUrl(key);
      return { name: key, url };
    })
  );
};

const customUpload = async ({ file }, scopeData) => {
  const params = {
    id: scopeData.originalItem.curtainWallValue.id,
    evaluationId: scopeData.originalItem.curtainWallValue.evaluationId,
    projectId: scopeData.originalItem.curtainWallValue.projectId,
    files: file
  };
  try {
    const response = await uploadImage(params);
    if (response.code === 200) {
      const fileKey = response.data
      scopeData.exampleImage = fileKey;
    }
  } catch (error) {
    console.error("上传失败", error);
  }
};

const handleRemove = async (uploadFile, uploadFiles, row) => {
  console.log(uploadFile, uploadFiles, row);
  let res = await deleteImage({ id: row.originalItem.curtainWallValue.id, key: uploadFile.name });
  if (res && res.code == 200) {
    // 更新 exampleImage 和 fileList
    row.exampleImage = row.exampleImage.split(',').filter(key => key !== uploadFile.name).join(',');
    ElMessage.success("删除成功！");
  }
}

const handlePictureCardPreview = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url
  dialogVisible.value = true
}

// 解析传递过来的数组内容并构建表格数据
const parseData = (data) => {
  const result = [];
  data.forEach(item => {
    if (item.name === '整体评价') {
      overallEvaluation.value = item.curtainWallValue.overallEvaluation || '';
    } else if (item.child && item.child.length > 0) {
      item.child.forEach(child => {
        result.push({
          primaryIndex: item.name,
          overallEvaluation: child.curtainWallValue.overallEvaluation, // 确保解析并赋值 overallEvaluation
          secondaryIndex: child.name,
          exampleImage: child.curtainWallValue.fileKeys,
          fileList: [], // 新增 fileList
          originalItem: child, // 保存原始数据项

          numberOfSamples: child.curtainWallValue.numberOfSamples || '',
          trueRate: (child.curtainWallValue.trueRate || '').replace('%', ''),
        });
      });
    } else {
      result.push({
        primaryIndex: item.name,
        overallEvaluation: item.curtainWallValue.overallEvaluation, // 确保解析并赋值 overallEvaluation
        secondaryIndex: '',
        exampleImage: item.curtainWallValue.fileKeys,
        fileList: [], // 新增 fileList
        originalItem: item,// 保存原始数据项

        numberOfSamples: item.curtainWallValue.numberOfSamples || '',
        trueRate: (item.curtainWallValue.trueRate || '').replace('%', ''),
      });
    }
  });
  return result;
};

dataSource.value = parseData(props.params);

dataSource.value.forEach(row => {
  getUrl(row); // 确保正确获取 fileList
});

const handleReset = async () => {
  try {
    await ElMessageBox.confirm(
      '此操作将清空所有，确定吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    // 清空表格数据
    dataSource.value = dataSource.value.map(row => ({
      ...row,
      overallEvaluation: "",
      fileList: [],
      exampleImage: '', // 清空 exampleImage
      numberOfSamples: '', // 清空 numberOfSamples
      trueRate: '', // 清空 trueRate
    }));

    // 重置整体评价
    overallEvaluation.value = '';

    // 清空原始数据项中的值
    props.params.forEach(item => {
      if (item.curtainWallValue) {
        item.curtainWallValue.overallEvaluation = "";
        item.curtainWallValue.fileKeys = '';
        if (item.child && item.child.length > 0) {
          item.child.forEach(child => {
            child.curtainWallValue.overallEvaluation = "";
            child.curtainWallValue.fileKeys = '';          
          });
        }
      }
    });

    // 保存
    updateOriginalData();
    await curtainWallEvaluationAddOrUpdate(JSON.stringify(props.params));
  } catch {
    ElMessage.info('已取消重置');
  }
};

const updateOriginalData = () => {
  dataSource.value.forEach(row => {
    if (row.originalItem) {
      Object.assign(row.originalItem.curtainWallValue, {
        overallEvaluation: row.overallEvaluation,
        fileKeys: row.exampleImage,
        numberOfSamples: row.numberOfSamples,
        trueRate: row.trueRate+'%' // 确保 trueRate 以百分比形式保存
      });
    }
  });

  // 同步整体评价
  const overallEval = props.params.find(i => i.name === '整体评价');
  if (overallEval) {
    overallEval.curtainWallValue.overallEvaluation = overallEvaluation.value;
  }
};

// 保存前验证逻辑
const validateForm = () => {
  // 验证所有指标评价（使用some优化检测逻辑）
  if (dataSource.value.some(row => !row.overallEvaluation)) {
    ElMessage.warning('请填写所有指标的评价！');
    return false;
  }

  // 验证整体评价
  if (!overallEvaluation.value) {
    ElMessage.warning('请填写整体评价！');
    return false;
  }

  return true;
};

const handleSave = async () => {
  if (!validateForm()) return
  try {
    await ElMessageBox.confirm(
      '确定要保存吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    updateOriginalData();

    const res = await curtainWallEvaluationAddOrUpdate(JSON.stringify(props.params));
    if (res?.code === 200) {
      ElMessage.success("保存成功！")
    }

  } catch (error) {
    ElMessage.info('已取消保存');
  }
};

// 实现单元格合并
const spanMap = computed(() => {
  return dataSource.value.reduce((acc, row, index) => {
    if (!acc[row.primaryIndex]) {
      acc[row.primaryIndex] = { rowspan: 1, firstIndex: index };
    } else {
      acc[row.primaryIndex].rowspan++;
    }
    return acc;
  }, {});
});

const objectSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex === 0) {
    const spanData = spanMap.value[row.primaryIndex];
    return rowIndex === spanData.firstIndex ? { rowspan: spanData.rowspan, colspan: 1 } : { rowspan: 0, colspan: 0 };
  }
};

</script>

<style scoped lang="scss">
.container {
  padding: 10px;

  .headBtn {
    margin-bottom: 10px;
    text-align: right;
  }
}

.oneLevel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.inputSty {
  width: 150px;
}

.evaluation {
  margin-top: 20px;
  padding: 10px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #f9f9f9;
}

.evaluation-item {
  margin-bottom: 10px;
}

.evaluation-title {
  font-weight: bold;
  margin-right: 10px;
}

.evaluation-radios {
  display: inline-block;
}

.actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.preview-img {
  max-width: 100%;
  max-height: 80vh;
  /* 限制高度，防止超出视口 */
  display: block;
  margin: 0 auto;
}
</style>