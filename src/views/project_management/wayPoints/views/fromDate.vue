<template>
  <div>
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <!-- 文件上传组件 -->
        <el-form-item label="航拍图片" prop="files">
          <el-upload
              ref="uploadRef"
              v-model:file-list="fileList"
              :multiple="true"
              :limit="10"
              :auto-upload="false"
              list-type="picture-card"
              accept="image/*"
              :on-exceed="handleExceed"
              :on-change="handleFileChange"
              :on-remove="handleRemove"
              :file-list="fileList"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">
                请上传航拍图片（支持批量上传，最多10个文件）
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <!-- 上传状态 -->
        <div v-if="uploading" class="upload-status">
          <el-progress
              :percentage="uploadProgress"
              :status="uploadStatus"
              :stroke-width="16"
              striped
              striped-flow
          />
          <div class="status-info">
            <span v-if="!uploadComplete">
              正在上传 {{ currentFileName || '文件' }}...
            </span>
            <span v-else>
              上传完成！成功 {{ successCount }} 个，失败 {{ uploadErrors.length }} 个
              <span v-if="successCount === 0 && uploadErrors.length > 0" class="all-failed">
                (所有文件上传失败)
              </span>
              <span v-else-if="uploadErrors.length > 0" class="partial-failed">
                (部分文件上传失败)
              </span>
            </span>
          </div>
        </div>

        <!-- 错误信息展示 -->
        <el-alert
            v-if="uploadErrors.length > 0"
            :title="`上传错误 (${uploadErrors.length}个文件失败)`"
            type="error"
            class="error-alert"
            show-icon
            closable
        >
          <ul class="error-list">
            <li v-for="(error, index) in uploadErrors" :key="index">
              <strong>{{ error.name }}</strong>: {{ error.message }}
            </li>
          </ul>
        </el-alert>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button
              type="primary"
              @click="submitUpload"
              :loading="uploading"
              :disabled="fileList.length === 0 || uploading"
          >
            {{ uploadComplete ? '重新上传' : '开始上传' }}
          </el-button>
          <el-button
              @click="handleCancel"
              :disabled="uploading && !uploadComplete"
          >
            关闭
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { uploadDjiPhotos } from "@/api/project_management/waypoint"

const emit = defineEmits(['success'])

// 上传状态
const uploadRef = ref(null)
const fileList = ref([])
const uploadErrors = ref([])
const uploading = ref(false)
const uploadComplete = ref(false)
const successCount = ref(0)
const uploadProgress = ref(0)
const currentFileName = ref('')
const progressInterval = ref(null)

// 对话框状态
const open = ref(false)
const title = ref('上传航拍图片')
const form = reactive({ files: [] })
const rules = reactive({
  files: [{ required: true, message: '请选择要上传的文件', trigger: 'change' }]
})

// 计算属性
const uploadStatus = computed(() => {
  return uploadErrors.value.length > 0 ? 'exception' : 'success'
})

// 文件变化处理
const handleFileChange = (file, files) => {
  fileList.value = files
  uploadComplete.value = false
  uploadErrors.value = []
}

// 文件移除处理
const handleRemove = (file, files) => {
  fileList.value = files
  uploadErrors.value = uploadErrors.value.filter(e => e.uid !== file.uid)
}

// 处理文件超出限制
const handleExceed = () => {
  ElMessage.warning('最多可上传10个文件')
}

// 开始模拟进度
const startProgressSimulation = () => {
  // 清除之前的定时器
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }

  // 重置进度
  uploadProgress.value = 0

  // 随机选择第一个要显示的文件名
  if (fileList.value.length > 0) {
    currentFileName.value = fileList.value[0].name
  }

  // 开始模拟进度
  progressInterval.value = setInterval(() => {
    if (uploadProgress.value < 90) {
      // 随机增加进度，模拟真实上传
      const increment = Math.floor(Math.random() * 5) + 1
      uploadProgress.value = Math.min(uploadProgress.value + increment, 90)

      // 随机切换显示的文件名（模拟多个文件上传）
      if (Math.random() > 0.7 && fileList.value.length > 1) {
        const randomIndex = Math.floor(Math.random() * fileList.value.length)
        currentFileName.value = fileList.value[randomIndex].name
      }
    }
  }, 300)
}

// 提交上传
const submitUpload = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请先选择要上传的文件')
    return
  }

  // 重置状态
  uploadErrors.value = []
  successCount.value = 0
  uploading.value = true
  uploadComplete.value = false
  uploadProgress.value = 0

  // 开始模拟进度
  startProgressSimulation()

  try {
    // 准备FormData
    const formData = new FormData()
    fileList.value.forEach(file => {
      formData.append('files', file.raw || file)
    })

    // 执行上传
    const res = await uploadDjiPhotos(formData)

    // 上传完成，直接跳到100%
    clearInterval(progressInterval.value)
    uploadProgress.value = 100

    if (res.code === 200) {
      successCount.value = res.data.success
      
      // 处理失败的上传
      if (res.data.failed > 0 && res.data.failedDetails) {
        res.data.failedDetails.forEach(failedFile => {
          uploadErrors.value.push({
            uid: Date.now() + Math.random(),
            name: failedFile.fileName,
            message: failedFile.reason || '上传失败'
          })
        })
      }

      if (res.data.failed === 0) {
        ElMessage.success('所有文件上传成功')
        emit('success')
      } else if (res.data.success > 0) {
        ElMessage.warning(`部分文件上传成功，${res.data.failed}个文件失败`)
      } else {
        ElMessage.error('所有文件上传失败')
      }
    } else {
      throw new Error(res.msg || '上传失败')
    }
  } catch (error) {
    clearInterval(progressInterval.value)
    uploadProgress.value = 100 // 仍然显示完成

    console.error('上传失败:', error)
    uploadErrors.value.push({
      uid: Date.now(),
      name: '批量上传',
      message: error.message || '上传过程中发生错误'
    })
    ElMessage.error('上传失败: ' + (error.message || '未知错误'))
  } finally {
    uploading.value = false
    uploadComplete.value = true
  }
}

// 取消操作
const handleCancel = () => {
  if (uploading.value && !uploadComplete.value) {
    ElMessage.warning('上传正在进行中，请等待完成')
    return
  }

  // 清除定时器
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
    progressInterval.value = null
  }

  // 重置状态
  fileList.value = []
  uploadErrors.value = []
  uploadProgress.value = 0
  open.value = false
  uploadComplete.value = false

  // 在关闭对话框后触发父组件刷新
  emit('success')
}

// 暴露给父组件的方法
const handleOpen = () => {
  open.value = true
}

defineExpose({
  handleOpen
})
</script>

<style scoped>
.error-alert {
  margin-top: 15px;
}

.error-list {
  margin: 0;
  padding-left: 20px;
}

.error-list li {
  margin: 5px 0;
  line-height: 1.5;
}

.upload-status {
  margin: 15px 0;
}

.status-info {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  text-align: center;
}

.all-failed {
  color: var(--el-color-error);
}

.partial-failed {
  color: var(--el-color-warning);
}

:deep(.el-upload-list__item) {
  transition: all 0.3s ease;
}

:deep(.el-upload-list__item:hover) {
  transform: translateY(-2px);
}
</style>