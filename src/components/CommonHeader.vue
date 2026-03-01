<script setup>
import {ref,computed} from 'vue'
import {useRouter} from 'vue-router'
import {HomeFilled, House} from "@element-plus/icons-vue";
const router=useRouter()
const toHome=()=>{router.push({ path: '/' })}
</script>

<template>
  <div class="header">
      <el-button @click="toHome" class="btn">
      <el-icon><HomeFilled /></el-icon>
      </el-button>
  </div>
</template>

<style lang="less" scoped>
.header{
  width: 100%;
  height: 100%;
  background-color: #fff;
}
.btn{
  height: 59px;
  padding: 0 20px;
  border: none !important;
  border-radius: 0 !important;
}
</style>