# 项目简介

将可实现5个种类（包含背景为6）的遥感图像语义分割模型搭载于静态网页。前端技术栈为vue3，模型文件类型为onnx。

## 预览

![首页](public/home.jpg)
![推理结果](public/result.jpg)

# 注意事项

1. 下载相关模块。下载element-plus,onnxruntime-web

2. 放入模型文件。本代码不提供onnx文件，将onnx文件放入public文件夹（若放入src文件夹下，模型无法正确加载）

3. 检查推理后端。若无法进行推理，打开开发者工具的网络板块，查看wasm文件的请求网址。若非.../node_modules/...，则将node_modules目录下搜索得到的三个wasm文件复制至请求网址对应文件夹下