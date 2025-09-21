import StorageService from './StorageService';
import FileSystemUtils from '../utils/FileSystemUtils';

// 块类型常量
const BLOCK_TYPES = {
  TEXT: 'text',
  QUOTE: 'quote',
  OUTLINE: 'outline',
  FORMULA: 'formula',
  IMAGE: 'image',
  CODE: 'code',
  LINK: 'link'
};

class BlockService {
  constructor() {
    this.storageService = StorageService;
  }

  // 创建文本块
  async createTextBlock(noteId, content, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.TEXT,
        content,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式，确保内容与块结构同步
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建文本块失败:', error);
      throw error;
    }
  }

  // 创建块级引用
  async createBlockQuote(noteId, content, sourceBlockId = null, sourceNoteId = null, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      // 构建引用信息
      const referenceInfo = sourceBlockId ? `引用块ID: ${sourceBlockId}` : '';
      const noteReference = sourceNoteId ? `来源笔记ID: ${sourceNoteId}` : '';
      const referenceText = referenceInfo || noteReference ? `\n引用信息: ${referenceInfo} ${noteReference}` : '';

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.QUOTE,
        content: `${content}${referenceText}`,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: sourceBlockId || sourceNoteId ? [{ blockId: sourceBlockId, noteId: sourceNoteId }] : []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建块级引用失败:', error);
      throw error;
    }
  }

  // 创建大纲项
  async createOutlineItem(noteId, title, level = 1, content = '', parentId = null, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.OUTLINE,
        title,
        content,
        level,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId,
        references: []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建大纲项失败:', error);
      throw error;
    }
  }

  // 创建公式块
  async createFormulaBlock(noteId, formula, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.FORMULA,
        content: formula,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建公式块失败:', error);
      throw error;
    }
  }

  // 创建图片块
  async createImageBlock(noteId, imageUri, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.IMAGE,
        content: imageUri,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建图片块失败:', error);
      throw error;
    }
  }

  // 创建代码块
  async createCodeBlock(noteId, code, language = 'javascript', position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.CODE,
        content: code,
        language,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: []
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建代码块失败:', error);
      throw error;
    }
  }

  // 创建链接块（双链功能）
  async createLinkBlock(noteId, targetNoteId, displayText = null, position = null) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        throw new Error('笔记不存在');
      }

      // 确保目标笔记存在
      const targetNote = await this.storageService.getNoteById(targetNoteId);
      if (!targetNote) {
        throw new Error('目标笔记不存在');
      }

      // 确保blocks数组存在
      note.blocks = note.blocks || [];

      const newBlock = {
        id: this.generateBlockId(),
        type: BLOCK_TYPES.LINK,
        content: displayText || targetNote.title,
        targetNoteId,
        createdTime: new Date().getTime(),
        updatedTime: new Date().getTime(),
        parentId: null,
        references: [{ noteId: targetNoteId }]
      };

      // 插入到指定位置或添加到末尾
      if (position !== null && position >= 0 && position <= note.blocks.length) {
        note.blocks.splice(position, 0, newBlock);
      } else {
        note.blocks.push(newBlock);
      }

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return newBlock;
    } catch (error) {
      console.error('创建链接块失败:', error);
      throw error;
    }
  }

  // 更新块内容
  async updateBlock(noteId, blockId, updatedData) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note || !note.blocks) {
        throw new Error('笔记不存在或无块内容');
      }

      const blockIndex = note.blocks.findIndex(block => block.id === blockId);
      if (blockIndex === -1) {
        throw new Error('块不存在');
      }

      // 更新块数据
      note.blocks[blockIndex] = {
        ...note.blocks[blockIndex],
        ...updatedData,
        updatedTime: new Date().getTime()
      };

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return note.blocks[blockIndex];
    } catch (error) {
      console.error('更新块失败:', error);
      throw error;
    }
  }

  // 删除块
  async deleteBlock(noteId, blockId) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note || !note.blocks) {
        throw new Error('笔记不存在或无块内容');
      }

      const blockIndex = note.blocks.findIndex(block => block.id === blockId);
      if (blockIndex === -1) {
        throw new Error('块不存在');
      }

      // 删除块
      note.blocks.splice(blockIndex, 1);

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return true;
    } catch (error) {
      console.error('删除块失败:', error);
      throw error;
    }
  }

  // 移动块位置
  async moveBlock(noteId, blockId, newPosition) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note || !note.blocks) {
        throw new Error('笔记不存在或无块内容');
      }

      const blockIndex = note.blocks.findIndex(block => block.id === blockId);
      if (blockIndex === -1) {
        throw new Error('块不存在');
      }

      // 确保新位置有效
      if (newPosition < 0 || newPosition >= note.blocks.length) {
        throw new Error('无效的位置');
      }

      // 移动块
      const [block] = note.blocks.splice(blockIndex, 1);
      note.blocks.splice(newPosition, 0, block);

      // 更新笔记内容格式
      note.content = this.generateNoteContentFromBlocks(note.blocks);

      await this.storageService.saveNote(note);
      return block;
    } catch (error) {
      console.error('移动块失败:', error);
      throw error;
    }
  }

  // 从笔记内容解析块结构
  parseBlocksFromNoteContent(noteId) {
    return new Promise(async (resolve, reject) => {
      try {
        const note = await this.storageService.getNoteById(noteId);
        if (!note || !note.content) {
          resolve([]);
          return;
        }

        const lines = note.content.split('\n');
        const blocks = [];
        let currentBlock = null;

        lines.forEach(line => {
          line = line.trim();
          
          if (line.startsWith('>')) {
            // 引用块
            if (currentBlock && currentBlock.type !== BLOCK_TYPES.QUOTE) {
              blocks.push(currentBlock);
              currentBlock = null;
            }
            
            if (!currentBlock) {
              currentBlock = {
                id: this.generateBlockId(),
                type: BLOCK_TYPES.QUOTE,
                content: line.substring(1).trim(),
                createdTime: new Date().getTime(),
                updatedTime: new Date().getTime(),
                parentId: null,
                references: []
              };
            } else {
              currentBlock.content += '\n' + line.substring(1).trim();
            }
          } else if (line.startsWith('#')) {
            // 大纲块
            if (currentBlock) {
              blocks.push(currentBlock);
              currentBlock = null;
            }
            
            const level = line.match(/^#+/)?.[0].length || 1;
            const title = line.substring(level).trim();
            
            currentBlock = {
              id: this.generateBlockId(),
              type: BLOCK_TYPES.OUTLINE,
              title,
              content: '',
              level,
              createdTime: new Date().getTime(),
              updatedTime: new Date().getTime(),
              parentId: null,
              references: []
            };
          } else if (line.startsWith('```')) {
            // 代码块
            if (currentBlock && currentBlock.type === BLOCK_TYPES.CODE && line === '```') {
              // 代码块结束
              blocks.push(currentBlock);
              currentBlock = null;
            } else if (!currentBlock) {
              // 代码块开始
              const languageMatch = line.match(/^```(\w+)/);
              const language = languageMatch ? languageMatch[1] : 'plaintext';
              
              currentBlock = {
                id: this.generateBlockId(),
                type: BLOCK_TYPES.CODE,
                content: '',
                language,
                createdTime: new Date().getTime(),
                updatedTime: new Date().getTime(),
                parentId: null,
                references: []
              };
            }
          } else if (line.startsWith('$$') && line.endsWith('$$')) {
            // 公式块
            if (currentBlock) {
              blocks.push(currentBlock);
              currentBlock = null;
            }
            
            blocks.push({
              id: this.generateBlockId(),
              type: BLOCK_TYPES.FORMULA,
              content: line.substring(2, line.length - 2).trim(),
              createdTime: new Date().getTime(),
              updatedTime: new Date().getTime(),
              parentId: null,
              references: []
            });
          } else if (line.startsWith('![') && line.includes('](') && line.endsWith(')')) {
            // 图片块
            if (currentBlock) {
              blocks.push(currentBlock);
              currentBlock = null;
            }
            
            const srcMatch = line.match(/\((.*?)\)/);
            const src = srcMatch ? srcMatch[1] : '';
            
            blocks.push({
              id: this.generateBlockId(),
              type: BLOCK_TYPES.IMAGE,
              content: src,
              createdTime: new Date().getTime(),
              updatedTime: new Date().getTime(),
              parentId: null,
              references: []
            });
          } else if (line.includes('[[') && line.includes(']]')) {
            // 链接块（双链）
            if (currentBlock) {
              blocks.push(currentBlock);
              currentBlock = null;
            }
            
            const linkMatches = line.match(/\[\[([^\]]+)\]\]/g);
            if (linkMatches) {
              linkMatches.forEach(linkMatch => {
                const linkContent = linkMatch.substring(2, linkMatch.length - 2);
                let targetNoteId, displayText;
                
                if (linkContent.includes('|')) {
                  [targetNoteId, displayText] = linkContent.split('|');
                } else {
                  targetNoteId = linkContent;
                  displayText = linkContent;
                }
                
                blocks.push({
                  id: this.generateBlockId(),
                  type: BLOCK_TYPES.LINK,
                  content: displayText.trim(),
                  targetNoteId: targetNoteId.trim(),
                  createdTime: new Date().getTime(),
                  updatedTime: new Date().getTime(),
                  parentId: null,
                  references: [{ noteId: targetNoteId.trim() }]
                });
              });
            }
          } else if (line) {
            // 文本块
            if (currentBlock && currentBlock.type === BLOCK_TYPES.TEXT) {
              currentBlock.content += '\n' + line;
            } else {
              if (currentBlock) {
                blocks.push(currentBlock);
              }
              
              currentBlock = {
                id: this.generateBlockId(),
                type: BLOCK_TYPES.TEXT,
                content: line,
                createdTime: new Date().getTime(),
                updatedTime: new Date().getTime(),
                parentId: null,
                references: []
              };
            }
          } else if (currentBlock && currentBlock.type === BLOCK_TYPES.TEXT) {
            // 空行作为文本块的分隔符
            blocks.push(currentBlock);
            currentBlock = null;
          }
        });

        // 添加最后一个块
        if (currentBlock) {
          blocks.push(currentBlock);
        }

        resolve(blocks);
      } catch (error) {
        console.error('解析笔记块结构失败:', error);
        reject(error);
      }
    });
  }

  // 生成笔记内容从块结构
  generateNoteContentFromBlocks(blocks) {
    if (!blocks || blocks.length === 0) {
      return '';
    }

    let content = '';
    
    blocks.forEach((block, index) => {
      // 在块之间添加空行（除了第一个块）
      if (index > 0) {
        content += '\n\n';
      }
      
      switch (block.type) {
        case BLOCK_TYPES.TEXT:
          content += block.content || '';
          break;
          
        case BLOCK_TYPES.QUOTE:
          const quoteLines = (block.content || '').split('\n');
          content += quoteLines.map(line => `> ${line}`).join('\n');
          break;
          
        case BLOCK_TYPES.OUTLINE:
          const indent = '  '.repeat(block.level - 1);
          content += `${indent}${'#'}${'#'.repeat(block.level - 1)} ${block.title}`;
          if (block.content) {
            const contentLines = block.content.split('\n');
            content += '\n' + contentLines.map(line => `${indent}${line}`).join('\n');
          }
          break;
          
        case BLOCK_TYPES.FORMULA:
          content += `$$${block.content || ''}$$`;
          break;
          
        case BLOCK_TYPES.IMAGE:
          content += `![图片](${block.content || ''})`;
          break;
          
        case BLOCK_TYPES.CODE:
          content += `\`\`\`${block.language || 'plaintext'}\n${block.content || ''}\n\`\`\``;
          break;
          
        case BLOCK_TYPES.LINK:
          if (block.content !== block.targetNoteId) {
            content += `[[${block.targetNoteId}|${block.content}]]`;
          } else {
            content += `[[${block.targetNoteId}]]`;
          }
          break;
          
        default:
          content += block.content || '';
      }
    });
    
    return content;
  }

  // 获取笔记的所有块
  async getNoteBlocks(noteId) {
    try {
      const note = await this.storageService.getNoteById(noteId);
      if (!note) {
        return [];
      }

      // 如果笔记已经有块结构，直接返回
      if (note.blocks && note.blocks.length > 0) {
        return note.blocks;
      }

      // 否则从内容解析块结构
      const blocks = await this.parseBlocksFromNoteContent(noteId);
      
      // 更新笔记的块结构
      note.blocks = blocks;
      await this.storageService.saveNote(note);
      
      return blocks;
    } catch (error) {
      console.error('获取笔记块失败:', error);
      return [];
    }
  }

  // 获取笔记中引用的其他笔记
  async getLinkedNotes(noteId) {
    try {
      const blocks = await this.getNoteBlocks(noteId);
      const linkedNoteIds = new Set();
      
      blocks.forEach(block => {
        if (block.references) {
          block.references.forEach(ref => {
            if (ref.noteId) {
              linkedNoteIds.add(ref.noteId);
            }
          });
        }
      });
      
      // 获取所有链接的笔记信息
      const linkedNotes = [];
      for (const noteId of linkedNoteIds) {
        const note = await this.storageService.getNoteById(noteId);
        if (note) {
          linkedNotes.push({
            id: note.id,
            title: note.title,
            lastModified: note.lastModified
          });
        }
      }
      
      return linkedNotes;
    } catch (error) {
      console.error('获取链接的笔记失败:', error);
      return [];
    }
  }

  // 获取引用了指定笔记的笔记列表
  async getReferencingNotes(targetNoteId) {
    try {
      const allNotes = await this.storageService.getNotes();
      const referencingNotes = [];
      
      for (const noteMeta of allNotes) {
        const note = await this.storageService.getNoteById(noteMeta.id);
        if (note && note.id !== targetNoteId) {
          // 检查内容中是否有双链引用
          if (note.content && note.content.includes(`[[${targetNoteId}`)) {
            referencingNotes.push({
              id: note.id,
              title: note.title,
              lastModified: note.lastModified
            });
            continue;
          }
          
          // 检查块结构中的引用
          if (note.blocks) {
            for (const block of note.blocks) {
              if (block.references) {
                for (const ref of block.references) {
                  if (ref.noteId === targetNoteId) {
                    referencingNotes.push({
                      id: note.id,
                      title: note.title,
                      lastModified: note.lastModified
                    });
                    break;
                  }
                }
                if (referencingNotes.some(n => n.id === note.id)) {
                  break;
                }
              }
            }
          }
        }
      }
      
      return referencingNotes;
    } catch (error) {
      console.error('获取引用笔记失败:', error);
      return [];
    }
  }

  // 生成块ID
  generateBlockId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// 创建单例实例
const blockService = new BlockService();

export default blockService;
export { BLOCK_TYPES };