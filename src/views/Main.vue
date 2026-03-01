<script setup>
import CommonHeader from "@/components/CommonHeader.vue";
</script>

<template>
  <div class="common-layout">
    <el-container class="lay-container">
        <el-header class="el-header">
          <common-header />
        </el-header>
        <div>
          <router-view />
        </div>
      </el-container>
  </div>
</template>

<style scoped lang="less">
.common-layout,.lay-container{
  height: 100%;
}
.el-header{
  padding: 0 !important;
  border-bottom: 1px solid #ddd;
}
</style>