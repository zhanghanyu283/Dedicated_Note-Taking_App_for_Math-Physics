import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import FileSystemUtils from '../utils/FileSystemUtils';
import StorageService from './StorageService';

// 存储键名
const STORAGE_KEYS = {
  WHITEBOARD_DATA: 'whiteboard_data',
  WHITEBOARD_SETTINGS: 'whiteboard_settings',
  WHITEBOARD_TEMPLATES: 'whiteboard_templates',
  WHITEBOARD_HISTORY: 'whiteboard_history'
};

// 文件系统路径
const FILE_PATHS = {
  WHITEBOARD_FOLDER: Platform.OS === 'ios' 
    ? `${FileSystem.documentDirectory}Whiteboards/`
    : `${FileSystem.cacheDirectory}Whiteboards/`,
  TEMPLATES_FOLDER: Platform.OS === 'ios' 
    ? `${FileSystem.documentDirectory}WhiteboardTemplates/`
    : `${FileSystem.cacheDirectory}WhiteboardTemplates/`
};

// 白板默认设置
const DEFAULT_SETTINGS = {
  penColor: '#000000',
  penWidth: 2,
  backgroundColor: '#ffffff',
  eraserWidth: 10,
  showGrid: true,
  gridSize: 20,
  gridColor: '#e0e0e0',
  showRulers: false,
  undoLimit: 30,
  autoSaveInterval: 30000, // 30秒
  zoomEnabled: true,
  maxZoom: 3,
  minZoom: 0.5,
  showTooltips: true
};

// 白板工具类型
const TOOL_TYPES = {
  PEN: 'pen',
  ERASER: 'eraser',
  SELECT: 'select',
  TEXT: 'text',
  SHAPE: 'shape',
  IMAGE: 'image',
  MATH: 'math'
};

// 形状类型
const SHAPE_TYPES = {
  LINE: 'line',
  RECTANGLE: 'rectangle',
  CIRCLE: 'circle',
  TRIANGLE: 'triangle',
  ARROW: 'arrow',
  POLYGON: 'polygon'
};

class WhiteboardService {
  constructor() {
    this.storageService = StorageService;
    this.currentWhiteboard = null;
    this.history = []; // 用于撤销/重做
    this.historyIndex = -1;
    this.initialize();
  }

  // 初始化服务
  async initialize() {
    try {
      // 初始化文件系统
      await this.initializeFileSystem();

      // 确保设置存在
      const settings = await this.getSettings();
      if (!settings) {
        await this.saveSettings(DEFAULT_SETTINGS);
      }

      // 确保模板存在
      const templates = await this.getTemplates();
      if (!templates || templates.length === 0) {
        await this.saveTemplates(this.getDefaultTemplates());
      }
    } catch (error) {
      console.error('白板服务初始化失败:', error);
    }
  }

  // 初始化文件系统
  async initializeFileSystem() {
    try {
      // 创建白板文件夹
      const whiteboardFolderExists = await FileSystem.getInfoAsync(FILE_PATHS.WHITEBOARD_FOLDER);
      if (!whiteboardFolderExists.exists) {
        await FileSystem.makeDirectoryAsync(FILE_PATHS.WHITEBOARD_FOLDER, { intermediates: true });
      }

      // 创建模板文件夹
      const templatesFolderExists = await FileSystem.getInfoAsync(FILE_PATHS.TEMPLATES_FOLDER);
      if (!templatesFolderExists.exists) {
        await FileSystem.makeDirectoryAsync(FILE_PATHS.TEMPLATES_FOLDER, { intermediates: true });
      }
    } catch (error) {
      console.error('初始化白板文件系统失败:', error);
    }
  }

  // 获取默认模板
  getDefaultTemplates() {
    return [
      {
        id: 'blank',
        name: '空白',
        backgroundColor: '#ffffff',
        showGrid: false
      },
      {
        id: 'grid',
        name: '方格纸',
        backgroundColor: '#ffffff',
        showGrid: true,
        gridSize: 10,
        gridColor: '#e0e0e0'
      },
      {
        id: 'lined',
        name: '横线纸',
        backgroundColor: '#ffffff',
        showGrid: true,
        gridSize: 20,
        gridColor: '#e0e0e0',
        gridType: 'lined'
      },
      {
        id: 'graph',
        name: '坐标系',
        backgroundColor: '#ffffff',
        showGrid: true,
        gridSize: 20,
        gridColor: '#e0e0e0',
        hasAxes: true
      },
      {
        id: 'math',
        name: '数学纸',
        backgroundColor: '#ffffff',
        showGrid: true,
        gridSize: 15,
        gridColor: '#e0e0e0',
        hasAxes: true,
        showAngleMarkers: true
      },
      {
        id: 'dark',
        name: '深色模式',
        backgroundColor: '#1a1a1a',
        showGrid: true,
        gridSize: 20,
        gridColor: '#333333'
      }
    ];
  }

