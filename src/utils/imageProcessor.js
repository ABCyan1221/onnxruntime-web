/*
图像预处理模块
输入：jpg，输出：张量
 */

import * as ort from 'onnxruntime-web';

export class ImageProcessor {
    constructor() {
        // ImageNet数据集的均值和标准差（RGB顺序）
        this.mean = [0.485, 0.456, 0.406];
        this.std = [0.229, 0.224, 0.225];

        // 图像处理相关配置
        this.targetChannels = 3; // RGB三通道
    }

    async reader(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataURL = e.target.result;
                console.log('尝试方法1: 使用 createImageBitmap');
                try {
                    const imageData = this.imageBitmap(dataURL);
                    console.log('✅ createImageBitmap 成功');
                    resolve(imageData);
                    return;
                } catch (error1) {
                    console.warn('方法1失败:', error1.message);
                }
            };
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsDataURL(file);
        });
    }

    async imageBitmap(dataURL) {
        console.log('使用 createImageBitmap 加载');

        const response = await fetch(dataURL);
        if (!response.ok) {
            throw new Error(`fetch 失败: ${response.status}`);
        }

        const blob = await response.blob();
        console.log('获取到 Blob, 类型:', blob.type, '大小:', blob.size);

        if (blob.size === 0) {
            throw new Error('Blob 为空');
        }

        const bitmap = await createImageBitmap(blob);
        console.log('createImageBitmap 成功, 尺寸:', bitmap.width, 'x', bitmap.height);

        if (bitmap.width === 0 || bitmap.height === 0) {
            bitmap.close();
            throw new Error('位图尺寸为0');
        }

        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(bitmap, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        bitmap.close();

        return imageData;
    }

    async processor(file) {
        try {
            console.log(file);
            // 1. 获取图片数据
            const imageData=await this.reader(file);

            // 2. 转换为RGB格式（确保3通道）
            const rgbData = this._toRGB(imageData);

            // 3. 转换为张量并进行归一化
            const tensorData = this._normalizedTensor(rgbData);
            console.log(tensorData);

            // 4. 准备ONNX模型输入格式
            const inputData = new ort.Tensor('float32', tensorData.tensor, tensorData.shape);
            console.log('图片预处理成功');
            return inputData;
        } catch (error) {
            console.error('图片预处理失败:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    _toRGB(imageData) {
        const {width, height, data} = imageData;

        // 如果已经是RGB（每像素4字节，RGBA格式），去掉alpha通道
        if (data.length === width * height * 4) {
            const rgbData = new Uint8ClampedArray(width * height * 3);

            for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
                rgbData[j] = data[i];     // R
                rgbData[j + 1] = data[i + 1]; // G
                rgbData[j + 2] = data[i + 2]; // B
                // 跳过A通道
            }

            return {
                width,
                height,
                data: rgbData,
                channels: 3
            };
        }

        // 如果已经是3通道
        if (data.length === width * height * 3) {
            return {
                width,
                height,
                data,
                channels: 3
            };
        }

        throw new Error(`不支持的图片格式，通道数: ${data.length / (width * height)}`);
    }

    _normalizedTensor(imageData) {
        const {width, height, data} = imageData;

        // 创建Float32Array存储预处理后的数据
        // 形状: [3, height, width] (CHW格式)
        const tensor = new Float32Array(3 * height * width);

        // 计算每个通道的起始位置
        const R_OFFSET = 0;
        const G_OFFSET = height * width;
        const B_OFFSET = 2 * height * width;

        // 处理每个像素
        for (let h = 0; h < height; h++) {
            for (let w = 0; w < width; w++) {
                const pixelIndex = h * width + w;
                const dataIndex = (h * width + w) * 3;

                // 获取RGB值 (0-255)
                const r = data[dataIndex];
                const g = data[dataIndex + 1];
                const b = data[dataIndex + 2];

                // 转换为0-1范围并标准化
                // 公式: (pixel/255.0 - mean) / std
                const rNormalized = (r / 255.0 - this.mean[0]) / this.std[0];
                const gNormalized = (g / 255.0 - this.mean[1]) / this.std[1];
                const bNormalized = (b / 255.0 - this.mean[2]) / this.std[2];

                // 存储到张量中 (CHW格式)
                tensor[R_OFFSET + pixelIndex] = rNormalized;
                tensor[G_OFFSET + pixelIndex] = gNormalized;
                tensor[B_OFFSET + pixelIndex] = bNormalized;
            }
        }

        return {
            tensor,
            shape: [1, 3, height, width],
            width,
            height
        };
    }
}