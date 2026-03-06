<template>
  <div>
    <el-dialog v-model="visible" :title="title" @close="close"  width="800">
      <div>
        <el-form ref="form" :model="form" :rules="rules" label-width="80px" >

          <!--          <el-form-item label="项目名称" prop="projectNo">-->
          <!--              <el-input-->
          <!--                  v-model="form.projectNo"-->
          <!--                  placeholder="请输入项目名称"-->
          <!--                  @keyup.enter="handleQuery"-->
          <!--                  @clear="resetForm"-->
          <!--                  clearable />-->
          <!--          </el-form-item>-->
          <!--                 <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>-->
        </el-form>

        <el-table
            v-loading="loading"
            :data="ProjectList"
            ref="onlyOne"
            @row-click="setRowClick"
            @selection-change="handleSelectionChange"
            :highlight-current-row="true"
            @current-change="handleCurrentChange"
        >
          <el-table-column
              type="radio"
              label="选择"
              width="50"
          />
          <el-table-column label="项目ID" align="center"  prop="id" />
          <el-table-column label="项目名称" :show-overflow-tooltip="true" align="center" prop="name" />
        </el-table>
        <el-pagination
            v-show="total>0"
            :current-page="form.pageNum"
            :page-sizes="[10, 20, 30, 50]"
            :page-size="form.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @current-change="handleSizeChange"
        />

        <el-button
            type="primary"
            style="display:block;margin:30px auto 0px auto"
            @click="submitProject"
        >确 定</el-button>

      </div>
    </el-dialog>
  </div>
</template>


<script>
import {  queryProjectList as queryList } from "@/api/project/index.js";
export default {
  data() {
    return {
      visible: false,
      title: '选择项目',
      loading: false,
      total: 0,
      form: {
        pageNum: 1,
        pageSize: 10,
        projectNo: '',
        projectName: '',

      },
      ProjectList: [],
      rules: {},

      checkEnter:null,
    }
  },
  methods: {
    //提交项目信息
    submitProject() {
      if (!this.checkEnter) {
        this.$message({
          message: '请选择一条数据',
          type: 'warning'
        });
      } else {
        console.log(this.checkEnter);
        this.$emit('getProject', this.checkEnter);
        this.closeVisible()
      }
    },

    handleSizeChange(pageNum) {
      this.form.pageNum = pageNum;
      this.queryList();
    },

    setRowClick(row) {
      // this.$refs.onlyOne.toggleRowSelection(row);
    },

    handleQuery() {
      this.queryList()
    },

    resetQuery() {
      this.form = {}
      this.queryList()
    },

    handleOpen() {
      console.log("打开选择企业组件", this.form);
      this.visible = true;
    },

    closeVisible() {
      this.visible = false
    },

    resetForm(){
      this.form = {}
    },

    queryList() {
      this.loading = true;
      queryList(this.form).then(res => {
        this.ProjectList = res.data;
        this.total = res.total;
        this.loading = false;
        console.log('查询结果', res);
      }).catch(error => {
        console.error('查询项目列表失败', error);
        this.loading = false;
      });
    },

    handleSelectionChange(selection) {
      if (selection && selection.length > 0) {
        this.checkEnter = selection[0];
      } else {
        this.checkEnter = null;
      }
    },

    handleCurrentChange(currentRow) {
      this.checkEnter = currentRow;
    }

  },
  created() {

  },
  mounted() {
    this.queryList();
  }
}

</script>



<style scoped lang="scss">

</style>
