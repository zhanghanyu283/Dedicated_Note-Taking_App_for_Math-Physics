import StorageService from './StorageService';

// 笔记服务类
class NoteService {
  constructor() {
    this.storageService = StorageService;
  }

  // 获取所有笔记（不包含完整内容）
  async getAllNotes() {
    try {
      return await this.storageService.getNotes();
    } catch (error) {
      console.error('获取笔记列表失败:', error);
      return [];
    }
  }

  // 获取单个笔记（包含完整内容）
  async getNoteById(noteId) {
    try {
      return await this.storageService.getNoteById(noteId);
    } catch (error) {
      console.error('获取笔记失败:', error);
      return null;
    }
  }

  // 创建新笔记
  async createNote(noteData) {
    try {
      const newNote = {
        id: this.generateUniqueId(),
        title: noteData.title || '无标题笔记',
        content: noteData.content || '',
        category: noteData.category || '',
        tags: noteData.tags || [],
        createdTime: new Date().getTime(),
        lastModified: new Date().getTime(),
        isFavorite: noteData.isFavorite || false,
        resources: noteData.resources || [], // 存储图像、公式等资源
        versionHistory: []
      };

      // 使用storageService保存笔记
      return await this.storageService.saveNote(newNote);
    } catch (error) {
      console.error('创建笔记失败:', error);
      throw error;
    }
  }

  // 更新笔记
  async updateNote(noteId, updatedData) {
    try {
      // 获取当前笔记
      const currentNote = await this.getNoteById(noteId);
      
      if (!currentNote) {
        throw new Error('笔记不存在');
      }

      // 合并更新数据
      const updatedNote = {
        ...currentNote,
        ...updatedData,
        lastModified: new Date().getTime()
      };

      // 使用storageService保存更新后的笔记
      return await this.storageService.saveNote(updatedNote);
    } catch (error) {
      console.error('更新笔记失败:', error);
      throw error;
    }
  }

  // 删除笔记
  async deleteNote(noteId) {
    try {
      return await this.storageService.deleteNote(noteId);
    } catch (error) {
      console.error('删除笔记失败:', error);
      throw error;
    }
  }

  // 搜索笔记
  async searchNotes(query) {
    try {
      const notes = await this.getAllNotes();
      const searchLower = query.toLowerCase();
      
      // 获取匹配的笔记ID
      const matchingNoteIds = notes.filter(note => 
        note.title.toLowerCase().includes(searchLower) ||
        (note.tags && note.tags.some(tag => tag.toLowerCase().includes(searchLower)))
      ).map(note => note.id);

      // 对于标题或标签匹配的笔记，获取完整内容以检查内容匹配
      const detailedNotes = await Promise.all(
        matchingNoteIds.map(id => this.getNoteById(id))
      );

      // 再次过滤内容匹配的笔记
      return detailedNotes.filter(note => 
        note && (note.content.toLowerCase().includes(searchLower) ||
                note.title.toLowerCase().includes(searchLower) ||
                (note.tags && note.tags.some(tag => tag.toLowerCase().includes(searchLower))))
      );
    } catch (error) {
      console.error('搜索笔记失败:', error);
      return [];
    }
  }

  // 获取分类笔记
  async getNotesByCategory(categoryId) {
    try {
      const notes = await this.getAllNotes();
      const categoryNoteIds = notes.filter(note => note.category === categoryId).map(note => note.id);
      
      // 获取完整笔记内容
      return await Promise.all(
        categoryNoteIds.map(id => this.getNoteById(id))
      );
    } catch (error) {
      console.error('获取分类笔记失败:', error);
      return [];
    }
  }

  // 获取标签笔记
  async getNotesByTag(tag) {
    try {
      const notes = await this.getAllNotes();
      const tagNoteIds = notes.filter(note => note.tags && note.tags.includes(tag)).map(note => note.id);
      
      // 获取完整笔记内容
      return await Promise.all(
        tagNoteIds.map(id => this.getNoteById(id))
      );
    } catch (error) {
      console.error('获取标签笔记失败:', error);
      return [];
    }
  }

  // 获取收藏的笔记
  async getFavoriteNotes() {
    try {
      const notes = await this.getAllNotes();
      const favoriteNoteIds = notes.filter(note => note.isFavorite).map(note => note.id);
      
      // 获取完整笔记内容
      return await Promise.all(
        favoriteNoteIds.map(id => this.getNoteById(id))
      );
    } catch (error) {
      console.error('获取收藏笔记失败:', error);
      return [];
    }
  }

