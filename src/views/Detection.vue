<script setup>
import {ref, getCurrentInstance, onMounted, reactive, computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ImageProcessor} from '../utils/imageProcessor.js';
import {OnnxHelper} from '../utils/onnxHelper.js';
import {ImageRestore} from '../utils/imageRestore.js';

const route=useRoute()
const router=useRouter()
const back=()=>{router.push({ path: '/home' })}

const fileList = ref([])
const imgResult = ref(null)
const textResult = ref([])
const colorList = ['Black','Red', 'Green', 'Blue','Yellow','Pink']

const imageProcessor = new ImageProcessor();
const onnxHelper = new OnnxHelper();
const imageRestore = new ImageRestore();

const handleImg=async()=>{
  try{
  console.log(fileList.value);
  const raw = fileList.value.length > 0 ? fileList.value[0].raw : null;
  const imgData=await imageProcessor.processor(raw);
  const tes=await onnxHelper.runInference(imgData);
  const res=await imageRestore.restore(tes);
  imgResult.value = res.imgmask;
  textResult.value = res.percentages;
  }catch (error) {
    console.error('处理过程出错:', error);
}
}

const handleRemove = (uploadFile, uploadFiles) => {
  console.log(uploadFile, uploadFiles)
}
const handlePreview = (file) => {
  console.log(file)
}

const columns = computed(() =>
    textResult.value.map((_, index) => ({
      prop: `col${index + 1}`,
      label: String(index + 1)
    }))
)

// 转置后的表格数据
const tableData = computed(() => {
  const colorRow = {label: '颜色'}
  const probabilityRow = {label: '概率'}


  textResult.value.forEach((val, index) => {
    colorRow[`col${index + 1}`] = colorList[index] || ''
    probabilityRow[`col${index + 1}`] = val
  })

  return [colorRow,probabilityRow]
})


onMounted(async () => {
  try {
    await onnxHelper.initModel('/model.onnx');
  } catch (error) {
    console.error('模型初始化失败：', error);
  }
});
</script>

<template>
  <div class="container">
    <el-row justify="center">
      <div class="blueBorder1">
        <el-row>
          <p class="text">地物识别</p>
        </el-row>
        <el-row>
          <p style="color: #777"><span>※</span>上传图片以获取结果</p>
        </el-row>
        <el-row>
          <el-upload
              v-model:file-list="fileList"
              class="upload-demo"
              action="#"
              :auto-upload="false"
              :on-preview="handlePreview"
              :on-remove="handleRemove"
              list-type="picture"
          >
            <el-button type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">
                jpg/png files with a size more smaller more fast
              </div>
            </template>
          </el-upload>
        </el-row>
        <el-row justify="center">
          <el-button @click="back">返回</el-button>
          <el-button type="primary" @click="handleImg">确认</el-button>
        </el-row>
      </div>
    </el-row>
    <el-row justify="center">
      <div class="blueBorder2">
      <img v-if="imgResult" :src="imgResult" alt="生成的图片" style="max-width: 20%; height: auto;"/>
        <div v-if="textResult && textResult.length">
          <el-table :data="tableData" border style="width: 100%">
            <!-- 第一列 -->
            <el-table-column prop="label" label="类别" />

            <!-- 动态生成的转置列 -->
            <el-table-column
                v-for="col in columns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
            />
          </el-table>
      </div>
      </div>
    </el-row>
  </div>
</template>

<style scoped lang="less">
.container {
  padding: 30px 50px;
  .blueBorder1 {
    width: 80%;
    padding: 20px 20px;
    background-color: #D5E7FE;
    border-radius: 15px;
    .text{
      font-size: 30px;
    }
  }
  .blueBorder2 {
    width: 80%;
    padding: 20px 20px;
    background-color: #D5E7FE;
    border-radius: 15px;
    display: flex;
    gap: 50px;
    align-items: center;
  }
}
.el-row {
  margin-bottom: 20px;
}
.upload-demo {
  width: 100%;
}
</style>