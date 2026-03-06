<template>
  <div>
    <keep-alive>
      <component :is="currentComp" :params="currentParams" :changeComp="changeComp" :key="currentCompKey"></component>
    </keep-alive>
  </div>
</template>

<script setup>
import { ref, markRaw } from 'vue';
import Nape from './nape.jsx';
import RecDetail from '../recDetail/index.vue';

const currentComp = ref(markRaw(Nape));
const currentParams = ref(null);
const currentCompKey = ref(0)

const changeComp = (comp, params = []) => {
  const targetObj = {
    "RecDetail": markRaw(RecDetail),
    "Nape": markRaw(Nape)
  };
  currentCompKey.value++;
  currentComp.value = targetObj[comp];
  currentParams.value = params; // 再设置为新的参数
};
</script>

<style scoped lang="scss"></style>