  // 创建新白板
  async createWhiteboard(title = 'Untitled Whiteboard', templateId = 'blank') {
    try {
      // 获取模板设置
      const templates = await this.getTemplates();
      const template = templates.find(t => t.id === templateId) || templates[0];

      // 创建白板数据
      const newWhiteboard = {
        id: 'wb_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        title,
        createdAt: new Date().getTime(),
        updatedAt: new Date().getTime(),
        width: 1600,
        height: 2400,
        backgroundColor: template.backgroundColor || DEFAULT_SETTINGS.backgroundColor,
        showGrid: template.showGrid !== undefined ? template.showGrid : DEFAULT_SETTINGS.showGrid,
        gridSize: template.gridSize || DEFAULT_SETTINGS.gridSize,
        gridColor: template.gridColor || DEFAULT_SETTINGS.gridColor,
        hasAxes: template.hasAxes || false,
        showAngleMarkers: template.showAngleMarkers || false,
        layers: [
          {
            id: 'layer_0',
            name: 'Background',
            visible: true,
            locked: false,
            strokes: []
          },
          {
            id: 'layer_1',
            name: 'Main',
            visible: true,
            locked: false,
            strokes: []
          }
        ],
        objects: [], // 文本、形状、图像等非笔触对象
        cameraPosition: { x: 0, y: 0, zoom: 1 },
        selectedTool: TOOL_TYPES.PEN,
        selectedShape: SHAPE_TYPES.LINE
      };

      // 保存到文件系统
      await this.saveWhiteboardToFile(newWhiteboard);

      // 更新当前白板
      this.currentWhiteboard = newWhiteboard;
      this.resetHistory();

      // 添加到历史记录
      await this.addToHistory(newWhiteboard.id, newWhiteboard.title);

      return newWhiteboard;
    } catch (error) {
      console.error('创建新白板失败:', error);
      throw error;
    }
  }

  // 打开现有白板
  async openWhiteboard(whiteboardId) {
    try {
      // 从文件系统加载白板
      const whiteboard = await this.loadWhiteboardFromFile(whiteboardId);
      if (!whiteboard) {
        throw new Error('找不到指定的白板');
      }

      // 更新当前白板
      this.currentWhiteboard = whiteboard;
      this.resetHistory();

      // 更新历史记录
      await this.addToHistory(whiteboard.id, whiteboard.title);

      return whiteboard;
    } catch (error) {
      console.error('打开白板失败:', error);
      throw error;
    }
  }

  // 保存白板到文件系统
  async saveWhiteboardToFile(whiteboard) {
    try {
      // 更新更新时间
      whiteboard.updatedAt = new Date().getTime();

      // 保存到文件
      const filePath = `${FILE_PATHS.WHITEBOARD_FOLDER}${whiteboard.id}.json`;
      await FileSystem.writeAsStringAsync(filePath, JSON.stringify(whiteboard));

      // 更新当前白板
      if (this.currentWhiteboard && this.currentWhiteboard.id === whiteboard.id) {
        this.currentWhiteboard = whiteboard;
      }

      return true;
    } catch (error) {
      console.error('保存白板到文件失败:', error);
      throw error;
    }
  }

  // 从文件系统加载白板
  async loadWhiteboardFromFile(whiteboardId) {
    try {
      const filePath = `${FILE_PATHS.WHITEBOARD_FOLDER}${whiteboardId}.json`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      
      if (!fileInfo.exists) {
        return null;
      }

      const fileContent = await FileSystem.readAsStringAsync(filePath);
      const whiteboard = JSON.parse(fileContent);

      return whiteboard;
    } catch (error) {
      console.error('从文件加载白板失败:', error);
      return null;
    }
  }

