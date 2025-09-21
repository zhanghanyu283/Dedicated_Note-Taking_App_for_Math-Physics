import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import StorageService from './StorageService';
import FileSystemUtils from '../utils/FileSystemUtils';

// 存储键名
const STORAGE_KEYS = {
  LATEX_HISTORY: 'latex_history',
  LATEX_SETTINGS: 'latex_settings',
  CUSTOM_COMMANDS: 'custom_latex_commands',
  ERROR_CORRECTIONS: 'latex_error_corrections'
};

// LaTeX常见命令和结构
const LATEX_COMMAND_CATEGORIES = {
  equations: [
    { command: '\\begin{equation}', description: '开始方程式环境' },
    { command: '\\end{equation}', description: '结束方程式环境' },
    { command: '\\begin{align}', description: '开始对齐环境' },
    { command: '\\end{align}', description: '结束对齐环境' },
    { command: '\\begin{alignat}{n}', description: '开始自定义对齐环境' },
    { command: '\\end{alignat}', description: '结束自定义对齐环境' },
    { command: '\\begin{multline}', description: '开始多行方程式环境' },
    { command: '\\end{multline}', description: '结束多行方程式环境' },
    { command: '\\begin{gather}', description: '开始聚合环境' },
    { command: '\\end{gather}', description: '结束聚合环境' }
  ],
  symbols: [
    { command: '\\alpha', description: '希腊字母 α' },
    { command: '\\beta', description: '希腊字母 β' },
    { command: '\\gamma', description: '希腊字母 γ' },
    { command: '\\delta', description: '希腊字母 δ' },
    { command: '\\epsilon', description: '希腊字母 ε' },
    { command: '\\pi', description: '希腊字母 π' },
    { command: '\\sigma', description: '希腊字母 σ' },
    { command: '\\omega', description: '希腊字母 ω' },
    { command: '\\nabla', description: 'nabla符号 ∇' },
    { command: '\\partial', description: '偏导数符号 ∂' },
    { command: '\\infty', description: '无穷大符号 ∞' },
    { command: '\\rightarrow', description: '右箭头 →' },
    { command: '\\leftarrow', description: '左箭头 ←' },
    { command: '\\leftrightarrow', description: '双向箭头 ↔' },
    { command: '\\Rightarrow', description: '逻辑右箭头 ⇒' },
    { command: '\\Leftarrow', description: '逻辑左箭头 ⇐' },
    { command: '\\Leftrightarrow', description: '逻辑双向箭头 ⇔' },
    { command: '\\neq', description: '不等于 ≠' },
    { command: '\\leq', description: '小于等于 ≤' },
    { command: '\\geq', description: '大于等于 ≥' },
    { command: '\\times', description: '乘号 ×' },
    { command: '\\div', description: '除号 ÷' },
    { command: '\\pm', description: '正负号 ±' },
    { command: '\\mp', description: '负正号 ∓' }
  ],
  calculus: [
    { command: '\\int', description: '积分符号 ∫' },
    { command: '\\iint', description: '二重积分符号 ∬' },
    { command: '\\iiint', description: '三重积分符号 ∭' },
    { command: '\\oint', description: '环路积分符号 ∮' },
    { command: '\\sum', description: '求和符号 ∑' },
    { command: '\\prod', description: '乘积符号 ∏' },
    { command: '\\lim', description: '极限符号 lim' },
    { command: '\\lim_{x \to a}', description: '带条件的极限 limₓ→a' },
    { command: '\\frac{a}{b}', description: '分数 a/b' },
    { command: '\\sqrt{x}', description: '平方根 √x' },
    { command: '\\sqrt[n]{x}', description: 'n次根 x的n次方根' },
    { command: '\\log', description: '对数 log' },
    { command: '\\ln', description: '自然对数 ln' },
    { command: '\\log_{b}a', description: '以b为底的对数 log_b a' },
    { command: '\\sin', description: '正弦 sin' },
    { command: '\\cos', description: '余弦 cos' },
    { command: '\\tan', description: '正切 tan' },
    { command: '\\arcsin', description: '反正弦 arcsin' },
    { command: '\\arccos', description: '反余弦 arccos' },
    { command: '\\arctan', description: '反正切 arctan' }
  ],
  matrices: [
    { command: '\\begin{bmatrix}', description: '开始方括号矩阵' },
    { command: '\\end{bmatrix}', description: '结束方括号矩阵' },
    { command: '\\begin{pmatrix}', description: '开始圆括号矩阵' },
    { command: '\\end{pmatrix}', description: '结束圆括号矩阵' },
    { command: '\\begin{vmatrix}', description: '开始竖线矩阵（行列式）' },
    { command: '\\end{vmatrix}', description: '结束竖线矩阵（行列式）' },
    { command: '\\begin{Bmatrix}', description: '开始花括号矩阵' },
    { command: '\\end{Bmatrix}', description: '结束花括号矩阵' },
    { command: '\\begin{matrix}', description: '开始无括号矩阵' },
    { command: '\\end{matrix}', description: '结束无括号矩阵' },
    { command: '\\begin{array}{ccc}', description: '开始自定义格式矩阵' },
    { command: '\\end{array}', description: '结束自定义格式矩阵' },
    { command: '\\cdots', description: '水平省略号 ⋯' },
    { command: '\\vdots', description: '垂直省略号 ⋮' },
    { command: '\\ddots', description: '对角线省略号 ⋱' }
  ],
  formatting: [
    { command: '\\textbf{text}', description: '粗体文本' },
    { command: '\\textit{text}', description: '斜体文本' },
    { command: '\\underline{text}', description: '下划线文本' },
    { command: '\\overline{text}', description: '上划线文本' },
    { command: '\\vec{v}', description: '向量符号 →v' },
    { command: '\\hat{v}', description: '帽子符号 ^v' },
    { command: '\\overline{v}', description: '上划线符号 v̄' },
    { command: '\\tilde{v}', description: '波浪线符号 ṽ' },
    { command: '\\dot{v}', description: '点符号 v̇' },
    { command: '\\ddot{v}', description: '双点符号 v̈' },
    { command: '\\boxed{content}', description: '加框内容' },
    { command: '\\color{red}{text}', description: '红色文本' },
    { command: '\\text{text}', description: '文本模式内容' },
    { command: '\\mathfrak{text}', description: '哥特体数学字母' },
    { command: '\\mathbb{text}', description: '黑板粗体字母' },
    { command: '\\mathcal{text}', description: '花体字母' },
    { command: '\\mathscr{text}', description: '手写体字母' }
  ]
};

