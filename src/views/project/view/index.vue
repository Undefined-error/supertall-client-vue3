<template>
  <div style="width:100%;height: calc(100vh - 100px)">
    <model-viewer style="width: 100%; height: 100%;" alt="Ready Player Me Avatar"
        camera-controls
        :src="modelSrc"
        shadow-intensity="1"
        touch-action="pan-y">
    </model-viewer>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import '@google/model-viewer';
import {useRoute} from "vue-router";
import {getDirList} from '@/api/model/SxProject'

const modelSrc = ref(''); // 初始化一个空字符串


onMounted(async () => {
  const route = useRoute();
  const projectId = route.query.projectId;
  let res = await getDirList(projectId)
  if(res.code == 200){
      let reg = new RegExp(/\.(glb|gltf|obj|fbx)$/)
      let textFileName = ""
      res.data.map(v=>{
          if(reg.test(v)){
              textFileName = `${v}`
          }
      })
      console.log(textFileName)
      if(textFileName){
          modelSrc.value = `http://localhost:8080/dev-api/project/model/`+projectId
      }else{
          message.error('没有找到模型文件')
      }

  }else{

      message.error(res.msg||res.error)
  }
});


</script>
