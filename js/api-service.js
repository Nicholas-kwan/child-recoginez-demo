/**
 * Nano Banana Pro API服务
 * 封装图片生成API调用
 */

// API基础URL
const API_BASE_URL = 'https://api.kie.ai/api/v1/jobs';

/**
 * Nano Banana Pro API服务类
 */
class NanoBananaApiService {
    /**
     * 创建生成任务
     * @param {string} prompt - 提示词
     * @param {string} apiKey - API Key
     * @param {Object} options - 可选参数
     * @returns {Promise<string>} 任务ID
     */
    static async createTask(prompt, apiKey, options = {}) {
        try {
            // 验证输入
            if (!prompt || typeof prompt !== 'string') {
                throw new Error('提示词不能为空');
            }
            if (!apiKey || typeof apiKey !== 'string') {
                throw new Error('API Key不能为空');
            }

            // 构建请求参数
            const requestBody = {
                model: 'nano-banana-pro',
                input: {
                    prompt: prompt,
                    image_input: options.image_input || [],
                    aspect_ratio: options.aspect_ratio || '3:4',  // A4竖版比例
                    resolution: options.resolution || '2K',     // 提高质量
                    output_format: options.output_format || 'png'
                }
            };

            console.log('创建生成任务...', requestBody);

            // 发送请求
            const response = await fetch(`${API_BASE_URL}/createTask`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            // 解析响应
            const data = await response.json();

            // 检查HTTP状态码
            if (!response.ok) {
                // 根据状态码返回具体错误信息
                switch (response.status) {
                    case 401:
                        throw new Error('API Key无效，请检查配置');
                    case 402:
                        throw new Error('账户余额不足');
                    case 422:
                        throw new Error('参数验证失败');
                    case 429:
                        throw new Error('请求过于频繁，请稍后重试');
                    case 500:
                        throw new Error('服务器错误，请稍后重试');
                    default:
                        throw new Error(data.msg || '创建任务失败');
                }
            }

            // 检查业务状态码
            if (data.code !== 200) {
                throw new Error(data.msg || '创建任务失败');
            }

            // 返回任务ID
            const taskId = data.data?.taskId;
            if (!taskId) {
                throw new Error('未获取到任务ID');
            }

            console.log('任务创建成功, taskId:', taskId);
            return taskId;

        } catch (error) {
            console.error('创建任务失败:', error);
            throw error;
        }
    }

    /**
     * 查询任务状态
     * @param {string} taskId - 任务ID
     * @param {string} apiKey - API Key
     * @returns {Promise<Object>} 任务状态对象
     */
    static async queryTaskStatus(taskId, apiKey) {
        try {
            // 验证输入
            if (!taskId || typeof taskId !== 'string') {
                throw new Error('任务ID不能为空');
            }
            if (!apiKey || typeof apiKey !== 'string') {
                throw new Error('API Key不能为空');
            }

            // 构建请求URL
            const url = `${API_BASE_URL}/recordInfo?taskId=${encodeURIComponent(taskId)}`;

            // 发送请求
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                }
            });

            // 解析响应
            const data = await response.json();

            // 检查HTTP状态码
            if (!response.ok) {
                switch (response.status) {
                    case 401:
                        throw new Error('API Key无效');
                    case 404:
                        throw new Error('任务不存在');
                    case 500:
                        throw new Error('服务器错误');
                    default:
                        throw new Error(data.msg || '查询任务状态失败');
                }
            }

            // 检查业务状态码
            if (data.code !== 200) {
                throw new Error(data.msg || '查询任务状态失败');
            }

            // 返回任务数据
            const taskData = data.data;
            if (!taskData) {
                throw new Error('未获取到任务数据');
            }

            return {
                taskId: taskData.taskId,
                model: taskData.model,
                state: taskData.state,  // waiting, success, fail
                param: taskData.param,
                resultJson: taskData.resultJson,
                failCode: taskData.failCode,
                failMsg: taskData.failMsg,
                costTime: taskData.costTime,
                completeTime: taskData.completeTime,
                createTime: taskData.createTime
            };

        } catch (error) {
            console.error('查询任务状态失败:', error);
            throw error;
        }
    }

    /**
     * 轮询任务状态直到完成
     * @param {string} taskId - 任务ID
     * @param {string} apiKey - API Key
     * @param {Object} options - 可选参数
     * @param {number} options.pollInterval - 轮询间隔（毫秒），默认3000
     * @param {number} options.maxAttempts - 最大轮询次数，默认100（约5分钟）
     * @param {Function} options.onProgress - 进度回调函数
     * @returns {Promise<Object>} 结果对象
     */
    static async pollTaskStatus(taskId, apiKey, options = {}) {
        const {
            pollInterval = 3000,
            maxAttempts = 100,
            onProgress = null
        } = options;

        let attempts = 0;

        console.log(`开始轮询任务状态, taskId: ${taskId}`);

        while (attempts < maxAttempts) {
            attempts++;

            try {
                // 查询任务状态
                const result = await this.queryTaskStatus(taskId, apiKey);

                // 调用进度回调
                if (onProgress) {
                    onProgress(attempts, result);
                }

                // 检查任务状态
                if (result.state === 'success') {
                    console.log('任务完成!', result);

                    // 解析结果
                    let resultUrls = [];
                    if (result.resultJson) {
                        try {
                            const resultData = JSON.parse(result.resultJson);
                            resultUrls = resultData.resultUrls || [];
                        } catch (error) {
                            console.error('解析结果JSON失败:', error);
                        }
                    }

                    return {
                        state: 'success',
                        imageUrl: resultUrls.length > 0 ? resultUrls[0] : null,
                        resultUrls: resultUrls,
                        costTime: result.costTime,
                        completeTime: result.completeTime
                    };
                } else if (result.state === 'fail') {
                    console.error('任务失败', result);
                    throw new Error(result.failMsg || '任务失败');
                }

                // 任务仍在等待中，继续轮询
                console.log(`轮询中 (${attempts}/${maxAttempts}), 状态: ${result.state}`);

            } catch (error) {
                // 如果是任务失败，直接抛出
                if (error.message && (error.message.includes('失败') || error.message.includes('不存在'))) {
                    throw error;
                }
                // 其他错误（如网络错误）继续重试
                console.error(`轮询第 ${attempts} 次出错:`, error);
            }

            // 等待一段时间后继续
            await window.Utils.sleep(pollInterval);
        }

        // 超时
        throw new Error(`任务超时（已轮询 ${maxAttempts} 次）`);
    }

    /**
     * 一键生成图片（创建任务 + 轮询状态）
     * @param {string} prompt - 提示词
     * @param {string} apiKey - API Key
     * @param {Object} options - 可选参数
     * @param {Function} options.onProgress - 进度回调函数
     * @returns {Promise<Object>} 结果对象
     */
    static async generateImage(prompt, apiKey, options = {}) {
        try {
            // 1. 创建任务
            const taskId = await this.createTask(prompt, apiKey, options);

            // 2. 轮询任务状态
            const result = await this.pollTaskStatus(taskId, apiKey, {
                onProgress: options.onProgress
            });

            // 3. 返回结果
            return {
                ...result,
                taskId: taskId
            };

        } catch (error) {
            console.error('生成图片失败:', error);
            throw error;
        }
    }
}

// 将服务暴露到全局作用域
window.NanoBananaApiService = NanoBananaApiService;
