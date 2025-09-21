import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * 文件系统工具类，提供文件操作的通用功能
 */
class FileSystemUtils {
  /**
   * 确保目录存在，如果不存在则创建
   * @param {string} directoryPath - 目录路径
   * @returns {Promise<boolean>} - 是否成功创建或确认目录存在
   */
  static async ensureDirectoryExists(directoryPath) {
    try {
      const dirInfo = await FileSystem.getInfoAsync(directoryPath);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(directoryPath, { intermediates: true });
      }
      return true;
    } catch (error) {
      console.error(`确保目录存在失败 (${directoryPath}):`, error);
      return false;
    }
  }

  /**
   * 读取JSON文件
   * @param {string} filePath - 文件路径
   * @param {any} defaultValue - 文件不存在时的默认值
   * @returns {Promise<any>} - 解析后的JSON数据或默认值
   */
  static async readJsonFile(filePath, defaultValue = null) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        return defaultValue;
      }
      
      const fileContent = await FileSystem.readAsStringAsync(filePath);
      return JSON.parse(fileContent);
    } catch (error) {
      console.error(`读取JSON文件失败 (${filePath}):`, error);
      return defaultValue;
    }
  }

  /**
   * 写入JSON文件
   * @param {string} filePath - 文件路径
   * @param {any} data - 要写入的数据
   * @param {boolean} createDirectories - 是否自动创建父目录
   * @returns {Promise<boolean>} - 是否写入成功
   */
  static async writeJsonFile(filePath, data, createDirectories = true) {
    try {
      if (createDirectories) {
        // 获取父目录路径
        const parentDir = filePath.substring(0, filePath.lastIndexOf('/'));
        await this.ensureDirectoryExists(parentDir);
      }
      
      const jsonData = JSON.stringify(data, null, 2);
      await FileSystem.writeAsStringAsync(filePath, jsonData);
      return true;
    } catch (error) {
      console.error(`写入JSON文件失败 (${filePath}):`, error);
      return false;
    }
  }

  /**
   * 读取文本文件
   * @param {string} filePath - 文件路径
   * @param {string} defaultValue - 文件不存在时的默认值
   * @returns {Promise<string>} - 文件内容或默认值
   */
  static async readTextFile(filePath, defaultValue = '') {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        return defaultValue;
      }
      
      return await FileSystem.readAsStringAsync(filePath);
    } catch (error) {
      console.error(`读取文本文件失败 (${filePath}):`, error);
      return defaultValue;
    }
  }

  /**
   * 写入文本文件
   * @param {string} filePath - 文件路径
   * @param {string} content - 要写入的内容
   * @param {boolean} createDirectories - 是否自动创建父目录
   * @returns {Promise<boolean>} - 是否写入成功
   */
  static async writeTextFile(filePath, content, createDirectories = true) {
    try {
      if (createDirectories) {
        // 获取父目录路径
        const parentDir = filePath.substring(0, filePath.lastIndexOf('/'));
        await this.ensureDirectoryExists(parentDir);
      }
      
      await FileSystem.writeAsStringAsync(filePath, content);
      return true;
    } catch (error) {
      console.error(`写入文本文件失败 (${filePath}):`, error);
      return false;
    }
  }

  /**
   * 删除文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<boolean>} - 是否删除成功
   */
  static async deleteFile(filePath) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists) {
        return true; // 文件不存在，视为删除成功
      }
      
      await FileSystem.deleteAsync(filePath);
      return true;
    } catch (error) {
      console.error(`删除文件失败 (${filePath}):`, error);
      return false;
    }
  }

  /**
   * 复制文件
   * @param {string} sourcePath - 源文件路径
   * @param {string} destinationPath - 目标文件路径
   * @param {boolean} createDirectories - 是否自动创建目标目录
   * @returns {Promise<boolean>} - 是否复制成功
   */
  static async copyFile(sourcePath, destinationPath, createDirectories = true) {
    try {
      const sourceInfo = await FileSystem.getInfoAsync(sourcePath);
      if (!sourceInfo.exists) {
        throw new Error(`源文件不存在: ${sourcePath}`);
      }
      
      if (createDirectories) {
        // 获取目标父目录路径
        const parentDir = destinationPath.substring(0, destinationPath.lastIndexOf('/'));
        await this.ensureDirectoryExists(parentDir);
      }
      
      await FileSystem.copyAsync({
        from: sourcePath,
        to: destinationPath
      });
      return true;
    } catch (error) {
      console.error(`复制文件失败 (${sourcePath} -> ${destinationPath}):`, error);
      return false;
    }
  }

  /**
   * 移动文件
   * @param {string} sourcePath - 源文件路径
   * @param {string} destinationPath - 目标文件路径
   * @param {boolean} createDirectories - 是否自动创建目标目录
   * @returns {Promise<boolean>} - 是否移动成功
   */
  static async moveFile(sourcePath, destinationPath, createDirectories = true) {
    try {
      const sourceInfo = await FileSystem.getInfoAsync(sourcePath);
      if (!sourceInfo.exists) {
        throw new Error(`源文件不存在: ${sourcePath}`);
      }
      
      if (createDirectories) {
        // 获取目标父目录路径
        const parentDir = destinationPath.substring(0, destinationPath.lastIndexOf('/'));
        await this.ensureDirectoryExists(parentDir);
      }
      
      await FileSystem.moveAsync({
        from: sourcePath,
        to: destinationPath
      });
      return true;
    } catch (error) {
      console.error(`移动文件失败 (${sourcePath} -> ${destinationPath}):`, error);
      return false;
    }
  }

  /**
   * 获取目录中的所有文件
   * @param {string} directoryPath - 目录路径
   * @param {boolean} recursive - 是否递归获取子目录中的文件
   * @param {string[]} extensions - 过滤的文件扩展名列表（可选）
   * @returns {Promise<string[]>} - 文件路径列表
   */
  static async getFilesInDirectory(directoryPath, recursive = false, extensions = null) {
    try {
      const dirInfo = await FileSystem.getInfoAsync(directoryPath);
      if (!dirInfo.exists || !dirInfo.isDirectory) {
        return [];
      }
      
      const entries = await FileSystem.readDirectoryAsync(directoryPath);
      const files = [];
      
      for (const entry of entries) {
        const entryPath = `${directoryPath}${entry}`;
        const entryInfo = await FileSystem.getInfoAsync(entryPath);
        
        if (entryInfo.isDirectory && recursive) {
          // 递归获取子目录中的文件
          const subDirFiles = await this.getFilesInDirectory(
            `${entryPath}/`, 
            true, 
            extensions
          );
          files.push(...subDirFiles);
        } else if (!entryInfo.isDirectory) {
          // 检查文件扩展名
          if (!extensions || this.checkFileExtension(entry, extensions)) {
            files.push(entryPath);
          }
        }
      }
      
      return files;
    } catch (error) {
      console.error(`获取目录文件列表失败 (${directoryPath}):`, error);
      return [];
    }
  }

  /**
   * 检查文件是否具有指定的扩展名
   * @param {string} fileName - 文件名
   * @param {string[]} extensions - 扩展名列表（不包含点号）
   * @returns {boolean} - 文件是否具有指定的扩展名
   */
  static checkFileExtension(fileName, extensions) {
    const ext = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
    return extensions.some(e => e.toLowerCase() === ext);
  }

  /**
   * 获取文件大小
   * @param {string} filePath - 文件路径
   * @returns {Promise<number>} - 文件大小（字节），如果文件不存在则返回-1
   */
  static async getFileSize(filePath) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists || fileInfo.isDirectory) {
        return -1;
      }
      
      return fileInfo.size;
    } catch (error) {
      console.error(`获取文件大小失败 (${filePath}):`, error);
      return -1;
    }
  }

  /**
   * 格式化文件大小（B, KB, MB, GB）
   * @param {number} bytes - 字节数
   * @returns {string} - 格式化后的文件大小
   */
  static formatFileSize(bytes) {
    if (bytes < 0) return 'N/A';
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 生成唯一的文件名
   * @param {string} directory - 目录路径
   * @param {string} extension - 文件扩展名（包含点号）
   * @returns {Promise<string>} - 唯一的文件路径
   */
  static async generateUniqueFileName(directory, extension) {
    try {
      await this.ensureDirectoryExists(directory);
      
      let fileName;
      let filePath;
      let counter = 0;
      
      do {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        
        if (counter === 0) {
          fileName = `${timestamp}_${random}${extension}`;
        } else {
          fileName = `${timestamp}_${random}_${counter}${extension}`;
        }
        
        filePath = `${directory}${fileName}`;
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        counter++;
        
        if (!fileInfo.exists) {
          return filePath;
        }
      } while (counter < 100); // 最多尝试100次
      
      throw new Error('无法生成唯一文件名');
    } catch (error) {
      console.error('生成唯一文件名失败:', error);
      throw error;
    }
  }

  /**
   * 清空目录内容但保留目录本身
   * @param {string} directoryPath - 目录路径
   * @returns {Promise<boolean>} - 是否清空成功
   */
  static async clearDirectory(directoryPath) {
    try {
      const dirInfo = await FileSystem.getInfoAsync(directoryPath);
      if (!dirInfo.exists || !dirInfo.isDirectory) {
        return false;
      }
      
      const entries = await FileSystem.readDirectoryAsync(directoryPath);
      
      // 创建删除所有条目的Promise数组
      const deletePromises = entries.map(async (entry) => {
        const entryPath = `${directoryPath}${entry}`;
        try {
          await FileSystem.deleteAsync(entryPath, { idempotent: true });
        } catch (entryError) {
          console.warn(`删除条目失败 (${entryPath}):`, entryError);
        }
      });
      
      // 等待所有删除操作完成
      await Promise.all(deletePromises);
      return true;
    } catch (error) {
      console.error(`清空目录失败 (${directoryPath}):`, error);
      return false;
    }
  }

  /**
   * 获取文件的修改时间
   * @param {string} filePath - 文件路径
   * @returns {Promise<number>} - 时间戳（毫秒），如果文件不存在则返回-1
   */
  static async getFileModificationTime(filePath) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists || fileInfo.isDirectory) {
        return -1;
      }
      
      // 注意：expo-file-system的getInfoAsync目前不返回修改时间
      // 这里返回当前时间作为占位符
      // 在实际应用中，可能需要使用其他库或方法获取准确的修改时间
      return Date.now();
    } catch (error) {
      console.error(`获取文件修改时间失败 (${filePath}):`, error);
      return -1;
    }
  }

  /**
   * 检查文件是否存在
   * @param {string} filePath - 文件路径
   * @returns {Promise<boolean>} - 文件是否存在
   */
  static async fileExists(filePath) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      return fileInfo.exists && !fileInfo.isDirectory;
    } catch (error) {
      console.error(`检查文件是否存在失败 (${filePath}):`, error);
      return false;
    }
  }

  /**
   * 检查目录是否存在
   * @param {string} directoryPath - 目录路径
   * @returns {Promise<boolean>} - 目录是否存在
   */
  static async directoryExists(directoryPath) {
    try {
      const dirInfo = await FileSystem.getInfoAsync(directoryPath);
      return dirInfo.exists && dirInfo.isDirectory;
    } catch (error) {
      console.error(`检查目录是否存在失败 (${directoryPath}):`, error);
      return false;
    }
  }

  /**
   * 获取缓存目录路径
   * @returns {string} - 缓存目录路径
   */
  static getCacheDirectory() {
    return Platform.OS === 'ios' 
      ? FileSystem.cacheDirectory 
      : FileSystem.cacheDirectory;
  }

  /**
   * 获取文档目录路径
   * @returns {string} - 文档目录路径
   */
  static getDocumentDirectory() {
    return Platform.OS === 'ios' 
      ? FileSystem.documentDirectory 
      : FileSystem.documentDirectory;
  }

  /**
   * 获取临时目录路径
   * @returns {string} - 临时目录路径
   */
  static getTemporaryDirectory() {
    return Platform.OS === 'ios' 
      ? `${FileSystem.cacheDirectory}tmp/` 
      : `${FileSystem.cacheDirectory}tmp/`;
  }

  /**
   * 清理临时文件
   * @returns {Promise<boolean>} - 是否清理成功
   */
  static async cleanupTemporaryFiles() {
    try {
      const tempDir = this.getTemporaryDirectory();
      return await this.clearDirectory(tempDir);
    } catch (error) {
      console.error('清理临时文件失败:', error);
      return false;
    }
  }

  /**
   * 读取文件的一部分
   * @param {string} filePath - 文件路径
   * @param {number} start - 起始位置（字节）
   * @param {number} end - 结束位置（字节）
   * @returns {Promise<string>} - 文件的部分内容
   */
  static async readFileRange(filePath, start, end) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (!fileInfo.exists || fileInfo.isDirectory) {
        throw new Error(`文件不存在: ${filePath}`);
      }
      
      // 确保范围有效
      const actualStart = Math.max(0, start);
      const actualEnd = Math.min(fileInfo.size, end);
      
      if (actualStart >= actualEnd) {
        return '';
      }
      
      // 注意：expo-file-system目前不直接支持范围读取
      // 这里读取整个文件然后截取范围
      // 在实际应用中，可能需要使用其他库或方法进行范围读取
      const content = await FileSystem.readAsStringAsync(filePath);
      return content.substring(actualStart, actualEnd);
    } catch (error) {
      console.error(`读取文件范围失败 (${filePath}):`, error);
      throw error;
    }
  }

  /**
   * 追加内容到文件末尾
   * @param {string} filePath - 文件路径
   * @param {string} content - 要追加的内容
   * @returns {Promise<boolean>} - 是否追加成功
   */
  static async appendToFile(filePath, content) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      let existingContent = '';
      
      if (fileInfo.exists && !fileInfo.isDirectory) {
        existingContent = await FileSystem.readAsStringAsync(filePath);
      }
      
      await FileSystem.writeAsStringAsync(filePath, existingContent + content);
      return true;
    } catch (error) {
      console.error(`追加内容到文件失败 (${filePath}):`, error);
      return false;
    }
  }
}

export default FileSystemUtils;