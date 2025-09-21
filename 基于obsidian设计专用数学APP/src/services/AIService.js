import AsyncStorage from '@react-native-async-storage/async-storage';

// DeepSeek AI API配置
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// AI服务类
class AIService {
  constructor() {
    this.apiKey = null;
    this.maxTokens = 1000;
    this.temperature = 0.7;
    this.loadApiKey();
  }

  // 从本地存储加载API密钥
  async loadApiKey() {
    try {
      const savedKey = await AsyncStorage.getItem('deepseek_api_key');
      this.apiKey = savedKey || null;
    } catch (error) {
      console.error('加载API密钥失败:', error);
    }
  }

  // 保存API密钥到本地存储
  async saveApiKey(apiKey) {
    try {
      this.apiKey = apiKey;
      await AsyncStorage.setItem('deepseek_api_key', apiKey);
      return true;
    } catch (error) {
      console.error('保存API密钥失败:', error);
      return false;
    }
  }

  // 检查是否已设置API密钥
  hasApiKey() {
    return !!this.apiKey;
  }

  // 移除API密钥
  async removeApiKey() {
    try {
      this.apiKey = null;
      await AsyncStorage.removeItem('deepseek_api_key');
      return true;
    } catch (error) {
      console.error('移除API密钥失败:', error);
      return false;
    }
  }

  // 发送请求到DeepSeek AI API
  async sendRequest(messages, options = {}) {
    // 检查是否已设置API密钥
    if (!this.hasApiKey()) {
      throw new Error('未设置DeepSeek API密钥');
    }

    // 合并请求选项
    const requestOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat', // 默认模型
        messages: messages,
        max_tokens: options.maxTokens || this.maxTokens,
        temperature: options.temperature || this.temperature,
        ...options,
      }),
    };

    try {
      const response = await fetch(DEEPSEEK_API_URL, requestOptions);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API请求失败: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('DeepSeek API请求错误:', error);
      throw error;
    }
  }

  // 分析数学公式
  async analyzeFormula(formula, context = '') {
    try {
      const messages = [
        {
          role: 'system',
          content: '你是一个数学专家助手，擅长分析数学公式。请详细解释给定公式的含义、用途、应用场景，并给出相关的例子。',
        },
        {
          role: 'user',
          content: `请分析以下数学公式：${formula}${context ? `\n\n上下文信息：${context}` : ''}`,
        },
      ];

      const result = await this.sendRequest(messages, {
        max_tokens: 1500,
        temperature: 0.6,
      });

      if (result.choices && result.choices.length > 0) {
        return {
          success: true,
          content: result.choices[0].message.content,
        };
      } else {
        throw new Error('API返回格式不正确');
      }
    } catch (error) {
      console.error('公式分析失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 生成数学思维导图
  async generateMindMap(topic, content = '') {
    try {
      const messages = [
        {
          role: 'system',
          content: '你是一个数学教育专家，擅长将复杂的数学概念转化为清晰的思维导图。请根据给定的主题和内容，生成一个结构化的思维导图。',
        },
        {
          role: 'user',
          content: `请为以下数学主题生成思维导图：${topic}${content ? `\n\n相关内容：${content}` : ''}`,
        },
      ];

      const result = await this.sendRequest(messages, {
        max_tokens: 2000,
        temperature: 0.7,
      });

      if (result.choices && result.choices.length > 0) {
        return {
          success: true,
          content: result.choices[0].message.content,
        };
      } else {
        throw new Error('API返回格式不正确');
      }
    } catch (error) {
      console.error('思维导图生成失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 解答数学问题
  async solveMathProblem(problem, context = '') {
    try {
      const messages = [
        {
          role: 'system',
          content: '你是一个数学解题专家，能够清晰地解答各种数学问题。请详细解释解题思路和步骤，并给出最终答案。',
        },
        {
          role: 'user',
          content: `请解答以下数学问题：${problem}${context ? `\n\n相关上下文：${context}` : ''}`,
        },
      ];

      const result = await this.sendRequest(messages, {
        max_tokens: 2000,
        temperature: 0.7,
      });

      if (result.choices && result.choices.length > 0) {
        return {
          success: true,
          content: result.choices[0].message.content,
        };
      } else {
        throw new Error('API返回格式不正确');
      }
    } catch (error) {
      console.error('问题解答失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // 推荐学习资源
  async recommendResources(topic, level = '大学') {
    try {
      const messages = [
        {
          role: 'system',
          content: '你是一个数学教育资源推荐专家，能够根据用户的学习需求推荐高质量的学习资源，包括B站视频、教材、论文和公开课链接。',
        },
        {
          role: 'user',
          content: `请为主题