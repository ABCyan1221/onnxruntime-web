/*
模型输出图像模块
输入：张量，输出：base64字符串
 */

export class ImageRestore {
    constructor() {
    this.palette5 = [
        0, 0, 0,      // 背景，黑色
        255, 0, 0,    // 类别1，红色
        0, 255, 0,    // 类别2，绿色
        0, 0, 255,    // 类别3，蓝色
        255, 255, 0,  // 类别4，黄色
        255, 0, 255   // 类别5，品红
    ];
    }
    async restore(tensor) {
        try {
            console.log('开始处理张量')
            console.log(tensor)

            const [batch, numClasses, height, width] = tensor.output.dims;
            const tensorData=tensor.output.cpuData

            //获取像素类别
            const argmaxResult = this._argmax2D(tensorData, numClasses, height, width);
            const predLabel = argmaxResult.mask;
            const predPercentage= argmaxResult.percentages;

            // 将灰度掩码转化为彩色掩码
            const colorMask = this._colorizeMask(predLabel,width,height,this.palette5);

            // 返回base64字符串
            const imgMask=await this.returnMask(colorMask,width,height);
            return {
                imgmask: imgMask,
                percentages: predPercentage
            }
        } catch (error) {
            console.error(':', error);
        }
    }

    _argmax2D(data, numClasses, height, width) {
        console.log(`执行2D argmax: 通道数=${numClasses}, 尺寸=${width}x${height}`);

        const numPixels = height * width;
        const result = new Uint8Array(numPixels);

        // 初始化类别计数数组
        const classCounts = new Array(numClasses).fill(0);
        const classPercentages = new Array(numClasses);

        // 遍历每个像素位置
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                let maxVal = -Infinity;
                let maxIndex = 0;
                const pixelIdx = y * width + x;

                // 遍历所有类别通道
                for (let c = 0; c < numClasses; c++) {
                    const index = c * height * width + pixelIdx;
                    const value = data[index];

                    if (value > maxVal) {
                        maxVal = value;
                        maxIndex = c;
                    }
                }

                result[pixelIdx] = maxIndex;
                classCounts[maxIndex]++;  // 统计该类别的像素数
            }
        }

        // 计算百分比
        for (let c = 0; c < numClasses; c++) {
            classPercentages[c] = (classCounts[c] / numPixels * 100).toFixed(2) + '%';
        }

        // 返回对象，包含掩码和百分比
        return {
            mask: result,
            percentages: classPercentages
        };
    }

    _colorizeMask(maskData, width, height, palette) {
        const imageData = new ImageData(width, height);
        const data = imageData.data;
        const numClasses = palette.length / 3;

        for (let i = 0; i < maskData.length; i++) {
            const classIdx = maskData[i];

            // 确保索引在调色板范围内
            if (classIdx < numClasses) {
                const paletteIdx = classIdx * 3;
                data[i * 4] = palette[paletteIdx];       // R
                data[i * 4 + 1] = palette[paletteIdx + 1]; // G
                data[i * 4 + 2] = palette[paletteIdx + 2]; // B
            } else {
                // 如果索引超出，使用默认颜色（如黑色）
                data[i * 4] = 0;     // R
                data[i * 4 + 1] = 0; // G
                data[i * 4 + 2] = 0; // B
            }
            data[i * 4 + 3] = 255; // A
        }

        return imageData;
    }

    async returnMask(mask, width, height) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            if (!(mask instanceof ImageData)) {
                // 如果不是ImageData，可能是其他格式
                console.warn('mask参数不是ImageData类型:', mask);
            }

            ctx.putImageData(mask, 0, 0);
            const base64 = canvas.toDataURL('image/png');
            resolve(base64);
        });
    }
}