  // 保存当前白板
  async saveCurrentWhiteboard() {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 保存当前状态到历史记录
      this.saveStateToHistory();

      // 保存到文件系统
      return await this.saveWhiteboardToFile(this.currentWhiteboard);
    } catch (error) {
      console.error('保存当前白板失败:', error);
      throw error;
    }
  }

  // 获取所有白板列表
  async getAllWhiteboards() {
    try {
      const whiteboards = [];
      const files = await FileSystem.readDirectoryAsync(FILE_PATHS.WHITEBOARD_FOLDER);
      
      // 只处理JSON文件
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      // 读取每个文件的元数据
      for (const file of jsonFiles) {
        try {
          const filePath = `${FILE_PATHS.WHITEBOARD_FOLDER}${file}`;
          const fileContent = await FileSystem.readAsStringAsync(filePath);
          const whiteboard = JSON.parse(fileContent);
          
          // 只提取必要的元数据，避免加载大文件
          whiteboards.push({
            id: whiteboard.id,
            title: whiteboard.title,
            createdAt: whiteboard.createdAt,
            updatedAt: whiteboard.updatedAt,
            thumbnail: whiteboard.thumbnail || null
          });
        } catch (fileError) {
          console.error(`读取白板文件 ${file} 失败:`, fileError);
          // 继续处理其他文件
        }
      }

      // 按更新时间排序（最新的在前）
      whiteboards.sort((a, b) => b.updatedAt - a.updatedAt);

      return whiteboards;
    } catch (error) {
      console.error('获取所有白板失败:', error);
      return [];
    }
  }

  // 删除白板
  async deleteWhiteboard(whiteboardId) {
    try {
      const filePath = `${FILE_PATHS.WHITEBOARD_FOLDER}${whiteboardId}.json`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      
      if (!fileInfo.exists) {
        throw new Error('找不到指定的白板');
      }

      // 删除文件
      await FileSystem.deleteAsync(filePath);

      // 如果删除的是当前白板，清空当前白板
      if (this.currentWhiteboard && this.currentWhiteboard.id === whiteboardId) {
        this.currentWhiteboard = null;
        this.resetHistory();
      }

      // 从历史记录中移除
      await this.removeFromHistory(whiteboardId);

      return true;
    } catch (error) {
      console.error('删除白板失败:', error);
      throw error;
    }
  }

  // 重命名白板
  async renameWhiteboard(whiteboardId, newTitle) {
    try {
      // 加载白板
      const whiteboard = await this.loadWhiteboardFromFile(whiteboardId);
      if (!whiteboard) {
        throw new Error('找不到指定的白板');
      }

      // 更新标题
      whiteboard.title = newTitle;
      whiteboard.updatedAt = new Date().getTime();

      // 保存更新后的白板
      await this.saveWhiteboardToFile(whiteboard);

      // 如果是当前白板，更新当前白板
      if (this.currentWhiteboard && this.currentWhiteboard.id === whiteboardId) {
        this.currentWhiteboard.title = newTitle;
        this.currentWhiteboard.updatedAt = whiteboard.updatedAt;
      }

      // 更新历史记录
      await this.updateHistoryTitle(whiteboardId, newTitle);

      return whiteboard;
    } catch (error) {
      console.error('重命名白板失败:', error);
      throw error;
    }
  }

  // 添加笔触到当前白板
  async addStroke(strokeData, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 为笔触生成ID
      const stroke = {
        id: 'stroke_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...strokeData,
        createdAt: new Date().getTime()
      };

      // 添加到图层
      layer.strokes.push(stroke);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return stroke;
    } catch (error) {
      console.error('添加笔触失败:', error);
      throw error;
    }
  }

  // 更新笔触
  async updateStroke(strokeId, updatedData, layerId = null) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找笔触
      let foundStroke = null;
      let foundLayer = null;

      if (layerId) {
        // 已知图层ID，直接查找
        foundLayer = this.currentWhiteboard.layers.find(l => l.id === layerId);
        if (foundLayer) {
          foundStroke = foundLayer.strokes.find(s => s.id === strokeId);
        }
      } else {
        // 未知图层ID，遍历所有图层查找
        for (const layer of this.currentWhiteboard.layers) {
          if (layer.visible && !layer.locked) {
            const stroke = layer.strokes.find(s => s.id === strokeId);
            if (stroke) {
              foundStroke = stroke;
              foundLayer = layer;
              break;
            }
          }
        }
      }

      if (!foundStroke || !foundLayer) {
        throw new Error('找不到指定的笔触');
      }

      // 更新笔触数据
      Object.assign(foundStroke, updatedData);
      foundStroke.updatedAt = new Date().getTime();

      // 保存状态到历史记录
      this.saveStateToHistory();

      return foundStroke;
    } catch (error) {
      console.error('更新笔触失败:', error);
      throw error;
    }
  }

  // 删除笔触
  async deleteStroke(strokeId, layerId = null) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找笔触
      let strokeIndex = -1;
      let foundLayer = null;

      if (layerId) {
        // 已知图层ID，直接查找
        foundLayer = this.currentWhiteboard.layers.find(l => l.id === layerId);
        if (foundLayer) {
          strokeIndex = foundLayer.strokes.findIndex(s => s.id === strokeId);
        }
      } else {
        // 未知图层ID，遍历所有图层查找
        for (const layer of this.currentWhiteboard.layers) {
          if (layer.visible && !layer.locked) {
            strokeIndex = layer.strokes.findIndex(s => s.id === strokeId);
            if (strokeIndex !== -1) {
              foundLayer = layer;
              break;
            }
          }
        }
      }

      if (strokeIndex === -1 || !foundLayer) {
        throw new Error('找不到指定的笔触');
      }

      // 删除笔触
      foundLayer.strokes.splice(strokeIndex, 1);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return true;
    } catch (error) {
      console.error('删除笔触失败:', error);
      throw error;
    }
  }

  // 擦除区域
  async eraseArea(erasePath, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 保存状态到历史记录（在更改前）
      this.saveStateToHistory();

      // 过滤掉与擦除路径相交的笔触
      // 这是一个简化的实现，实际应用中需要更复杂的几何计算
      const remainingStrokes = layer.strokes.filter(stroke => {
        // 这里只是一个示例，实际应用中需要计算路径交点
        // 对于简单的实现，我们可以认为所有与擦除区域重叠的笔触都会被完全擦除
        // 在实际应用中，应该实现更精确的擦除（如只擦除重叠部分）
        return !this.pathsIntersect(stroke.path, erasePath);
      });

      // 更新图层
      layer.strokes = remainingStrokes;

      return true;
    } catch (error) {
      console.error('擦除区域失败:', error);
      throw error;
    }
  }

  // 检查两个路径是否相交（简化实现）
  pathsIntersect(path1, path2) {
    // 这是一个简化的实现，实际应用中需要更复杂的几何计算
    // 这里只是检查两个路径的包围盒是否重叠
    const bbox1 = this.getPathBoundingBox(path1);
    const bbox2 = this.getPathBoundingBox(path2);

    return !(bbox1.right < bbox2.left || 
             bbox1.left > bbox2.right || 
             bbox1.bottom < bbox2.top || 
             bbox1.top > bbox2.bottom);
  }

  // 获取路径的包围盒
  getPathBoundingBox(path) {
    if (!path || path.length === 0) {
      return { left: 0, top: 0, right: 0, bottom: 0 };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const point of path) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    return { left: minX, top: minY, right: maxX, bottom: maxY };
  }

  // 添加形状
  async addShape(shapeData, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 为形状生成ID
      const shape = {
        id: 'shape_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        type: 'shape',
        shapeType: shapeData.shapeType || SHAPE_TYPES.RECTANGLE,
        ...shapeData,
        createdAt: new Date().getTime()
      };

      // 添加到图层
      layer.strokes.push(shape);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return shape;
    } catch (error) {
      console.error('添加形状失败:', error);
      throw error;
    }
  }

  // 添加文本
  async addText(textData, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 为文本生成ID
      const text = {
        id: 'text_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        type: 'text',
        text: '',
        fontSize: 24,
        fontFamily: 'Arial',
        color: '#000000',
        x: 0,
        y: 0,
        rotation: 0,
        ...textData,
        createdAt: new Date().getTime()
      };

      // 添加到图层
      layer.strokes.push(text);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return text;
    } catch (error) {
      console.error('添加文本失败:', error);
      throw error;
    }
  }

  // 添加图像
  async addImage(imageUri, imageData = {}, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 为图像生成ID
      const image = {
        id: 'image_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        type: 'image',
        uri: imageUri,
        x: 0,
        y: 0,
        width: 200,
        height: 200,
        rotation: 0,
        scale: 1,
        opacity: 1,
        ...imageData,
        createdAt: new Date().getTime()
      };

      // 添加到图层
      layer.strokes.push(image);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return image;
    } catch (error) {
      console.error('添加图像失败:', error);
      throw error;
    }
  }

  // 添加LaTeX公式
  async addLaTeX(latexCode, latexData = {}, layerId = 'layer_1') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 为LaTeX生成ID
      const latex = {
        id: 'latex_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        type: 'latex',
        code: latexCode,
        fontSize: 24,
        color: '#000000',
        x: 0,
        y: 0,
        rotation: 0,
        ...latexData,
        createdAt: new Date().getTime()
      };

      // 添加到图层
      layer.strokes.push(latex);

      // 保存状态到历史记录
      this.saveStateToHistory();

      return latex;
    } catch (error) {
      console.error('添加LaTeX公式失败:', error);
      throw error;
    }
  }

  // 创建新图层
  async createLayer(name = 'New Layer') {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 保存状态到历史记录
      this.saveStateToHistory();

      // 创建新图层
      const newLayer = {
        id: 'layer_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        name,
        visible: true,
        locked: false,
        strokes: []
      };

      // 添加到图层列表
      this.currentWhiteboard.layers.push(newLayer);

      return newLayer;
    } catch (error) {
      console.error('创建新图层失败:', error);
      throw error;
    }
  }

  // 删除图层
  async deleteLayer(layerId) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 确保至少保留一个图层
      if (this.currentWhiteboard.layers.length <= 1) {
        throw new Error('至少需要保留一个图层');
      }

      // 查找图层索引
      const layerIndex = this.currentWhiteboard.layers.findIndex(l => l.id === layerId);
      if (layerIndex === -1) {
        throw new Error('找不到指定的图层');
      }

      // 保存状态到历史记录
      this.saveStateToHistory();

      // 删除图层
      this.currentWhiteboard.layers.splice(layerIndex, 1);

      return true;
    } catch (error) {
      console.error('删除图层失败:', error);
      throw error;
    }
  }

  // 重命名图层
  async renameLayer(layerId, newName) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 保存状态到历史记录
      this.saveStateToHistory();

      // 更新图层名称
      layer.name = newName;

      return layer;
    } catch (error) {
      console.error('重命名图层失败:', error);
      throw error;
    }
  }

  // 切换图层可见性
  async toggleLayerVisibility(layerId) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 保存状态到历史记录
      this.saveStateToHistory();

      // 切换可见性
      layer.visible = !layer.visible;

      return layer;
    } catch (error) {
      console.error('切换图层可见性失败:', error);
      throw error;
    }
  }

  // 切换图层锁定状态
  async toggleLayerLock(layerId) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层
      const layer = this.currentWhiteboard.layers.find(l => l.id === layerId);
      if (!layer) {
        throw new Error('找不到指定的图层');
      }

      // 切换锁定状态
      layer.locked = !layer.locked;

      return layer;
    } catch (error) {
      console.error('切换图层锁定状态失败:', error);
      throw error;
    }
  }

  // 移动图层（上移/下移）
  async moveLayer(layerId, direction) {
    try {
      if (!this.currentWhiteboard) {
        throw new Error('没有打开的白板');
      }

      // 查找图层索引
      const layerIndex = this.currentWhiteboard.layers.findIndex(l => l.id === layerId);
      if (layerIndex === -1) {
        throw new Error('找不到指定的图层');
      }

      // 计算新索引
      let newIndex;
      if (direction === 'up') {
        newIndex = layerIndex - 1;
      } else if (direction === 'down') {
        newIndex = layerIndex + 1;
      } else {
        throw new Error('无效的移动方向');
      }

      // 检查边界
      if (newIndex < 0 || newIndex >= this.currentWhiteboard.layers.length) {
        return false; // 无法移动
      }

      // 保存状态到历史记录
      this.saveStateToHistory();

      // 移动图层
      const [movedLayer] = this.currentWhiteboard.layers.splice(layerIndex, 1);
      this.currentWhiteboard.layers.splice(newIndex, 0, movedLayer);

      return true;
    } catch (error) {
      console.error('移动图层失败:', error);
      throw error;
    }
  }

  // 撤销操作
  async undo() {
    try {
      if (!this.currentWhiteboard || this.historyIndex <= 0) {
        return false; // 没有可撤销的操作
      }

      // 移动到前一个历史状态
      this.historyIndex--;
      const prevState = this.history[this.historyIndex];

      // 恢复前一个状态
      this.currentWhiteboard = JSON.parse(JSON.stringify(prevState));

      return true;
    } catch (error) {
      console.error('撤销操作失败:', error);
      return false;
    }
  }

  // 重做操作
  async redo() {
    try {
      if (!this.currentWhiteboard || this.historyIndex >= this.history.length - 1) {
        return false; // 没有可重做的操作
      }

      // 移动到后一个历史状态
      this.historyIndex++;
      const nextState = this.history[this.historyIndex];

      // 恢复后一个状态
      this.currentWhiteboard = JSON.parse(JSON.stringify(nextState));

      return true;
    } catch (error) {
      console.error('重做操作失败:', error);
      return false;
    }
  }

  // 保存当前状态到历史记录
  saveStateToHistory() {
    try {
      if (!this.currentWhiteboard) {
        return;
      }

      // 如果已经前进了几个历史步骤，清除后面的历史
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }

      // 深拷贝当前状态
      const currentStateCopy = JSON.parse(JSON.stringify(this.currentWhiteboard));

      // 添加到历史记录
      this.history.push(currentStateCopy);
      this.historyIndex = this.history.length - 1;

      // 限制历史记录数量
      const settings = this.getDefaultSettings(); // 使用默认设置或从存储中获取
      const undoLimit = settings.undoLimit || DEFAULT_SETTINGS.undoLimit;
      if (this.history.length > undoLimit) {
        this.history.shift();
        this.historyIndex--;
      }
    } catch (error) {
      console.error('保存状态到历史记录失败:', error);
    }
  }

  // 重置历史记录
  resetHistory() {
    this.history = [];
    this.historyIndex = -1;
    if (this.currentWhiteboard) {
      this.saveStateToHistory();
    }
  }

  // 保存设置
  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.WHITEBOARD_SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('保存白板设置失败:', error);
      return false;
    }
  }

  // 获取设置
  async getSettings() {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_SETTINGS);
      return settingsJson ? JSON.parse(settingsJson) : DEFAULT_SETTINGS;
    } catch (error) {
      console.error('获取白板设置失败:', error);
      return DEFAULT_SETTINGS;
    }
  }

  // 保存模板
  async saveTemplates(templates) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.WHITEBOARD_TEMPLATES, JSON.stringify(templates));
      return true;
    } catch (error) {
      console.error('保存白板模板失败:', error);
      return false;
    }
  }

  // 获取模板
  async getTemplates() {
    try {
      const templatesJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_TEMPLATES);
      return templatesJson ? JSON.parse(templatesJson) : [];
    } catch (error) {
      console.error('获取白板模板失败:', error);
      return [];
    }
  }

  // 添加新模板
  async addTemplate(template) {
    try {
      const templates = await this.getTemplates();
      templates.push({
        id: template.id || 'template_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...template
      });
      return await this.saveTemplates(templates);
    } catch (error) {
      console.error('添加白板模板失败:', error);
      return false;
    }
  }

  // 删除模板
  async deleteTemplate(templateId) {
    try {
      const templates = await this.getTemplates();
      const filteredTemplates = templates.filter(t => t.id !== templateId);
      return await this.saveTemplates(filteredTemplates);
    } catch (error) {
      console.error('删除白板模板失败:', error);
      return false;
    }
  }

  // 添加到历史记录
  async addToHistory(whiteboardId, title) {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_HISTORY);
      const history = historyJson ? JSON.parse(historyJson) : [];

      // 检查是否已存在
      const existingIndex = history.findIndex(item => item.id === whiteboardId);
      if (existingIndex >= 0) {
        // 更新已存在的项
        history[existingIndex] = {
          id: whiteboardId,
          title,
          lastAccessed: new Date().getTime()
        };
      } else {
        // 添加新项
        history.push({
          id: whiteboardId,
          title,
          lastAccessed: new Date().getTime()
        });
      }

      // 按访问时间排序（最近的在前）
      history.sort((a, b) => b.lastAccessed - a.lastAccessed);

      // 限制历史记录数量
      const limitedHistory = history.slice(0, 50);
      await AsyncStorage.setItem(STORAGE_KEYS.WHITEBOARD_HISTORY, JSON.stringify(limitedHistory));

      return true;
    } catch (error) {
      console.error('添加到白板历史记录失败:', error);
      return false;
    }
  }

  // 获取历史记录
  async getHistory() {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_HISTORY);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('获取白板历史记录失败:', error);
      return [];
    }
  }

  // 从历史记录中移除
  async removeFromHistory(whiteboardId) {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_HISTORY);
      const history = historyJson ? JSON.parse(historyJson) : [];
      
      const filteredHistory = history.filter(item => item.id !== whiteboardId);
      await AsyncStorage.setItem(STORAGE_KEYS.WHITEBOARD_HISTORY, JSON.stringify(filteredHistory));
      
      return true;
    } catch (error) {
      console.error('从白板历史记录中移除失败:', error);
      return false;
    }
  }

  // 更新历史记录标题
  async updateHistoryTitle(whiteboardId, newTitle) {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.WHITEBOARD_HISTORY);
      const history = historyJson ? JSON.parse(historyJson) : [];
      
      const item = history.find(item => item.id === whiteboardId);
      if (item) {
        item.title = newTitle;
        await AsyncStorage.setItem(STORAGE_KEYS.WHITEBOARD_HISTORY, JSON.stringify(history));
      }
      
      return true;
    } catch (error) {
      console.error('更新白板历史记录标题失败:', error);
      return false;
    }
  }

  // 清空历史记录
  async clearHistory() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.WHITEBOARD_HISTORY);
      return true;
    } catch (error) {
      console.error('清空白板历史记录失败:', error);
      return false;
    }
  }

  // 导出白板为图片（模拟实现）
  async exportAsImage(whiteboardId) {
    try {
      // 在实际应用中，这里应该实现真正的导出功能
      // 这里只是模拟生成一个文件路径
      const exportPath = `${FileSystem.documentDirectory}export_${whiteboardId}.png`;
      
      // 模拟导出过程
      await FileSystem.writeAsStringAsync(exportPath, '');
      
      return {
        success: true,
        filePath: exportPath,
        message: '白板已导出为图片。在实际应用中，这里会实现真正的图像渲染和导出功能。'
      };
    } catch (error) {
      console.error('导出白板为图片失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // 分享白板（模拟实现）
  async shareWhiteboard(whiteboardId) {
    try {
      // 首先导出为图片
      const exportResult = await this.exportAsImage(whiteboardId);
      if (!exportResult.success) {
        throw new Error(exportResult.error || '导出失败');
      }

      // 检查是否可以分享
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('分享功能不可用');
      }

      // 执行分享
      await Sharing.shareAsync(exportResult.filePath, {
        mimeType: 'image/png',
        dialogTitle: '分享白板',
        UTI: 'public.png'
      });

      return { success: true };
    } catch (error) {
      console.error('分享白板失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // 将白板保存到相册
  async saveToGallery(whiteboardId) {
    try {
      // 首先导出为图片
      const exportResult = await this.exportAsImage(whiteboardId);
      if (!exportResult.success) {
        throw new Error(exportResult.error || '导出失败');
      }

      // 请求权限
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('需要相册权限才能保存图片');
      }

      // 保存到相册
      await MediaLibrary.createAssetAsync(exportResult.filePath);

      return { success: true };
    } catch (error) {
      console.error('保存白板到相册失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // 复制白板
  async duplicateWhiteboard(whiteboardId, newTitle = null) {
    try {
      // 加载原始白板
      const originalWhiteboard = await this.loadWhiteboardFromFile(whiteboardId);
      if (!originalWhiteboard) {
        throw new Error('找不到指定的白板');
      }

      // 创建副本
      const duplicate = {
        ...JSON.parse(JSON.stringify(originalWhiteboard)),
        id: 'wb_' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        title: newTitle || originalWhiteboard.title + ' (副本)',
        createdAt: new Date().getTime(),
        updatedAt: new Date().getTime()
      };

      // 保存副本
      await this.saveWhiteboardToFile(duplicate);

      // 添加到历史记录
      await this.addToHistory(duplicate.id, duplicate.title);

      return duplicate;
    } catch (error) {
      console.error('复制白板失败:', error);
      throw error;
    }
  }
}

// 创建单例实例
const whiteboardService = new WhiteboardService();

export default whiteboardService;
export { STORAGE_KEYS, FILE_PATHS, DEFAULT_SETTINGS, TOOL_TYPES, SHAPE_TYPES };