  // 切换笔记收藏状态
  async toggleFavorite(noteId) {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      note.isFavorite = !note.isFavorite;
      note.lastModified = new Date().getTime();
      
      return await this.storageService.saveNote(note);
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      throw error;
    }
  }

  // 获取所有分类
  async getAllCategories() {
    try {
      return await this.storageService.getCategories();
    } catch (error) {
      console.error('获取分类列表失败:', error);
      return [];
    }
  }

  // 添加分类
  async addCategory(category) {
    try {
      const categories = await this.getAllCategories();
      
      // 检查分类是否已存在
      if (categories.some(c => c.name === category.name)) {
        return false;
      }
      
      categories.push({
        ...category,
        id: this.generateUniqueId()
      });
      
      return await this.storageService.saveCategories(categories);
    } catch (error) {
      console.error('添加分类失败:', error);
      throw error;
    }
  }

  // 删除分类
  async deleteCategory(categoryId) {
    try {
      // 首先检查是否有笔记使用该分类
      const notes = await this.getAllNotes();
      const hasNotesWithCategory = notes.some(note => note.category === categoryId);
      
      if (hasNotesWithCategory) {
        throw new Error('该分类下有笔记，无法删除');
      }
      
      const categories = await this.getAllCategories();
      const filteredCategories = categories.filter(cat => cat.id !== categoryId);
      
      return await this.storageService.saveCategories(filteredCategories);
    } catch (error) {
      console.error('删除分类失败:', error);
      throw error;
    }
  }

  // 获取笔记的版本历史
  async getNoteHistory(noteId) {
    try {
      return await this.storageService.getNoteHistory(noteId);
    } catch (error) {
      console.error('获取笔记历史失败:', error);
      return [];
    }
  }

  // 恢复笔记到历史版本
  async restoreNoteFromHistory(noteId, versionId) {
    try {
      return await this.storageService.restoreNoteFromHistory(noteId, versionId);
    } catch (error) {
      console.error('恢复笔记版本失败:', error);
      throw error;
    }
  }

  // 添加公式到笔记 - 支持块级引用
  async addFormulaToNote(noteId, formula) {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      // 在笔记内容末尾添加公式，使用双美元符号表示块级公式
      const updatedContent = note.content + `\n\n$$${formula}$$`;
      
      return await this.updateNote(noteId, {
        content: updatedContent
      });
    } catch (error) {
      console.error('添加公式到笔记失败:', error);
      throw error;
    }
  }

  // 添加图像到笔记
  async addImageToNote(noteId, imageUri) {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      // 更新笔记的资源列表
      const resources = note.resources || [];
      const newResource = {
        id: this.generateUniqueId(),
        type: 'image',
        uri: imageUri,
        addedTime: new Date().getTime()
      };
      
      resources.push(newResource);
      
      // 在笔记内容中添加图像引用标记
      const updatedContent = note.content + `\n\n![图片](${newResource.id})`;
      
      return await this.updateNote(noteId, {
        content: updatedContent,
        resources: resources
      });
    } catch (error) {
      console.error('添加图像到笔记失败:', error);
      throw error;
    }
  }

  // 添加函数图像到笔记
  async addFunctionGraphToNote(noteId, functionExpression) {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      // 在笔记内容中添加函数图像引用
      const graphId = this.generateUniqueId();
      const updatedContent = note.content + `\n\n[函数图像: ${functionExpression}](${graphId})`;
      
      // 更新笔记的资源列表
      const resources = note.resources || [];
      resources.push({
        id: graphId,
        type: 'function_graph',
        expression: functionExpression,
        addedTime: new Date().getTime()
      });
      
      return await this.updateNote(noteId, {
        content: updatedContent,
        resources: resources
      });
    } catch (error) {
      console.error('添加函数图像到笔记失败:', error);
      throw error;
    }
  }

  // 生成唯一ID
  generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // 导入笔记
  async importNotes(notesData) {
    try {
      const importedNotes = JSON.parse(notesData);
      
      // 检查导入的笔记数据格式
      if (!Array.isArray(importedNotes)) {
        throw new Error('导入数据格式不正确');
      }
      
      // 为每个导入的笔记生成新ID和时间戳，避免冲突
      const importPromises = importedNotes.map(async note => {
        const newNote = {
          ...note,
          id: this.generateUniqueId(),
          createdTime: new Date().getTime(),
          lastModified: new Date().getTime(),
          versionHistory: []
        };
        
        return await this.storageService.saveNote(newNote);
      });
      
      const importedResults = await Promise.all(importPromises);
      return importedResults.length;
    } catch (error) {
      console.error('导入笔记失败:', error);
      throw error;
    }
  }

  // 导出笔记
  async exportNotes(noteIds = null) {
    try {
      let notesToExport = [];
      
      if (noteIds && Array.isArray(noteIds)) {
        // 导出指定的笔记
        const notePromises = noteIds.map(id => this.getNoteById(id));
        notesToExport = (await Promise.all(notePromises)).filter(Boolean);
      } else {
        // 导出所有笔记
        const allNoteIds = (await this.getAllNotes()).map(note => note.id);
        const notePromises = allNoteIds.map(id => this.getNoteById(id));
        notesToExport = (await Promise.all(notePromises)).filter(Boolean);
      }
      
      // 导出为JSON字符串
      return JSON.stringify(notesToExport, null, 2);
    } catch (error) {
      console.error('导出笔记失败:', error);
      throw error;
    }
  }

  // 获取笔记统计信息
  async getNoteStatistics() {
    try {
      const notes = await this.getAllNotes();
      const categories = await this.getAllCategories();
      
      const stats = {
        totalNotes: notes.length,
        totalCategories: categories.length,
        notesByCategory: {},
        notesByMonth: {},
        favoriteCount: notes.filter(note => note.isFavorite).length
      };
      
      // 按分类统计笔记数量
      categories.forEach(category => {
        stats.notesByCategory[category.name] = notes.filter(note => note.category === category.id).length;
      });
      
      // 按月份统计笔记创建数量
      notes.forEach(note => {
        const date = new Date(note.createdTime);
        const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        stats.notesByMonth[monthKey] = (stats.notesByMonth[monthKey] || 0) + 1;
      });
      
      return stats;
    } catch (error) {
      console.error('获取笔记统计信息失败:', error);
      return {
        totalNotes: 0,
        totalCategories: 0,
        notesByCategory: {},
        notesByMonth: {},
        favoriteCount: 0
      };
    }
  }

  // 块级引用功能 - 创建引用块
  async createBlockQuote(noteId, content, sourceNoteId = null) {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      // 创建引用块内容，支持来源笔记的双链引用
      let quoteContent = `> ${content}`;
      if (sourceNoteId) {
        quoteContent += `\n> 来自: [[${sourceNoteId}]]`;
      }
      
      const updatedContent = note.content + `\n\n${quoteContent}`;
      
      return await this.updateNote(noteId, {
        content: updatedContent
      });
    } catch (error) {
      console.error('创建块级引用失败:', error);
      throw error;
    }
  }

  // 大纲笔记功能 - 添加大纲项
  async addOutlineItem(noteId, title, level = 1, content = '') {
    try {
      const note = await this.getNoteById(noteId);
      
      if (!note) {
        throw new Error('笔记不存在');
      }
      
      // 根据级别生成不同的大纲标记
      const indent = '  '.repeat(level - 1);
      const outlineItem = `${indent}${'#'}${'#'.repeat(level - 1)} ${title}\n${indent}${content}`;
      
      const updatedContent = note.content + `\n\n${outlineItem}`;
      
      return await this.updateNote(noteId, {
        content: updatedContent
      });
    } catch (error) {
      console.error('添加大纲项失败:', error);
      throw error;
    }
  }

  // 双链功能 - 创建笔记之间的链接
  async createLinkBetweenNotes(sourceNoteId, targetNoteId, displayText = null) {
    try {
      const sourceNote = await this.getNoteById(sourceNoteId);
      const targetNote = await this.getNoteById(targetNoteId);
      
      if (!sourceNote || !targetNote) {
        throw new Error('源笔记或目标笔记不存在');
      }
      
      // 创建双链引用格式 [[noteId|displayText]]
      const linkText = displayText ? `[[${targetNoteId}|${displayText}]]` : `[[${targetNoteId}]]`;
      const updatedContent = sourceNote.content + `\n\n${linkText}`;
      
      return await this.updateNote(sourceNoteId, {
        content: updatedContent
      });
    } catch (error) {
      console.error('创建笔记链接失败:', error);
      throw error;
    }
  }

  // 解析笔记中的双链引用
  parseLinksInContent(content) {
    const linkRegex = /\[\[([^\[\]|]+)(?:\|([^\]]+))?\]/g;
    const links = [];
    let match;
    
    while ((match = linkRegex.exec(content)) !== null) {
      links.push({
        noteId: match[1],
        displayText: match[2] || match[1]
      });
    }
    
    return links;
  }

  // 同步所有笔记到云端
  async syncAllNotes() {
    try {
      return await this.storageService.syncWithCloud();
    } catch (error) {
      console.error('同步笔记到云端失败:', error);
      throw error;
    }
  }

  // 获取同步状态
  async getSyncStatus() {
    try {
      return await this.storageService.getSyncStatus();
    } catch (error) {
      console.error('获取同步状态失败:', error);
      return 'not_synced';
    }
  }

  // 导出笔记为PDF
  async exportNoteAsPDF(noteId) {
    try {
      return await this.storageService.exportNoteAsPDF(noteId);
    } catch (error) {
      console.error('导出笔记为PDF失败:', error);
      throw error;
    }
  }

  // 导出笔记为LaTeX
  async exportNoteAsLaTeX(noteId) {
    try {
      return await this.storageService.exportNoteAsLaTeX(noteId);
    } catch (error) {
      console.error('导出笔记为LaTeX失败:', error);
      throw error;
    }
  }
}

// 创建单例实例
const noteService = new NoteService();

export default noteService;