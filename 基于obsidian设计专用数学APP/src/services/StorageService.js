import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import FileSystemUtils from '../utils/FileSystemUtils';

// 存储键名常量
const STORAGE_KEYS = {
  NOTES: 'math_notes',
  CATEGORIES: 'math_note_categories',
  SAVED_FORMULAS: 'saved_formulas',
  PREFERENCES: 'user_preferences',
  NOTE_HISTORY: 'note_history_',
  SYNC_STATUS: 'sync_status',
  LAST_SYNC: 'last_sync_time',
  RECOMMENDATION_AUTH: 'allow_recommendations'
};

// 同步状态
const SYNC_STATUS = {
  NOT_SYNCED: 'not_synced',
  SYNCING: 'syncing',
  SYNCED: 'synced',
  FAILED: 'failed'
};

// 文件系统路径
const FILE_PATHS = {
  NOTES_FOLDER: Platform.OS === 'ios' 
    ? `${FileSystem.documentDirectory}MathNotes/`
    : `${FileSystem.cacheDirectory}MathNotes/`
};

class StorageService {
  constructor() {
    this.initializeFileSystem();
  }

  // 初始化文件系统
  async initializeFileSystem() {
    try {
      await FileSystemUtils.ensureDirectoryExists(FILE_PATHS.NOTES_FOLDER);
    } catch (error) {
      console.error('初始化文件系统失败:', error);
    }
  }