// 常见LaTeX错误和纠正建议
const COMMON_ERRORS = [
  { error: 'Missing $ inserted', correction: '检查是否正确放置了美元符号以标识数学模式' },
  { error: 'Extra $ or forgotten endgroup', correction: '检查是否有多余的美元符号或缺少闭合花括号' },
  { error: 'Undefined control sequence', correction: '检查命令名称是否正确拼写' },
  { error: 'Package inputenc Error: Unicode character', correction: '使用正确的编码或替换为LaTeX命令' },
  { error: 'LaTeX Error: \begin{document} ended by \end{equation}', correction: '检查环境嵌套是否正确' },
  { error: 'Missing } inserted', correction: '检查是否缺少闭合花括号' },
  { error: 'Missing number, treated as zero', correction: '检查是否缺少参数值' },
  { error: 'File ended while scanning use of \frac.', correction: '检查\frac命令是否缺少分母部分' },
  { error: 'You can\'t use `macro parameter character #\' in math mode', correction: '在数学模式中使用\#代替#' },
  { error: 'Double subscript', correction: '检查是否有两个连续的下标，使用{}分隔' },
  { error: 'Double superscript', correction: '检查是否有两个连续的上标，使用{}分隔' },
  { error: 'Command \begin{align} invalid in math mode', correction: '在数学模式外使用align环境' },
  { error: 'Misplaced alignment tab character &', correction: '检查&是否在对齐环境中正确使用' },
  { error: 'Package amsmath Error: \begin{align} allowed only in paragraph mode', correction: '确保在align环境前没有未关闭的数学模式' },
  { error: 'Overfull \hbox (\hsize 247.0pt)', correction: '减少内容宽度或使用换行命令' }
];

class LaTeXService {
  constructor() {
    this.storageService = StorageService;
    this.initialize();
  }

  // 初始化服务
  async initialize() {
    try {
      // 确保设置存在
      const settings = await this.getSettings();
      if (!settings) {
        await this.saveSettings(this.getDefaultSettings());
      }

      // 确保自定义命令存在
      const customCommands = await this.getCustomCommands();
      if (!customCommands || customCommands.length === 0) {
        await this.saveCustomCommands(this.getDefaultCustomCommands());
      }
    } catch (error) {
      console.error('LaTeX服务初始化失败:', error);
    }
  }

