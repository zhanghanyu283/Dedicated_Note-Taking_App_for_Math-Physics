import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import StorageService from './StorageService';
import FileSystemUtils from '../utils/FileSystemUtils';

// 存储键名
const STORAGE_KEYS = {
  SNIPPETS: 'math_note_code_snippets',
  RECENTLY_USED: 'recently_used_snippets',
  SNIPPET_CATEGORIES: 'snippet_categories'
};

// 文件系统路径
const FILE_PATHS = {
  SNIPPETS_FOLDER: Platform.OS === 'ios' 
    ? `${FileSystem.documentDirectory}Snippets/`
    : `${FileSystem.cacheDirectory}Snippets/`
};

class CodeSnippetService {
  constructor() {
    this.storageService = StorageService;
    this.initializeFileSystem();
  }

  // 初始化文件系统
  async initializeFileSystem() {
    try {
      await FileSystemUtils.ensureDirectoryExists(FILE_PATHS.SNIPPETS_FOLDER);
    } catch (error) {
      console.error('初始化代码片段文件系统失败:', error);
    }
  }

  // 保存代码片段
  async saveSnippet(snippet) {
    try {
      // 验证输入
      if (!snippet.name || !snippet.code) {
        throw new Error('片段名称和代码内容不能为空');
      }

      // 确保分类存在
      snippet.categories = snippet.categories || ['未分类'];

      // 获取现有片段
      const snippets = await this.getSnippets();
      const existingIndex = snippets.findIndex(s => s.id === snippet.id);

      // 生成新ID（如果是新片段）
      const newSnippet = {
        id: snippet.id || this.generateSnippetId(),
        name: snippet.name,
        description: snippet.description || '',
        code: snippet.code,
        language: snippet.language || 'text',
        categories: snippet.categories,
        tags: snippet.tags || [],
        createdTime: snippet.createdTime || new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: snippet.variables || [], // 可替换变量列表
        isFavorite: snippet.isFavorite || false
      };

      // 保存到文件系统（用于大型代码片段）
      if (newSnippet.code.length > 1000) {
        const filePath = `${FILE_PATHS.SNIPPETS_FOLDER}snippet_${newSnippet.id}.txt`;
        await FileSystem.writeAsStringAsync(filePath, newSnippet.code);
        // 保存文件路径而非代码内容
        newSnippet.codePath = filePath;
        newSnippet.code = undefined; // 移除代码内容以节省内存
      }

      // 更新片段列表
      if (existingIndex >= 0) {
        snippets[existingIndex] = newSnippet;
      } else {
        snippets.push(newSnippet);
      }

      // 保存到AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.SNIPPETS, JSON.stringify(snippets));
      
      return newSnippet;
    } catch (error) {
      console.error('保存代码片段失败:', error);
      throw error;
    }
  }

  // 获取所有代码片段
  async getSnippets(includeContent = false) {
    try {
      const snippetsJson = await AsyncStorage.getItem(STORAGE_KEYS.SNIPPETS);
      if (!snippetsJson) {
        // 返回默认片段
        return this.getDefaultSnippets();
      }

      const snippets = JSON.parse(snippetsJson);

      // 如果需要包含完整内容，从文件系统加载
      if (includeContent) {
        await Promise.all(snippets.map(async (snippet) => {
          if (snippet.codePath) {
            try {
              const fileInfo = await FileSystem.getInfoAsync(snippet.codePath);
              if (fileInfo.exists) {
                snippet.code = await FileSystem.readAsStringAsync(snippet.codePath);
              }
            } catch (fileError) {
              console.error('读取代码片段文件失败:', fileError);
            }
          }
          return snippet;
        }));
      }

      return snippets;
    } catch (error) {
      console.error('获取代码片段失败:', error);
      return this.getDefaultSnippets();
    }
  }

  // 获取单个代码片段
  async getSnippetById(snippetId) {
    try {
      const snippets = await this.getSnippets(true); // 包含完整内容
      const snippet = snippets.find(s => s.id === snippetId);
      
      if (!snippet) {
        throw new Error('找不到指定的代码片段');
      }

      return snippet;
    } catch (error) {
      console.error('获取代码片段失败:', error);
      throw error;
    }
  }