  // 保存笔记
  async saveNote(note) {
    try {
      // 保存到AsyncStorage（元数据）
      const notes = await this.getNotes();
      const noteIndex = notes.findIndex(n => n.id === note.id);
      
      if (noteIndex >= 0) {
        // 更新现有笔记
        // 保存历史版本
        await this.saveNoteHistory(notes[noteIndex]);
        notes[noteIndex] = note;
      } else {
        // 添加新笔记
        notes.push(note);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
      
      // 保存笔记内容到文件系统（优化内存使用）
      if (note.content) {
        const filePath = `${FILE_PATHS.NOTES_FOLDER}note_${note.id}.txt`;
        await FileSystem.writeAsStringAsync(filePath, note.content);
        // 从内存中的对象移除大内容，只保留引用
        note.contentPath = filePath;
        note.content = undefined;
      }
      
      // 设置未同步状态
      await this.setSyncStatus(SYNC_STATUS.NOT_SYNCED);
      
      return note;
    } catch (error) {
      console.error('保存笔记失败:', error);
      throw error;
    }
  }

  // 获取所有笔记（不包含完整内容，仅元数据）
  async getNotes() {
    try {
      const notesJson = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
      if (!notesJson) {
        return [];
      }
      
      const notes = JSON.parse(notesJson);
      // 确保返回的笔记不包含大内容
      return notes.map(note => ({
        ...note,
        content: undefined // 移除内容，只保留元数据
      }));
    } catch (error) {
      console.error('获取笔记失败:', error);
      return [];
    }
  }

  // 获取单个笔记（包含完整内容）
  async getNoteById(noteId) {
    try {
      const notes = await this.getNotes();
      const note = notes.find(n => n.id === noteId);
      
      if (!note) {
        return null;
      }
      
      // 如果有contentPath，从文件系统加载内容
      if (note.contentPath) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(note.contentPath);
          if (fileInfo.exists) {
            const content = await FileSystem.readAsStringAsync(note.contentPath);
            note.content = content;
          }
        } catch (fileError) {
          console.error('读取笔记内容文件失败:', fileError);
          // 如果文件读取失败，尝试使用缓存的content
        }
      }
      
      return note;
    } catch (error) {
      console.error('获取笔记详情失败:', error);
      return null;
    }
  }

  // 删除笔记
  async deleteNote(noteId) {
    try {
      const notes = await this.getNotes();
      const updatedNotes = notes.filter(note => note.id !== noteId);
      
      await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(updatedNotes));
      
      // 删除笔记内容文件
      const filePath = `${FILE_PATHS.NOTES_FOLDER}note_${noteId}.txt`;
      try {
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(filePath);
        }
      } catch (fileError) {
        console.error('删除笔记内容文件失败:', fileError);
      }
      
      // 删除笔记历史
      try {
        await AsyncStorage.removeItem(`${STORAGE_KEYS.NOTE_HISTORY}${noteId}`);
      } catch (historyError) {
        console.error('删除笔记历史失败:', historyError);
      }
      
      // 设置未同步状态
      await this.setSyncStatus(SYNC_STATUS.NOT_SYNCED);
      
      return true;
    } catch (error) {
      console.error('删除笔记失败:', error);
      return false;
    }
  }

  // 保存笔记历史版本
  async saveNoteHistory(note) {
    try {
      const historyKey = `${STORAGE_KEYS.NOTE_HISTORY}${note.id}`;
      const historyJson = await AsyncStorage.getItem(historyKey);
      const history = historyJson ? JSON.parse(historyJson) : [];
      
      // 只保留最近30天的历史记录，最多50个版本
      const now = new Date().getTime();
      const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
      
      // 添加新版本到历史
      const historyNote = {
        ...note,
        timestamp: now,
        content: note.content || undefined, // 只保存内容引用，不保存实际内容
        versionId: `v${now}`
      };
      
      history.unshift(historyNote);
      
      // 过滤过期历史记录
      const filteredHistory = history
        .filter(h => h.timestamp > thirtyDaysAgo)
        .slice(0, 50);
      
      await AsyncStorage.setItem(historyKey, JSON.stringify(filteredHistory));
      return true;
    } catch (error) {
      console.error('保存笔记历史失败:', error);
      return false;
    }
  }

  // 获取笔记历史版本
  async getNoteHistory(noteId) {
    try {
      const historyKey = `${STORAGE_KEYS.NOTE_HISTORY}${noteId}`;
      const historyJson = await AsyncStorage.getItem(historyKey);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('获取笔记历史失败:', error);
      return [];
    }
  }

  // 恢复笔记到历史版本
  async restoreNoteFromHistory(noteId, versionId) {
    try {
      const history = await this.getNoteHistory(noteId);
      const version = history.find(v => v.versionId === versionId);
      
      if (!version) {
        throw new Error('找不到指定的历史版本');
      }
      
      // 从文件系统加载历史版本的内容
      if (version.contentPath) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(version.contentPath);
          if (fileInfo.exists) {
            version.content = await FileSystem.readAsStringAsync(version.contentPath);
          }
        } catch (fileError) {
          console.error('读取历史版本内容失败:', fileError);
        }
      }
      
      // 保存为当前版本
      const restoredNote = {
        ...version,
        id: noteId,
        lastModified: new Date().getTime(),
        versionId: undefined
      };
      
      await this.saveNote(restoredNote);
      return restoredNote;
    } catch (error) {
      console.error('恢复笔记失败:', error);
      throw error;
    }
  }

  // 保存分类
  async saveCategories(categories) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
      // 设置未同步状态
      await this.setSyncStatus(SYNC_STATUS.NOT_SYNCED);
      return true;
    } catch (error) {
      console.error('保存分类失败:', error);
      return false;
    }
  }

  // 获取分类
  async getCategories() {
    try {
      const categoriesJson = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return categoriesJson ? JSON.parse(categoriesJson) : [
        { id: '1', name: '高数', parentId: null },
        { id: '2', name: '线代', parentId: null },
        { id: '3', name: '概率', parentId: null },
        { id: '4', name: '导数', parentId: '1' },
        { id: '5', name: '积分', parentId: '1' },
        { id: '6', name: '矩阵', parentId: '2' },
        { id: '7', name: '行列式', parentId: '2' },
        { id: '8', name: '隐函数求导', parentId: '4' }
      ];
    } catch (error) {
      console.error('获取分类失败:', error);
      return [];
    }
  }

  // 保存用户偏好设置
  async savePreferences(preferences) {
    try {
      const currentPreferences = await this.getPreferences();
      const updatedPreferences = { ...currentPreferences, ...preferences };
      await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updatedPreferences));
      return true;
    } catch (error) {
      console.error('保存偏好设置失败:', error);
      return false;
    }
  }

  // 获取用户偏好设置
  async getPreferences() {
    try {
      const preferencesJson = await AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES);
      return preferencesJson ? JSON.parse(preferencesJson) : {
        darkMode: false,
        eyeCareMode: true,
        fontSize: 16,
        defaultCategory: '1',
        autoSync: true,
        syncInterval: 300000, // 5分钟
        showRecommendations: false
      };
    } catch (error) {
      console.error('获取偏好设置失败:', error);
      return {};
    }
  }

  // 设置同步状态
  async setSyncStatus(status) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_STATUS, status);
      return true;
    } catch (error) {
      console.error('设置同步状态失败:', error);
      return false;
    }
  }

  // 获取同步状态
  async getSyncStatus() {
    try {
      const status = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_STATUS);
      return status || SYNC_STATUS.NOT_SYNCED;
    } catch (error) {
      console.error('获取同步状态失败:', error);
      return SYNC_STATUS.NOT_SYNCED;
    }
  }

  // 设置最后同步时间
  async setLastSyncTime() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
      return true;
    } catch (error) {
      console.error('设置最后同步时间失败:', error);
      return false;
    }
  }

  // 获取最后同步时间
  async getLastSyncTime() {
    try {
      const timeStr = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return timeStr ? parseInt(timeStr, 10) : null;
    } catch (error) {
      console.error('获取最后同步时间失败:', error);
      return null;
    }
  }

  // 导出笔记为PDF（模拟实现）
  async exportNoteAsPDF(noteId) {
    try {
      const note = await this.getNoteById(noteId);
      if (!note) {
        throw new Error('找不到指定的笔记');
      }
      
      // 实际应用中应该使用PDF生成库
      const exportPath = `${FILE_PATHS.NOTES_FOLDER}exports/${noteId}_export_${Date.now()}.pdf`;
      
      // 模拟文件创建
      await FileSystem.makeDirectoryAsync(`${FILE_PATHS.NOTES_FOLDER}exports/`, { intermediates: true });
      await FileSystem.writeAsStringAsync(exportPath, `PDF Export of ${note.title}\n\n${note.content || ''}`);
      
      return exportPath;
    } catch (error) {
      console.error('导出笔记为PDF失败:', error);
      throw error;
    }
  }

  // 导出笔记为LaTeX（模拟实现）
  async exportNoteAsLaTeX(noteId) {
    try {
      const note = await this.getNoteById(noteId);
      if (!note) {
        throw new Error('找不到指定的笔记');
      }
      
      // 实际应用中应该转换内容为LaTeX格式
      const exportPath = `${FILE_PATHS.NOTES_FOLDER}exports/${noteId}_export_${Date.now()}.tex`;
      
      // 模拟文件创建
      await FileSystem.makeDirectoryAsync(`${FILE_PATHS.NOTES_FOLDER}exports/`, { intermediates: true });
      await FileSystem.writeAsStringAsync(exportPath, `% LaTeX Export of ${note.title}\n\\documentclass{article}\n\\begin{document}\n\\section{${note.title}}\n${note.content || ''}\n\\end{document}`);
      
      return exportPath;
    } catch (error) {
      console.error('导出笔记为LaTeX失败:', error);
      throw error;
    }
  }

  // 导出笔记为图片（模拟实现）
  async exportNoteAsImage(noteId) {
    try {
      const note = await this.getNoteById(noteId);
      if (!note) {
        throw new Error('找不到指定的笔记');
      }
      
      // 实际应用中应该使用渲染库将内容转换为图片
      const exportPath = `${FILE_PATHS.NOTES_FOLDER}exports/${noteId}_export_${Date.now()}.png`;
      
      // 模拟文件创建
      await FileSystem.makeDirectoryAsync(`${FILE_PATHS.NOTES_FOLDER}exports/`, { intermediates: true });
      // 注意：这里实际上创建的是文本文件，实际应用中应该创建图片文件
      await FileSystem.writeAsStringAsync(exportPath, `PNG Image Export of ${note.title}`);
      
      return exportPath;
    } catch (error) {
      console.error('导出笔记为图片失败:', error);
      throw error;
    }
  }

  // 云同步功能（模拟实现）
  async syncWithCloud() {
    try {
      // 检查网络连接（实际应用中应该使用网络状态API）
      const isOnline = true; // 模拟在线状态
      
      if (!isOnline) {
        throw new Error('网络连接不可用');
      }
      
      // 设置同步状态为同步中
      await this.setSyncStatus(SYNC_STATUS.SYNCING);
      
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 获取需要同步的数据
      const notes = await this.getNotes();
      const categories = await this.getCategories();
      
      // 模拟云同步操作
      console.log('同步笔记到云端:', notes.length, '条笔记');
      console.log('同步分类到云端:', categories.length, '个分类');
      
      // 设置同步状态为已同步
      await this.setSyncStatus(SYNC_STATUS.SYNCED);
      await this.setLastSyncTime();
      
      return true;
    } catch (error) {
      console.error('云同步失败:', error);
      // 设置同步状态为失败
      await this.setSyncStatus(SYNC_STATUS.FAILED);
      return false;
    }
  }

  // 清理缓存
  async clearCache() {
    try {
      // 删除临时文件
      const tempFolder = `${FILE_PATHS.NOTES_FOLDER}temp/`;
      const fileInfo = await FileSystem.getInfoAsync(tempFolder);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(tempFolder, { idempotent: true });
      }
      
      // 清理过期的历史记录
      const notes = await this.getNotes();
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      
      for (const note of notes) {
        const history = await this.getNoteHistory(note.id);
        const filteredHistory = history.filter(h => h.timestamp > thirtyDaysAgo).slice(0, 50);
        if (filteredHistory.length !== history.length) {
          await AsyncStorage.setItem(`${STORAGE_KEYS.NOTE_HISTORY}${note.id}`, JSON.stringify(filteredHistory));
        }
      }
      
      return true;
    } catch (error) {
      console.error('清理缓存失败:', error);
      return false;
    }
  }
}

// 创建单例实例
const storageService = new StorageService();

export default storageService;
export { STORAGE_KEYS, SYNC_STATUS, FILE_PATHS };