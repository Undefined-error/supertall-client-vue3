<template>
  <div>
    <el-dialog v-model="dialogTableVisible" :title="title" width="800">
      <el-form :model="form" ref="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="16">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName" placeholder="请选择项目" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" style="display:block;margin:0 auto"
                       @click="selectProject">选择
            </el-button>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="楼层" prop="floor">
              <el-input-number v-model="form.floor" :precision="0" :step="1" clearable/>
            </el-form-item>

          </el-col>
          <el-col :span="12">
            <el-form-item label="长期服役" prop="longTermService">
              <el-input-number v-model="form.longTermService" :precision="5" :step="0.1"  clearable/>
            </el-form-item>

          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="去除桅杆" prop="removeMast">
              <el-input-number v-model="form.removeMast" :precision="5" :step="0.1"  clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="阶段" prop="stage">
              <el-input-number v-model="form.stage" :precision="0" :step="1"  clearable/>
            </el-form-item>
          </el-col>
        </el-row>

        <row>
          <el-col :span="12">
            <el-form-item label="竣工" prop="beCompleted">
              <el-input-number v-model="form.beCompleted" :precision="5" :step="0.1"  clearable/>
            </el-form-item>
          </el-col>
        </row>
        <el-form-item>
          <el-button type="primary" @click="submitForm">{{ isEdit ? '修改' : '添加' }}</el-button>
          <el-button @click="cancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <selectProject ref="selectProject" @checkEnter="checkEnter"/>

  </div>
</template>

<script>
import { getMode, addMode, updateMode} from "@/api/mode/index.js";
import selectProject from "../components/selectProject.vue"

export default {
  components: {
    selectProject
  },
  data() {
    return {
      dialogTableVisible: false,
      title: '',
      isEdit: false,
      form: {
        floor: null,
        beCompleted: null,
        longTermService: null,
        removeMast: null,
        stage: null,
        projectId: null,
        projectName: null
      },
      rules: {
        projectName: [
          { required: true, message: '请选择项目', trigger: 'blur' }
        ],
        floor: [
          { required: true, message: '请输入楼层', trigger: 'blur' }
        ],
        beCompleted: [
          { required: true, message: '请输入竣工信息', trigger: 'blur' }
        ],
        longTermService: [
          { required: true, message: '请输入长期服役信息', trigger: 'blur' }
        ],
        removeMast: [
          { required: true, message: '请输入去除桅杆信息', trigger: 'blur' }
        ],
        stage: [
          { required: true, message: '请输入阶段信息', trigger: 'blur' }
        ],

      },
    };
  },

  created() {

  },
  methods: {

    checkEnter(project) {
      console.log(project)
      this.form.projectName = project.name
      this.form.projectId = project.id
    },

    selectProject() {
      console.log("打开选择企业组件");
      this.$refs.selectProject.handleOpen();
    },

    reset() {
      this.form = {
        floor: null,
        beCompleted: null,
        longTermService: null,
        removeMast: null,
        stage: null,
        projectId: null,
        projectName: null
      };
    },

    edit(row) {
      this.isEdit = true;
      this.title = '修改安全结构';
      console.log("edit", row);
      this.loadData(row);
      this.dialogTableVisible = true;

    },

    handleOpen(row) {
      if (row ==null){
        console.log("init");
        this.title = '添加安全结构';
        this.isEdit = false;
      }else {
        this.title = '修改安全结构';
        this.isEdit = true;
        this.loadData(row.id);
      }
      this.dialogTableVisible = true;
    },

    async loadData(SafetyId) {
      const res = await getMode(SafetyId);
      if (res && res.code === 200) {
        this.form = res.data;
      } else {
        ElMessage.error('获取信息失败');
      }
    },

    async submitForm() {
      console.log("submitForm", this.form);
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.isEdit) {
            await this.updateMode();
          } else {
            await this.addMode();
          }
        } else {
          ElMessage.error('请填写所有必填字段');
        }
      });
    },

    async addMode() {
      console.log("addSafety", this.form)
      const res = await addMode(this.form);
      if (res && res.code === 200) {
        this.$message.success('添加成功');
        this.$emit('Refresh');
        this.$emit('Refresh');
        this.dialogTableVisible = false; // Close the dialog
        this.$refs.form.resetFields(); // Clear form validation

        this.reset();
      } else {
        ElMessage.error(res.msg || '添加失败');
      }
    },

    async updateMode() {
      const res = await updateMode(this.form);
      if (res && res.code === 200) {
        this.$message.success('修改成功');
        this.$emit('Refresh'); // Refresh the data list
        this.dialogTableVisible = false; // Close the dialog
        this.reset();
      } else {
        ElMessage.error(res.msg || '添加失败');
      }
    },

    cancel() {
      this.dialogTableVisible = false;
      this.reset();
      // this.$refs.form.resetFields();
    },
  },
};
</script>

<style scoped>
/* Add any specific styles here */
</style>
