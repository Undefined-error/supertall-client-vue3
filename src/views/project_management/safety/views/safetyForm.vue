<template>
  <div>
    <el-dialog v-model="dialogTableVisible" :title="title" width="800">
      <el-form :model="form" ref="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="16">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName"  placeholder="请选择项目" disabled/>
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
            <el-form-item label="初始频率" prop="startFrequency">
              <el-input-number v-model="form.startFrequency" :precision="3" :step="0.1"  clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="倾斜率限值" prop="inclinationLimit">
              <el-input-number v-model="form.inclinationLimit" :precision="3" :step="0.1" clearable />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="当前频率" prop="nowFrequency">
              <el-input-number v-model="form.nowFrequency" :precision="3" :step="0.1"  clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="倾斜率" prop="inclination">
              <el-input-number v-model="form.inclination" :precision="3" :step="0.1"  clearable/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="安全等级" prop="safeLevel">
              <el-select v-model="form.safeLevel" placeholder="请输入安全等级" clearable>
                <el-option label="健康" value="1"/>
                <el-option label="安全" value="0"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择类型" clearable>
                <el-option label="频率" value="1"/>
                <el-option label="倾斜" value="0"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="日期" prop="time">
              <el-date-picker
                  v-model="form.time"
                  type="date"
                  placeholder="请选择日期"

              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" @click="submitForm">{{ isEdit ? '修改' : '添加' }}</el-button>
          <el-button @click="cancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <selectProject ref="selectProject" @checkEnter="checkEnter" />

  </div>
</template>

<script>
import {getSafety, addSafety, updateSafety} from "@/api/system/safety";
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
        projectName: '',// 项目
        startFrequency: null,// 初始频率
        nowFrequency: null,// 当前频率
        inclination: null,// 倾斜率
        safeLevel: '0', //安全等级
        type: '0',//  类型
        inclinationLimit: null,//  倾斜率限值
        time: null // 日期
      },
      rules: {
        projectName: [
          { required: true, message: '请选择项目', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '请选择类型', trigger: 'blur' }
        ],
        // startFrequency: [
        //   { required: true, message: '请输入初始频率', trigger: 'blur' }
        // ],
        // nowFrequency: [
        //   { required: true, message: '请输入当前频率', trigger: 'blur' }
        // ],
        // inclination: [
        //   { required: true, message: '请输入倾斜率', trigger: 'blur' }
        // ],
        safeLevel: [
          { required: true, message: '请选择安全等级', trigger: 'blur' }
        ],
        // inclinationLimit: [
        //   { required: true, message: '请输入倾斜率限值', trigger: 'blur' }
        // ],
        time: [
          { required: true, message: '请选择日期', trigger: 'blur' }
        ],
      },
    };
  },

  created() {

  },
  methods: {

    checkEnter(project){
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
        userid: '',
        projectName: '',
        startFrequency: null, // 初始频率
        nowFrequency: null,   // 当前频率
        inclination: null,    // 倾斜率
        safeLevel: '0',
        type: '0',
        inclinationLimit: null, // 倾斜率限值
        time: ''
      };
    },

    edit(row) {
      this.isEdit = true;
      this.title = '修改安全结构';
      console.log("edit", row);
      this.loadData(row);
      this.dialogTableVisible = true;

    },

    add() {

      console.log("init");
      this.title = '添加安全结构';
      this.isEdit = false;
      this.dialogTableVisible = true;
      // this.$refs.form.resetFields();

    },

    async loadData(SafetyId) {
      const res = await getSafety(SafetyId);
      if (res && res.code === 200) {
        this.form = res.data;
        this.form.type =res.data.type.toString();
      } else {
        ElMessage.error('获取信息失败');
      }
    },

    async submitForm() {
      console.log("submitForm", this.form);
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (this.isEdit) {
            await this.updateSafety();
          } else {
            await this.addSafety();
          }
        } else {
          ElMessage.error('请填写所有必填字段');
        }
      });
    },

    async addSafety() {
      console.log("addSafety", this.form)
      const res = await addSafety(this.form);
      if (res && res.code === 200) {
        this.$message.success('添加成功');
        this.$emit('Refresh');
        this.dialogTableVisible = false; // Close the dialog
        this.$refs.form.resetFields(); // Clear form validation
        this.reset();
      } else {
        ElMessage.error(res.msg || '添加失败');
      }
    },

    async updateSafety() {
      const res = await updateSafety(this.form);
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
      // this.$refs.form.resetFields();
    },
  },
};
</script>

<style scoped>
/* Add any specific styles here */
</style>
