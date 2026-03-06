<template>
  <div>
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="16">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName"  placeholder="请选择项目" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" style="display:block;margin:0 auto"
                       @click="selectProjectList">选择
            </el-button>
          </el-col>
        </el-row>
        <el-form-item label="楼层" prop="floor">
          <el-input v-model="form.floor" placeholder="请输入楼层"/>
        </el-form-item>
        <el-form-item label="最大层间位移交" prop="type" >
          <el-input v-model="form.type" placeholder="请输入最大层间位移交"/>
        </el-form-item>
        <el-form-item label="修正前x-dir" prop="agoXdir" >

<!--          <el-input-number v-model="form.agoXdir" :precision="2" :step="0.1" :max="10" />-->
          <el-input v-model="form.agoXdir" placeholder="请输入修正前x-dir"/>
        </el-form-item>
        <el-form-item label="修正后x-dir" prop="afterXdir">
          <el-input v-model="form.afterXdir" placeholder="请输入修正后x-dir"/>
        </el-form-item>
        <el-form-item label="修正前ydir" prop="agoYdir">
          <el-input v-model="form.agoYdir" placeholder="请输入修正前ydir"/>
        </el-form-item>
        <el-form-item label="修正后ydir" prop="afterYdir">
          <el-input v-model="form.afterYdir" placeholder="请输入修正后ydir"/>
        </el-form-item>
        <el-form-item label="x变化率" prop="xrate">
          <el-input v-model="form.xrate" placeholder="请输入x变化率"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="handleCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
   <selectProject ref="selectProjectRef" @getProject="getProject"/>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, defineProps, defineEmits, defineExpose } from 'vue';
import { ElMessage } from 'element-plus';
import selectProject from '@/components/SelectProject/index.vue';
import { listServiceability, getServiceability, delServiceability, addServiceability, updateServiceability } from "@/api/project_management/serviceability/index.js";
const open = ref(false);
const title = ref(null);
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '操作',
  },
  id: {
    type: Number,
    default: 0,
  },
});

const data = reactive({
  form: {
    floor: null,
    agoXdir: null,
    afterXdir: null,
    type: null,
    agoYdir: null,
    afterYdir: null,
    projectId: null,
    projectName: null,
    xrate: null,
  },
  rules: {
    // floor: [{ required: true, message: '楼层不能为空', trigger: 'blur' }],
    // type: [{ required: true, message: '最大层间位移交不能为空', trigger: 'blur' }],
    // agoXdir: [{ required: true, message: '修正前x-dir不能为空', trigger: 'blur' }],
    // afterXdir: [{ required: true, message: '修正后x-dir不能为空', trigger: 'blur' }],
    // agoYdir: [{ required: true, message: '修正前ydir不能为空', trigger: 'blur' }],
    // afterYdir: [{ required: true, message: '修正后ydir不能为空', trigger: 'blur' }],
    // xRate: [{ required: true, message: 'x变化率不能为空', trigger: 'blur' }],
    projectName: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  },
});

const { form, rules } = toRefs(data);
const formRef = ref(null);
const isEdit = ref(false);
const selectProjectRef = ref(null);

const handleOpen = (row) => {
  if (row && row.id) {
    isEdit.value = true;
    title.value = '修改';
    const res=getServiceability(row.id).then(res => {
      if (res.code === 200) {
        form.value = res.data;
      } else {
        ElMessage.error(res.msg || '获取数据失败');
      }
    });
    form.value = res;
  } else {
    isEdit.value = false;
    title.value = '新增';
    form.value = {};
  }
  open.value = true; // 打开对话框
};

const handleCancel = () => {
  open.value = false; // 关闭对话框
  if (formRef.value) {
    formRef.value.resetFields(); // 使用 element-plus 提供的 resetFields 方法清空表单
  }
};

const selectProjectList = () => {
  console.log('选择项目');
  selectProjectRef.value.handleOpen();
};

const getProject = (project) => {
  form.value.projectId = project.id;
  form.value.projectName = project.name;
};

const submitForm = async () => {
    const valid = await formRef.value.validate();
    console.log('valid', valid)
    if (valid) {
      if (isEdit.value === true) {
        await updateForm(form.value);
      }else {
        await addForm(form.value);
      }
    }

};

const updateForm = async (data) => {
  const res = await updateServiceability(data);
  if (res.code === 200) {
    console.log("结果："+res)
    form.valueOf =res.data
    ElMessage.success('修改成功');
    emit('success', res);
    open.value = false;
  } else {
    ElMessage.error(res.msg || '修改失败');
  }
};

const addForm = async (data) => {
  console.log("addForm", data);
  const res = await addServiceability(data);
  if (res.code === 200) {
    ElMessage.success('提交成功');
    emit('success', res);
    open.value = false;
  }else {
    ElMessage.error(res.msg || '修改失败');
  }
}

const emit = defineEmits(['cancel', 'success']);

defineExpose({  // 暴露给父组件方法
  handleOpen,
});

</script>

<style scoped lang="scss">

</style>
