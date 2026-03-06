<template>
  <div>
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="通道1" prop="pass1">
          <el-input v-model="form.pass1" placeholder="请输入通道1"/>
        </el-form-item>
        <el-form-item label="通道2" prop="pass2" >
          <el-input v-model="form.pass2" placeholder="请输入通道2"/>
        </el-form-item>
        <el-form-item label="通道3" prop="pass3" >
          <el-input v-model="form.pass3" placeholder="请输入通道3"/>
        </el-form-item>
        <el-form-item label="通道4" prop="pass4">
          <el-input v-model="form.pass4" placeholder="请输入通道4"/>
        </el-form-item>
        <el-form-item label="通道5" prop="pass5">
          <el-input v-model="form.pass5" placeholder="请输入通道5"/>
        </el-form-item>
        <el-form-item label="通道6" prop="pass6">
          <el-input v-model="form.pass6" placeholder="请输入通道6"/>
        </el-form-item>
        <el-form-item label="通道7" prop="pass7">
          <el-input v-model="form.pass7" placeholder="请输入通道7"/>
        </el-form-item>
        <el-form-item label="通道8" prop="pass8">
          <el-input v-model="form.pass8" placeholder="请输入通道8"/>
        </el-form-item>
        <el-form-item label="风向1" prop="wind1">
          <el-input v-model="form.wind1" placeholder="请输入风向1"/>
        </el-form-item>
        <el-form-item label="风向1" prop="wind2">
          <el-input v-model="form.wind2" placeholder="请输入风向2"/>
        </el-form-item>

      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="handleCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, toRefs, defineProps, defineEmits, defineExpose } from 'vue';
import { ElMessage } from 'element-plus';
import {
  listVibrate,
  getVibrate,
  addVibrate,
  updateVibrate,
  delVibrate
} from "@/api/project_management/windvibrate/index.js";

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
    pass1: null,
    pass2: null,
    pass3: null,
    pass4: null,
    pass5: null,
    pass6: null,
    pass7: null,
    pass8: null,
    wind1: null,
    wind2: null,
  },
  rules: {
    pass1: [
      { required: true, message: '请输入通道1', trigger: 'blur' },
    ],
    pass2: [
      { required: true, message: '请输入通道2', trigger: 'blur' },
    ],
    pass3: [
      { required: true, message: '请输入通道3', trigger: 'blur' },
    ],
    pass4: [
      { required: true, message: '请输入通道4', trigger: 'blur' },
    ],
    pass5: [
      { required: true, message: '请输入通道5', trigger: 'blur' },
    ],
    pass6: [
      { required: true, message: '请输入通道6', trigger: 'blur' }, 
    ],
    pass7: [
      { required: true, message: '请输入通道7', trigger: 'blur' }, 
    ],
    pass8: [
      { required: true, message: '请输入通道8', trigger: 'blur' },
     ],
    wind1: [
      { required: true, message: '请输入风向1', trigger: 'blur' },  
    ],
    wind2: [
      { required: true, message: '请输入风向2', trigger: 'blur' }, 
    ]

  },
});

const { form, rules } = toRefs(data);
const formRef = ref(null);
const isEdit = ref(false);

const handleOpen = (row) => {
  console.log(row)
  if (row && row.id) {
    isEdit.value = true;
    title.value = '修改';
    getVibrate(row.id).then(res => {
      if (res.code === 200) {
        form.value = res.data;
      } else {
        ElMessage.error(res.msg || '获取数据失败');
      }
    });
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
};


const submitForm = async () => {
  if (formRef.value) {
    const valid = await formRef.value.validate();
    console.log('valid', valid);
    if (valid) {
      // 确保 form.value 存在
      if (form.value) {
        if (isEdit.value) {
          await updateForm(form.value);
        } else {
          await addForm(form.value);
        }
      } else {
        ElMessage.error('表单数据未正确初始化');
      }
    }
  } else {
    ElMessage.error('表单引用未正确初始化');
  }
};

const updateForm = async (data) => {
    const res = await updateVibrate(data);
    if (res.code === 200) {
        console.log("结果：" + JSON.stringify(res))
        ElMessage.success('修改成功');
        open.value = false;
        emit('success', res);

    } else {
        ElMessage.error(res.msg || '修改失败');
    }
};

const addForm = async (data) => {
  console.log("addForm", data);
  const res = await addVibrate(data);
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