  // 获取默认设置
  getDefaultSettings() {
    return {
      renderMethod: 'webview', // 'webview' or 'mathjax'
      fontSize: 16,
      displayStyle: true,
      errorCorrection: true,
      autoComplete: true,
      colorScheme: 'auto',
      showPreview: true
    };
  }

  // 获取默认自定义命令
  getDefaultCustomCommands() {
    return [
      { name: '\R', definition: '\\mathbb{R}', description: '实数集' },
      { name: '\Z', definition: '\\mathbb{Z}', description: '整数集' },
      { name: '\N', definition: '\\mathbb{N}', description: '自然数集' },
      { name: '\Q', definition: '\\mathbb{Q}', description: '有理数集' },
      { name: '\C', definition: '\\mathbb{C}', description: '复数集' },
      { name: '\B', definition: '\\mathcal{B}', description: '布尔代数' },
      { name: '\norm{#1}', definition: '\\left\lVert #1 \\right\rVert', description: '范数' },
      { name: '\abs{#1}', definition: '\\left| #1 \\right|', description: '绝对值' },
      { name: '\inner{#1}{#2}', definition: '\\langle #1, #2 \\rangle', description: '内积' },
      { name: '\diff{#1}{#2}', definition: '\\frac{d#1}{d#2}', description: '导数' },
      { name: '\pdiff{#1}{#2}', definition: '\\frac{\partial #1}{\partial #2}', description: '偏导数' }
    ];
  }

