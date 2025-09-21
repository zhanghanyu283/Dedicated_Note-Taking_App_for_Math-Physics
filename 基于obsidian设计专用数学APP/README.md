# 基于云班课和课堂云设计的课程系统APP使用说明书

## 项目概述
这是一个基于React Native开发的课程系统APP，专为数学学习设计，支持LaTeX公式编辑、数学常数查询、函数图像绘制、代码片段管理等功能。

## 环境配置
在运行此应用前，您需要配置以下开发环境：

### 1. 安装Node.js和npm
- 访问 [Node.js官网](https://nodejs.org/zh-cn/) 下载并安装最新稳定版
- 安装完成后，打开命令提示符验证安装：
  ```bash
  node -v
  npm -v
  ```

### 2. 安装Expo CLI
这是一个基于Expo开发的React Native应用，需要安装Expo命令行工具：
```bash
npm install -g expo-cli
```

### 3. 安装项目依赖
在项目根目录下执行：
```bash
npm install
```

## 运行应用

### 开发模式运行（新手推荐）

#### 方法1：使用Expo Go应用（最简单的方法）
1. 在项目根目录下执行：
   ```bash
   npm start
   ```
2. 执行成功后，命令行界面会显示一个QR码
3. 在手机上安装 [Expo Go应用](https://expo.dev/client)（iOS在App Store，Android在应用商店搜索）
4. 打开Expo Go应用，点击"扫描QR码"，扫描命令行中的QR码
5. 稍等片刻，应用就会在您的手机上加载并运行

#### 方法2：在模拟器中运行
如果您想在电脑上的模拟器中运行：

**Android模拟器：**
1. 下载并安装 [Android Studio](https://developer.android.com/studio)
2. 打开Android Studio，点击"More Actions" > "Virtual Device Manager"
3. 创建一个新的虚拟设备（推荐使用Pixel 5或类似设备）
4. 启动虚拟设备
5. 在项目根目录下执行：
   ```bash
   npm run android
   ```

**iOS模拟器（仅Mac可用）：**
1. 下载并安装 [Xcode](https://apps.apple.com/app/xcode/id497799835)
2. 打开Xcode，点击"Xcode" > "Preferences" > "Components"，下载一个iOS模拟器
3. 在项目根目录下执行：
   ```bash
   npm run ios
   ```

## 调试方法

### 1. 使用Expo DevTools（可视化调试）
当执行 `npm start` 后，Expo DevTools会自动在浏览器中打开（通常是 http://localhost:19002/）。通过这个界面，您可以：
- 查看控制台日志（错误和调试信息）
- 监控网络请求
- 管理应用状态
- 查看元素层次结构

### 2. 命令行调试快捷操作
在运行 `npm start` 的命令行窗口中，可以使用以下快捷键：
- `i`：在iOS模拟器中运行（仅Mac）
- `a`：在Android模拟器中运行
- `r`：重新加载应用（当您修改代码后使用）
- `d`：打开开发者菜单
- `q`：退出开发服务器

### 3. 使用Chrome开发者工具（高级调试）
1. 运行应用并打开开发者菜单（可以通过摇晃手机或按快捷键`d`）
2. 选择 "Debug Remote JS"
3. 打开Chrome浏览器，访问 [chrome://inspect](chrome://inspect)
4. 在页面中找到"Remote Target"部分，点击您的应用旁边的"inspect"按钮
5. 这将打开Chrome开发者工具，您可以在此：
   - 设置断点
   - 检查变量值
   - 查看调用栈
   - 分析性能问题

### 4. 日志调试（初学者常用方法）
在代码中添加 `console.log()` 语句来输出变量值和程序执行流程：
```javascript
// 在您的组件或服务中添加
console.log('当前状态:', this.state);
console.log('接收到的参数:', params);
```
这些日志会显示在Expo DevTools的控制台或运行 `npm start` 的命令行窗口中。

## 项目结构详细说明

```
src/
├── components/       # 可复用UI组件
│   ├── FormulaDisplay.js  # 公式显示组件
│   ├── Header.js          # 顶部导航栏组件
│   ├── MathKeyboard.js    # 数学符号键盘组件
│   ├── NavigationDrawer.js # 侧边导航抽屉组件
│   └── NoteItem.js        # 笔记列表项组件
├── screens/          # 应用各个界面的实现
│   ├── AIAssistantScreen.js        # AI助手界面
│   ├── FormulaRecognitionScreen.js # 公式识别界面
│   ├── FunctionGraphScreen.js      # 函数图像绘制界面
│   ├── HomeScreen.js               # 应用主页
│   ├── MathConstantsScreen.js      # 数学常数查询界面
│   ├── NoteDetailScreen.js         # 笔记详情编辑界面
│   ├── SavedFormulasScreen.js      # 已保存公式界面
│   ├── SettingsScreen.js           # 应用设置界面
│   └── SplashScreen.js             # 应用启动界面
├── services/         # 业务逻辑和数据处理层
│   ├── AIService.js            # AI相关功能服务
│   ├── BlockService.js         # 内容块管理服务
│   ├── CodeSnippetService.js   # 代码片段管理服务
│   ├── LaTeXService.js         # LaTeX公式处理服务
│   ├── MathConstantsService.js # 数学常数数据服务
│   ├── MathService.js          # 数学计算服务
│   ├── NoteService.js          # 笔记管理服务
│   ├── StorageService.js       # 数据存储服务
│   ├── ThemeService.js         # 主题管理服务
│   └── WhiteboardService.js    # 白板功能服务
└── utils/            # 工具函数
    └── FileSystemUtils.js      # 文件系统操作工具
```

## 核心功能模块详解

### 1. 数学笔记功能
- **实现文件**：`NoteDetailScreen.js`
- **功能说明**：支持创建、编辑和保存数学笔记
- **特色功能**：
  - 集成LaTeX公式编辑功能
  - 支持插入数学常数（π、e、√2等）
  - 版本历史管理
  - AI辅助分析

### 2. 数学常数查询
- **实现文件**：`MathConstantsScreen.js`
- **数据管理**：由`MathConstantsService.js`统一提供数据
- **功能说明**：
  - 展示常用数学常数及其值
  - 支持按类别筛选常数
  - 支持复制常数的LaTeX表示
  - 提供单位换算工具

### 3. 代码片段管理
- **实现文件**：`CodeSnippetService.js`
- **功能说明**：管理常用代码片段和LaTeX模板
- **支持的代码类型**：
  - LaTeX数学公式和证明模板
  - Python绘图代码
  - 其他编程语言的常用片段

### 4. 函数图像绘制
- **实现文件**：`FunctionGraphScreen.js`
- **功能说明**：输入数学函数表达式，生成对应的函数图像
- **支持的函数类型**：三角函数、指数函数、对数函数等

## 数据流程说明

### 数学常数的数据流程
1. `MathConstantsService.js` 定义并导出所有数学常数数据
2. `MathConstantsScreen.js` 和 `NoteDetailScreen.js` 导入并使用这些数据
3. 用户操作触发相应的服务方法获取或处理数据

### 代码片段的数据流程
1. `CodeSnippetService.js` 提供默认代码片段和CRUD操作
2. 应用启动时，从AsyncStorage加载已保存的代码片段
3. 大型代码片段存储在文件系统中，路径通过AsyncStorage管理

## 常见问题解决

### 1. 依赖安装失败
如果 `npm install` 失败，可以尝试：
```bash
# 清除npm缓存
npm cache clean --force
# 重新安装依赖
npm install
```

### 2. Expo启动失败
如果 `npm start` 无法正常启动，确保：
- 网络连接正常
- 没有其他程序占用19000-19002端口
- 尝试使用 `expo start --tunnel` 命令

### 3. 应用崩溃或白屏
- 检查是否有语法错误或未定义的变量
- 查看控制台日志获取详细错误信息
- 尝试清除应用缓存并重新加载

### 4. 数学公式显示异常
- 确保LaTeX语法正确
- 检查是否缺少必要的LaTeX包或符号
- 尝试重新渲染公式

## 开发建议（给新手）

1. **从简单的组件开始修改**：先尝试修改一些简单的UI组件，熟悉React Native的开发模式
2. **使用模拟数据**：在开发过程中，可以使用模拟数据快速测试功能
3. **分步实现功能**：将复杂功能拆分成小的任务，逐步实现
4. **查看官方文档**：遇到问题时，优先查阅 [React Native](https://reactnative.dev/docs/getting-started) 和 [Expo](https://docs.expo.dev/) 的官方文档
5. **利用调试工具**：熟练使用Chrome开发者工具进行断点调试，这对理解代码流程非常有帮助
6. **代码格式化**：使用代码格式化工具（如Prettier）保持代码风格一致

## 构建发布版本

当您完成开发并想要构建可发布的应用版本时：

### 构建Android APK
```bash
expo build:android
```

### 构建iOS IPA（仅Mac可用）
```bash
expo build:ios
```

## 注意事项
- 在生产环境中，请确保配置适当的API密钥和安全设置
- 定期备份存储在设备上的数据
- 首次运行应用时，可能需要等待初始化数据加载完成
- 如果是团队开发，请使用Git等版本控制工具管理代码

祝您开发和使用愉快！