  // 删除代码片段
  async deleteSnippet(snippetId) {
    try {
      const snippets = await this.getSnippets();
      const updatedSnippets = snippets.filter(snippet => snippet.id !== snippetId);
      
      // 保存更新后的列表
      await AsyncStorage.setItem(STORAGE_KEYS.SNIPPETS, JSON.stringify(updatedSnippets));

      // 删除相关文件
      const snippet = snippets.find(s => s.id === snippetId);
      if (snippet && snippet.codePath) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(snippet.codePath);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(snippet.codePath);
          }
        } catch (fileError) {
          console.error('删除代码片段文件失败:', fileError);
        }
      }

      return true;
    } catch (error) {
      console.error('删除代码片段失败:', error);
      throw error;
    }
  }

  // 搜索代码片段
  async searchSnippets(query) {
    try {
      const snippets = await this.getSnippets();
      const searchLower = query.toLowerCase();
      
      return snippets.filter(snippet => 
        snippet.name.toLowerCase().includes(searchLower) ||
        snippet.description.toLowerCase().includes(searchLower) ||
        (snippet.tags && snippet.tags.some(tag => tag.toLowerCase().includes(searchLower))) ||
        (snippet.categories && snippet.categories.some(cat => cat.toLowerCase().includes(searchLower)))
      );
    } catch (error) {
      console.error('搜索代码片段失败:', error);
      return [];
    }
  }

  // 获取分类列表
  async getCategories() {
    try {
      const categoriesJson = await AsyncStorage.getItem(STORAGE_KEYS.SNIPPET_CATEGORIES);
      
      if (categoriesJson) {
        return JSON.parse(categoriesJson);
      }

      // 从片段中提取分类
      const snippets = await this.getSnippets();
      const categories = new Set(['未分类']);
      
      snippets.forEach(snippet => {
        if (snippet.categories) {
          snippet.categories.forEach(cat => {
            categories.add(cat);
          });
        }
      });

      const categoryList = Array.from(categories);
      await AsyncStorage.setItem(STORAGE_KEYS.SNIPPET_CATEGORIES, JSON.stringify(categoryList));
      
      return categoryList;
    } catch (error) {
      console.error('获取分类列表失败:', error);
      return ['未分类'];
    }
  }

  // 添加分类
  async addCategory(categoryName) {
    try {
      const categories = await this.getCategories();
      
      if (!categories.includes(categoryName)) {
        categories.push(categoryName);
        await AsyncStorage.setItem(STORAGE_KEYS.SNIPPET_CATEGORIES, JSON.stringify(categories));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('添加分类失败:', error);
      throw error;
    }
  }

  // 删除分类
  async deleteCategory(categoryName) {
    try {
      // 检查是否有片段使用该分类
      const snippets = await this.getSnippets();
      const hasSnippetsWithCategory = snippets.some(snippet => 
        snippet.categories && snippet.categories.includes(categoryName)
      );
      
      if (hasSnippetsWithCategory) {
        throw new Error('该分类下有代码片段，无法删除');
      }
      
      const categories = await this.getCategories();
      const filteredCategories = categories.filter(cat => cat !== categoryName);
      await AsyncStorage.setItem(STORAGE_KEYS.SNIPPET_CATEGORIES, JSON.stringify(filteredCategories));
      
      return true;
    } catch (error) {
      console.error('删除分类失败:', error);
      throw error;
    }
  }

  // 按分类获取代码片段
  async getSnippetsByCategory(categoryName) {
    try {
      const snippets = await this.getSnippets();
      return snippets.filter(snippet => 
        snippet.categories && snippet.categories.includes(categoryName)
      );
    } catch (error) {
      console.error('按分类获取代码片段失败:', error);
      return [];
    }
  }

  // 按语言获取代码片段
  async getSnippetsByLanguage(language) {
    try {
      const snippets = await this.getSnippets();
      return snippets.filter(snippet => snippet.language === language);
    } catch (error) {
      console.error('按语言获取代码片段失败:', error);
      return [];
    }
  }

  // 获取收藏的代码片段
  async getFavoriteSnippets() {
    try {
      const snippets = await this.getSnippets();
      return snippets.filter(snippet => snippet.isFavorite);
    } catch (error) {
      console.error('获取收藏的代码片段失败:', error);
      return [];
    }
  }

  // 切换收藏状态
  async toggleFavorite(snippetId) {
    try {
      const snippets = await this.getSnippets();
      const snippetIndex = snippets.findIndex(s => s.id === snippetId);
      
      if (snippetIndex === -1) {
        throw new Error('找不到指定的代码片段');
      }
      
      snippets[snippetIndex].isFavorite = !snippets[snippetIndex].isFavorite;
      snippets[snippetIndex].updatedTime = new Date().getTime();
      
      await AsyncStorage.setItem(STORAGE_KEYS.SNIPPETS, JSON.stringify(snippets));
      
      return snippets[snippetIndex];
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      throw error;
    }
  }

  // 添加到最近使用
  async addToRecentlyUsed(snippetId) {
    try {
      const recentlyUsedJson = await AsyncStorage.getItem(STORAGE_KEYS.RECENTLY_USED);
      const recentlyUsed = recentlyUsedJson ? JSON.parse(recentlyUsedJson) : [];
      
      // 移除已存在的相同ID（避免重复）
      const filtered = recentlyUsed.filter(id => id !== snippetId);
      // 添加到开头
      filtered.unshift(snippetId);
      // 只保留最近20个
      const limited = filtered.slice(0, 20);
      
      await AsyncStorage.setItem(STORAGE_KEYS.RECENTLY_USED, JSON.stringify(limited));
      return true;
    } catch (error) {
      console.error('添加到最近使用失败:', error);
      return false;
    }
  }

  // 获取最近使用的代码片段
  async getRecentlyUsedSnippets() {
    try {
      const recentlyUsedJson = await AsyncStorage.getItem(STORAGE_KEYS.RECENTLY_USED);
      const recentlyUsedIds = recentlyUsedJson ? JSON.parse(recentlyUsedJson) : [];
      
      if (recentlyUsedIds.length === 0) {
        return [];
      }
      
      const allSnippets = await this.getSnippets(true);
      const recentlyUsedSnippets = [];
      
      // 按照最近使用顺序排列
      recentlyUsedIds.forEach(id => {
        const snippet = allSnippets.find(s => s.id === id);
        if (snippet) {
          recentlyUsedSnippets.push(snippet);
        }
      });
      
      return recentlyUsedSnippets;
    } catch (error) {
      console.error('获取最近使用的代码片段失败:', error);
      return [];
    }
  }

  // 生成可替换变量的代码
  async generateCodeWithVariables(snippetId, variables) {
    try {
      const snippet = await this.getSnippetById(snippetId);
      let code = snippet.code;
      
      // 替换变量
      if (snippet.variables && snippet.variables.length > 0 && variables) {
        snippet.variables.forEach(variable => {
          const regex = new RegExp(`\$\{${variable.name}\}`, 'g');
          const replacement = variables[variable.name] || variable.default || '';
          code = code.replace(regex, replacement);
        });
      }
      
      // 添加到最近使用
      this.addToRecentlyUsed(snippetId);
      
      return code;
    } catch (error) {
      console.error('生成带变量的代码失败:', error);
      throw error;
    }
  }

  // 导入代码片段
  async importSnippets(snippetsData) {
    try {
      const importedSnippets = JSON.parse(snippetsData);
      
      if (!Array.isArray(importedSnippets)) {
        throw new Error('导入数据格式不正确');
      }
      
      const existingSnippets = await this.getSnippets();
      
      // 处理每个导入的片段
      const importPromises = importedSnippets.map(async (snippet) => {
        // 生成新ID以避免冲突
        const newSnippet = {
          ...snippet,
          id: this.generateSnippetId(),
          createdTime: new Date().getTime(),
          updatedTime: new Date().getTime()
        };
        
        return await this.saveSnippet(newSnippet);
      });
      
      const importedResults = await Promise.all(importPromises);
      
      // 更新分类列表
      await this.getCategories(); // 重新生成分类列表
      
      return importedResults.length;
    } catch (error) {
      console.error('导入代码片段失败:', error);
      throw error;
    }
  }

  // 导出代码片段
  async exportSnippets(snippetIds = null) {
    try {
      let snippetsToExport = await this.getSnippets(true);
      
      if (snippetIds && Array.isArray(snippetIds)) {
        snippetsToExport = snippetsToExport.filter(snippet => snippetIds.includes(snippet.id));
      }
      
      // 移除文件路径信息，只保留实际代码
      snippetsToExport.forEach(snippet => {
        if (snippet.codePath && !snippet.code) {
          snippet.code = ''; // 确保有代码字段
        }
        delete snippet.codePath; // 移除文件路径
      });
      
      return JSON.stringify(snippetsToExport, null, 2);
    } catch (error) {
      console.error('导出代码片段失败:', error);
      throw error;
    }
  }

  // 获取默认代码片段
  getDefaultSnippets() {
    return [
      {
        id: 'default_latex_eq',
        name: 'LaTeX方程模板',
        description: '标准LaTeX方程环境模板',
        code: '\\begin{equation}\\n  % 在此输入方程\\n  E = mc^2\\n\\end{equation}',
        language: 'latex',
        categories: ['LaTeX'],
        tags: ['equation', '数学', '公式'],
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: [],
        isFavorite: false
      },
      {
        id: 'default_integral',
        name: '积分公式',
        description: '标准积分公式模板',
        code: '\\int_{a}^{b} f(x) dx = F(b) - F(a)',
        language: 'latex',
        categories: ['LaTeX', '积分'],
        tags: ['integral', '数学', '微积分'],
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: [],
        isFavorite: false
      },
      {
        id: 'default_matrix',
        name: '矩阵表示',
        description: '标准矩阵表示模板',
        code: '\\begin{bmatrix}\\n  a_{11} & a_{12} & \\cdots & a_{1n} \\\\\\n  a_{21} & a_{22} & \\cdots & a_{2n} \\\\\\n  \\vdots & \\vdots & \\ddots & \\vdots \\\\\\n  a_{m1} & a_{m2} & \\cdots & a_{mn} \\
\\end{bmatrix}',
        language: 'latex',
        categories: ['LaTeX', '线性代数'],
        tags: ['matrix', 'linear algebra', '线代'],
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: [],
        isFavorite: false
      },
      {
        id: 'default_python_plot',
        name: 'Python绘图代码',
        description: '使用Matplotlib绘制函数图像',
        code: 'import numpy as np\\nimport matplotlib.pyplot as plt\\n\\n# 生成数据\\nx = np.linspace(0, 10, 1000)\\ny = np.sin(x)  # 替换为你想要的函数\\n\\n# 创建图形\\nplt.figure(figsize=(10, 6))\\nplt.plot(x, y, label="函数图像")\\nplt.title("函数图像")\\nplt.xlabel("X轴")\\nplt.ylabel("Y轴")\\nplt.grid(True)\\nplt.legend()\\n\\n# 显示图形\\nplt.show()',
        language: 'python',
        categories: ['Python', '可视化'],
        tags: ['plot', 'matplotlib', 'visualization'],
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: [],
        isFavorite: false
      },
      {
        id: 'default_calculus_proof',
        name: '微积分证明模板',
        description: '用于数学证明的LaTeX模板',
        code: '\\section{证明}\\n\\begin{proof}\\n  要证明: $f(x)$ 在区间 $[a, b]$ 上连续。\\\\n  \\n  根据连续性的定义，我们需要证明对于任意 $x_0 \\in [a, b]$，有 \\\\n  \\begin{equation}\\n    \\lim_{x \\to x_0} f(x) = f(x_0)\\n  \\end{equation}\\n  \\n  具体步骤如下: \\\\n  1. 首先，... \\\\n  2. 其次，... \\\\n  3. 因此，...\\n  \\n  综上所述，命题得证。\\n\\end{proof}',
        language: 'latex',
        categories: ['LaTeX', '证明'],
        tags: ['proof', 'calculus', '微积分'],
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        variables: [],
        isFavorite: false
      }
    ];
  }

  // 生成片段ID
  generateSnippetId() {
    return 'snippet_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// 创建单例实例
const codeSnippetService = new CodeSnippetService();

export default codeSnippetService;
export { STORAGE_KEYS, FILE_PATHS };