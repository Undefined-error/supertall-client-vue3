<script setup>
defineProps({
  title: {
    type: String,
    default: '默认标题',
  },
});
</script>

<template>
  <div class="CustomHeader_container">
    <div class="CustomHeader_title">{{title}}</div>
    <slot name="other" />
  </div>
</template>

<style scoped lang="scss">
.CustomHeader_container{
  width: inherit;
  height: 40px;
  background: url("@/assets/svg/common_header.svg") no-repeat left center;
  background-size: auto 100%; /* 高度铺满，不拉伸宽度 */
  display: flex;
  justify-content: space-between;
  align-items: center;
  .CustomHeader_title{
    text-indent: 70px;
    font-family: Source Han Sans CN, Source Han Sans CN;
    font-weight: 500;
    font-size: 20px;
    color: #FFFFFF;
  }
}
</style>