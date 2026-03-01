<script setup>
import {ref,getCurrentInstance,onMounted,reactive} from 'vue'
import {useRoute, useRouter} from 'vue-router'

const route=useRoute()
const router=useRouter()
const click1=()=>{router.push({ path: '/detection' })}
const click2=()=>{router.push({ path: '/recognition' })}
const isHover1=ref(false)
const isHover2=ref(false)

</script>

<template>
    <div>
      <el-row class="home">
      <el-col class="left"  :class="{ 'active1': isHover1 }">
        <div class="text">
          多模态遥感数据智能解译
          <p>Multimodal Remote Sensing Data Intelligent Interpretation</p></div>
        <div class="bu1">
        <el-button round
                   @click="click1"
                   @mouseenter="isHover1 = true"
                   @mouseleave="isHover1 = false"
                   :style="{
        height: '50px',
        padding: '0 50px',
        fontSize: '20px',
      }">地物识别</el-button>
        </div>
      </el-col>

      </el-row>
    </div>

</template>

<style scoped lang="less">
.home{
  height: 100vh;
  overflow: hidden;
  .left{
    width: 100%;
    background-image:
        linear-gradient(rgba(10, 40, 70, 1), rgba(0, 0, 0, 0)),
        url("../assets/images/left.jpg");
    background-size: cover;
    .text{
      position: absolute;
      z-index: 999;
      color: white;
      font-size: 100px;
      font-family: 黑体;
      margin-top: 30vh;
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    .text p{
      font-size: 30px;
      font-family: Arial, sans-serif;
      text-align: center;
    }
    &.active1{
      background-image:
          url("../assets/images/left.jpg");
    }
    .bu1{
      margin-top: 70vh;
      text-align: center;
    }
  }

}
</style>