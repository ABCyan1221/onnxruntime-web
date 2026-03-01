/*
模型加载推理模块
 */

import {InferenceSession,env} from "onnxruntime-web";
import * as ort from 'onnxruntime-web';

export class OnnxHelper {
    constructor() {
        this.session = null;
    }

    async initModel(modelPath) {
        try {
            console.log('开始加载模型...');
            this.session = await InferenceSession.create(modelPath, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: 'all',
            });

            console.log('模型加载成功');
            console.log('输入信息:', this.session.inputNames);
            console.log('输出信息:', this.session.outputNames);
            return this.session;
        } catch (error) {
            console.error('模型加载失败:', error);
            throw error;
        }
    }

    async runInference(inputData) {
        if (!this.session) {
            throw new Error('模型未初始化');
        }
        try {
            console.log('开始推理');
            const inputName = this.session.inputNames[0];
            // 执行推理
            const startTime = performance.now();
            const result = await this.session.run({[inputName]: inputData});
            const endTime = performance.now();

            console.log(`推理耗时: ${(endTime - startTime).toFixed(2)}ms`);

            console.log(result);
            return result;
        } catch (error) {
            console.error('推理失败:', error);
            throw error;
        }
    }
}