  // 保存设置
  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LATEX_SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('保存LaTeX设置失败:', error);
      return false;
    }
  }

  // 获取设置
  async getSettings() {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.LATEX_SETTINGS);
      return settingsJson ? JSON.parse(settingsJson) : this.getDefaultSettings();
    } catch (error) {
      console.error('获取LaTeX设置失败:', error);
      return this.getDefaultSettings();
    }
  }

  // 保存自定义命令
  async saveCustomCommands(commands) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_COMMANDS, JSON.stringify(commands));
      return true;
    } catch (error) {
      console.error('保存自定义LaTeX命令失败:', error);
      return false;
    }
  }

  // 获取自定义命令
  async getCustomCommands() {
    try {
      const commandsJson = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_COMMANDS);
      return commandsJson ? JSON.parse(commandsJson) : this.getDefaultCustomCommands();
    } catch (error) {
      console.error('获取自定义LaTeX命令失败:', error);
      return this.getDefaultCustomCommands();
    }
  }

  // 添加自定义命令
  async addCustomCommand(command) {
    try {
      const commands = await this.getCustomCommands();
      commands.push(command);
      return await this.saveCustomCommands(commands);
    } catch (error) {
      console.error('添加自定义LaTeX命令失败:', error);
      return false;
    }
  }

  // 删除自定义命令
  async deleteCustomCommand(commandName) {
    try {
      const commands = await this.getCustomCommands();
      const filteredCommands = commands.filter(cmd => cmd.name !== commandName);
      return await this.saveCustomCommands(filteredCommands);
    } catch (error) {
      console.error('删除自定义LaTeX命令失败:', error);
      return false;
    }
  }

  // 搜索自动补全建议
  async searchAutoCompleteSuggestions(query) {
    try {
      if (!query || query.length < 2) {
        return [];
      }

      const queryLower = query.toLowerCase();
      const suggestions = [];
      const customCommands = await this.getCustomCommands();

      // 搜索内置命令
      Object.keys(LATEX_COMMAND_CATEGORIES).forEach(category => {
        LATEX_COMMAND_CATEGORIES[category].forEach(item => {
          if (item.command.toLowerCase().includes(queryLower) || 
              item.description.toLowerCase().includes(queryLower)) {
            suggestions.push({
              ...item,
              type: 'built-in',
              category
            });
          }
        });
      });

      // 搜索自定义命令
      customCommands.forEach(cmd => {
        if (cmd.name.toLowerCase().includes(queryLower) || 
            cmd.description.toLowerCase().includes(queryLower)) {
          suggestions.push({
            command: cmd.name,
            description: cmd.description,
            type: 'custom'
          });
        }
      });

      // 按相关性排序
      suggestions.sort((a, b) => {
        const aScore = a.command.toLowerCase().startsWith(queryLower) ? 2 : 1;
        const bScore = b.command.toLowerCase().startsWith(queryLower) ? 2 : 1;
        return bScore - aScore;
      });

      // 限制结果数量
      return suggestions.slice(0, 10);
    } catch (error) {
      console.error('搜索LaTeX补全建议失败:', error);
      return [];
    }
  }

  // 检查LaTeX语法错误（简单实现）
  async checkSyntaxErrors(latexCode) {
    try {
      const errors = [];
      
      // 检查是否缺少闭合的命令和环境
      const commandPairs = [
        { start: '\\begin{equation}', end: '\\end{equation}' },
        { start: '\\begin{align}', end: '\\end{align}' },
        { start: '\\begin{alignat}{', end: '\\end{alignat}' },
        { start: '\\begin{multline}', end: '\\end{multline}' },
        { start: '\\begin{gather}', end: '\\end{gather}' },
        { start: '\\begin{bmatrix}', end: '\\end{bmatrix}' },
        { start: '\\begin{pmatrix}', end: '\\end{pmatrix}' },
        { start: '\\begin{vmatrix}', end: '\\end{vmatrix}' },
        { start: '\\begin{Bmatrix}', end: '\\end{Bmatrix}' },
        { start: '\\begin{matrix}', end: '\\end{matrix}' },
        { start: '\\begin{array}{', end: '\\end{array}' },
        { start: '\\begin{proof}', end: '\\end{proof}' },
        { start: '\\begin{theorem}', end: '\\end{theorem}' }
      ];

      // 检查环境是否平衡
      commandPairs.forEach(pair => {
        const startCount = (latexCode.match(new RegExp(pair.start, 'g')) || []).length;
        const endCount = (latexCode.match(new RegExp(pair.end, 'g')) || []).length;
        
        if (startCount > endCount) {
          errors.push({
            error: `缺少闭合命令: ${pair.end}`,
            correction: `请添加 ${pair.end} 来闭合环境`
          });
        } else if (endCount > startCount) {
          errors.push({
            error: `多余的闭合命令: ${pair.end}`,
            correction: `请检查是否有多余的 ${pair.end} 或缺少对应的 ${pair.start}`
          });
        }
      });

      // 检查花括号是否平衡
      const openBraceCount = (latexCode.match(/\{/g) || []).length;
      const closeBraceCount = (latexCode.match(/\}/g) || []).length;
      
      if (openBraceCount !== closeBraceCount) {
        errors.push({
          error: '花括号不匹配',
          correction: `检查是否有缺少的花括号，当前有 ${openBraceCount} 个开括号和 ${closeBraceCount} 个闭括号`
        });
      }

      // 检查美元符号是否平衡
      const dollarSignCount = (latexCode.match(/\$/g) || []).length;
      if (dollarSignCount % 2 !== 0) {
        errors.push({
          error: '美元符号不匹配',
          correction: '检查是否有缺少的美元符号来标识数学模式'
        });
      }

      // 检查常见命令拼写错误
      const commonCommands = [
        '\\begin', '\\end', '\\frac', '\\sqrt', '\\sum', 
        '\\int', '\\lim', '\\sin', '\\cos', '\\tan',
        '\\alpha', '\\beta', '\\gamma', '\\delta', '\\pi'
      ];

      // 简单的命令拼写检查
      const possibleMisspelled = latexCode.match(/\\[a-zA-Z]+/g) || [];
      possibleMisspelled.forEach(command => {
        const commandName = command.substring(1); // 去掉反斜杠
        if (!commonCommands.includes(command) && 
            !Object.values(LATEX_COMMAND_CATEGORIES).flatMap(cat => cat.map(item => item.command)).includes(command)) {
          // 检查是否有相似的命令
          const similarCommands = commonCommands.filter(cmd => this.stringSimilarity(cmd.substring(1), commandName) > 0.7);
          if (similarCommands.length > 0) {
            errors.push({
              error: `可能的命令拼写错误: ${command}`,
              correction: `是否是 ${similarCommands.join(' 或 ')}？`
            });
          }
        }
      });

      // 检查分数命令格式
      const fracMatches = latexCode.match(/\\frac\s*(\S)/g) || [];
      fracMatches.forEach(match => {
        if (match.charAt(5) !== '{') {
          errors.push({
            error: '错误的分数命令格式',
            correction: '分数命令应为 \\frac{分子}{分母} 格式'
          });
        }
      });

      // 从常见错误库中匹配可能的错误
      COMMON_ERRORS.forEach(errorInfo => {
        if (latexCode.toLowerCase().includes(errorInfo.error.toLowerCase())) {
          errors.push(errorInfo);
        }
      });

      return errors;
    } catch (error) {
      console.error('检查LaTeX语法错误失败:', error);
      return [];
    }
  }

  // 计算字符串相似度（用于拼写检查）
  stringSimilarity(s1, s2) {
    let longer = s1;
    let shorter = s2;
    if (s1.length < s2.length) {
      longer = s2;
      shorter = s1;
    }
    const longerLength = longer.length;
    if (longerLength === 0) {
      return 1.0;
    }
    return (longerLength - this.editDistance(longer, shorter)) / parseFloat(longerLength);
  }

  // 计算编辑距离（Levenshtein距离）
  editDistance(s1, s2) {
    s1 = s1.toLowerCase();
    s2 = s2.toLowerCase();

    const costs = [];
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) {
        costs[s2.length] = lastValue;
      }
    }
    return costs[s2.length];
  }

  // 生成LaTeX渲染HTML
  generateLaTeXHTML(latexCode, settings = null) {
    try {
      const renderSettings = settings || this.getDefaultSettings();
      
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                margin: 10px;
                padding: 0;
                background-color: ${renderSettings.colorScheme === 'dark' ? '#1a1a1a' : '#ffffff'};
                color: ${renderSettings.colorScheme === 'dark' ? '#ffffff' : '#000000'};
                font-size: ${renderSettings.fontSize}px;
              }
              .math-content {
                padding: 10px;
                overflow-x: auto;
              }
            </style>
            <script src="https://polyfill.io/v3/polyfill.min.js?features=es6"></script>
            <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
            <script>
              window.MathJax = {
                tex: {
                  inlineMath: [['$', '$'], ['\\(', '\\)']],
                  displayMath: [['$$', '$$'], ['\\[', '\\]']],
                  processEscapes: true,
                  packages: {'[+]': ['physics', 'ams', 'noerrors', 'noundefined']}
                },
                svg: {
                  fontCache: 'global'
                },
                startup: {
                  ready: function() {
                    MathJax.startup.defaultReady();
                    // 当渲染完成后通知React Native
                    window.ReactNativeWebView.postMessage('LaTeX_RENDERED');
                  }
                }
              };
            </script>
          </head>
          <body>
            <div class="math-content">
              ${renderSettings.displayStyle ? `$$${latexCode}$$` : `$${latexCode}$`}
            </div>
          </body>
        </html>
      `;
      
      return html;
    } catch (error) {
      console.error('生成LaTeX渲染HTML失败:', error);
      return '<html><body><p>渲染错误</p></body></html>';
    }
  }

  // 创建LaTeX渲染组件
  createLaTeXRenderer({ latexCode, onRenderComplete, style, settings = null }) {
    const [rendered, setRendered] = useState(false);
    const renderSettings = settings || this.getDefaultSettings();
    const htmlContent = this.generateLaTeXHTML(latexCode, renderSettings);

    const handleMessage = (event) => {
      if (event.nativeEvent.data === 'LaTeX_RENDERED') {
        setRendered(true);
        if (onRenderComplete) {
          onRenderComplete();
        }
      }
    };

    return (
      <WebView
        source={{ html: htmlContent }}
        style={[{ flex: 1 }, style]}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        renderLoading={() => <div style={{ padding: 10 }}>渲染中...</div>}
        startInLoadingState={true}
      />
    );
  }

  // 保存LaTeX历史记录
  async saveToHistory(latexCode, title = '') {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.LATEX_HISTORY);
      const history = historyJson ? JSON.parse(historyJson) : [];
      
      // 检查是否已存在相同的代码
      const existingIndex = history.findIndex(item => item.code === latexCode);
      if (existingIndex >= 0) {
        // 更新已存在的项
        history[existingIndex] = {
          id: history[existingIndex].id,
          code: latexCode,
          title: title || history[existingIndex].title,
          timestamp: new Date().getTime()
        };
      } else {
        // 添加新项
        history.unshift({
          id: 'latex_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
          code: latexCode,
          title: title || 'Untitled',
          timestamp: new Date().getTime()
        });
      }
      
      // 只保留最近50条记录
      const limitedHistory = history.slice(0, 50);
      await AsyncStorage.setItem(STORAGE_KEYS.LATEX_HISTORY, JSON.stringify(limitedHistory));
      
      return true;
    } catch (error) {
      console.error('保存LaTeX历史记录失败:', error);
      return false;
    }
  }

  // 获取LaTeX历史记录
  async getHistory() {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.LATEX_HISTORY);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('获取LaTeX历史记录失败:', error);
      return [];
    }
  }

  // 清除LaTeX历史记录
  async clearHistory() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.LATEX_HISTORY);
      return true;
    } catch (error) {
      console.error('清除LaTeX历史记录失败:', error);
      return false;
    }
  }

  // 格式化LaTeX代码
  formatLaTeX(latexCode) {
    try {
      // 简单的格式化规则
      let formatted = latexCode
        // 在环境开始和结束处添加换行
        .replace(/(\\begin{[^}]+}|\\end{[^}]+})/g, '\n$1\n')
        // 在分号和逗号后添加空格
        .replace(/([;,])([^\s])/g, '$1 $2')
        // 移除多余的空白行
        .replace(/\n\s*\n/g, '\n')
        // 移除行首和行尾的空白
        .trim();
      
      return formatted;
    } catch (error) {
      console.error('格式化LaTeX代码失败:', error);
      return latexCode;
    }
  }

  // 自动补全LaTeX代码
  async autoCompleteLaTeX(latexCode, cursorPosition) {
    try {
      if (!latexCode || cursorPosition < 2) {
        return latexCode;
      }

      // 获取光标前的文本
      const prefix = latexCode.substring(0, cursorPosition);
      const suffix = latexCode.substring(cursorPosition);

      // 检查是否有未闭合的命令
      const openCommands = [
        { start: '\\frac{', end: '}{}', cursorOffset: 1 },
        { start: '\\sqrt{', end: '}', cursorOffset: 1 },
        { start: '\\sum_{', end: '}^{}', cursorOffset: 2 },
        { start: '\\prod_{', end: '}^{}', cursorOffset: 2 },
        { start: '\\int_{', end: '}^{}', cursorOffset: 2 },
        { start: '\\lim_{', end: '}', cursorOffset: 1 }
      ];

      for (const command of openCommands) {
        const lastIndex = prefix.lastIndexOf(command.start);
        if (lastIndex !== -1) {
          // 检查在这个命令后是否已经有相应的闭合部分
          const commandPart = prefix.substring(lastIndex);
          const neededBraces = command.end.replace(/\}/g, '').length;
          const existingBraces = (commandPart.match(/\{/g) || []).length - 
                                (commandPart.match(/\}/g) || []).length;
          
          if (existingBraces === 1 && commandPart.endsWith('{')) {
            // 补全命令
            const newCode = prefix + command.end + suffix;
            return newCode;
          }
        }
      }

      // 检查是否有未闭合的环境
      const openEnvironments = [
        { start: '\\begin{equation}', end: '\\end{equation}' },
        { start: '\\begin{align}', end: '\\end{align}' },
        { start: '\\begin{matrix}', end: '\\end{matrix}' }
      ];

      for (const env of openEnvironments) {
        const lastIndex = prefix.lastIndexOf(env.start);
        if (lastIndex !== -1) {
          // 检查在这个环境后是否已经有相应的闭合部分
          const envPart = prefix.substring(lastIndex);
          if (!envPart.includes(env.end)) {
            // 补全环境
            const newCode = prefix + '\n\\end{equation}' + suffix;
            return newCode;
          }
        }
      }

      return latexCode;
    } catch (error) {
      console.error('自动补全LaTeX代码失败:', error);
      return latexCode;
    }
  }

  // 导出LaTeX代码为PDF（模拟实现）
  async exportToPDF(latexCode, fileName = 'latex_document') {
    try {
      // 在实际应用中，这里应该集成一个LaTeX到PDF的转换库
      // 这里只是模拟生成一个包含LaTeX代码的文本文件
      const fileContent = latexCode;
      const filePath = `${FileSystem.documentDirectory}${fileName}.txt`;
      
      await FileSystem.writeAsStringAsync(filePath, fileContent);
      
      return {
        success: true,
        filePath,
        message: 'LaTeX代码已导出为文本文件。在实际应用中，这里会集成真正的PDF转换功能。'
      };
    } catch (error) {
      console.error('导出LaTeX代码失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// 创建单例实例
const latexService = new LaTeXService();

export default latexService;
export { LATEX_COMMAND_CATEGORIES, COMMON_ERRORS, STORAGE_KEYS };