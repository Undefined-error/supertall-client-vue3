<script>
import {listDept} from "@/api/system/dept.js";
import TreeCheckboxSelect from "@/components/TreeCheckboxSelect"
// import  { TreeSelect } from "ant-design-vue";


export default {

  components: {TreeCheckboxSelect},

   created() {

     (async () => {

       let depList = await this.getListDept();

       this.depList = depList;

       this.departmentList = this.tree(depList);



     })()

  },

  methods: {

     tree(data, parentId = 0) {

      let list = [];

      for (let i = 0; i < data.length; i++) {

        if(data[i].parentId === parentId) {
          data[i].checked = true;
          data[i].children = this.tree(data, data[i].deptId);
          list.push(data[i]);
        }
      }

      return list;

    },

     getCheckedDept() {

        return this.$refs.deptTree.getCheckedKeys();
     },

    setCheckedDept(checkedDeptIds) {
      console.log(checkedDeptIds)
      console.log("checkedDeptIds")
      this.$refs.deptTree.setCheckedKeys(checkedDeptIds);
    },
     async getListDept()  {
        let res = await listDept();
        if(res.code === 200){
          return res.data;
        }
        return [];
    }
    // getCheckedNodes() {
    //   console.log(this.$refs.tree.getCheckedNodes());
    // },
    // getCheckedKeys() {
    //   console.log(this.$refs.tree.getCheckedKeys());
    // },
    // setCheckedNodes() {
    //   this.$refs.tree.setCheckedNodes([{
    //     id: 5,
    //     label: '二级 2-1'
    //   }, {
    //     id: 9,
    //     label: '三级 1-1-1'
    //   }]);
    // },
    // setCheckedKeys() {
    //   this.$refs.tree.setCheckedKeys([3]);
    // },
    // resetChecked() {
    //   this.$refs.tree.setCheckedKeys([]);
    // }
    ,
    selectDepId(event, eventData) {


       if(event.children.length > 0) {
         return false;
       }
       if(eventData){

          this.selectedKeys = [event.deptId]

       } else {

         this.selectedKeys = [];

       }
      // this.$refs.deptTreeNode.setCheckedNodes([event.deptId + ""]);
      // this.tree(this.depList);
      this.$refs.deptTreeNode.setChecked([])
      this.$refs.deptTreeNode.setChecked([event.deptId + ""])

    }
  },

  data() {
    return {

      depList:[],

      selectedKeys: [],

      departmentList: [],

      defaultProps: {
        value: "deptId",
        children: 'children',
        label: 'deptName'
      }

    };
  }
};
</script>

<template>
  <div>
<!--    <el-tree-->
<!--        ref="deptTreeNode"-->
<!--        :checkable="true"-->
<!--        :data="departmentList"-->
<!--        :show-checkbox="false"-->
<!--        defaultExpandAll-->
<!--        :checkedKeys="selectedKeys"-->
<!--        node-key="deptId"-->
<!--        highlight-current-->
<!--        :props="defaultProps"-->
<!--        :check-strictly="true"-->
<!--        :onCheckChange = "selectDepId">-->
<!--    </el-tree>-->


    <TreeCheckboxSelect
        ref="deptTree"
        show-checkbox
        v-model:value="selectedKeys"
        show-search
        style="width: 400px"
        :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
        placeholder="请选择部门"
        allow-clear
        tree-default-expand-all
        :options="departmentList"
        :obj-map="defaultProps"

    >
      <!--      <template #title="{ value: val, label }">-->
      <!--        <b v-if="val === 'parent 1-1'" style="color: #08c">sss</b>-->
      <!--        <template v-else>{{ label }}</template>-->
      <!--      </template>-->
    </TreeCheckboxSelect>

  </div>
</template>

<style scoped lang="scss">

</style>
