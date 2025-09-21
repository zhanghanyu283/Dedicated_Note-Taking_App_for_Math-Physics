import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import themeService from '../services/ThemeService';

// 笔记项组件
const NoteItem = ({ 
  note, 
  onPress, 
  onFavoritePress, 
  showCategory = true,
  showTags = true,
  showDate = true,
  truncateContent = true,
  contentLines = 2
}) => {
  // 获取当前主题
  const theme = themeService.getCurrentTheme();
  const themeColors = theme.colors;

  // 处理笔记点击
  const handlePress = () => {
    if (onPress) {
      onPress(note);
    }
  };

  // 处理收藏点击
  const handleFavoritePress = (event) => {
    event.stopPropagation();
    if (onFavoritePress) {
      onFavoritePress(note.id);
    }
  };

  // 截取内容文本
  const getTruncatedContent = () => {
    if (!truncateContent) {
      return note.content;
    }

    // 移除Markdown格式和公式标记
    let plainContent = note.content
      .replace(/\$[^$]+\$/g, '') // 移除公式
      .replace(/![^\]]+\]\([^)]+\)/g, '') // 移除图片
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 保留链接文本
      .replace(/#{1,6}\s+/g, '') // 移除标题标记
      .replace(/\*\*([^*]+)\*\*/g, '$1') // 移除粗体标记
      .replace(/\*([^*]+)\*/g, '$1') // 移除斜体标记
      .replace(/`([^`]+)`/g, '$1') // 移除代码标记
      .replace(/```[\s\S]*?```/g, '[代码块]'); // 替换代码块

    // 按行截取
    const lines = plainContent.split('\n');
    if (lines.length <= contentLines) {
      return plainContent;
    }

    const truncatedLines = lines.slice(0, contentLines);
    return truncatedLines.join('\n') + '...';
  };

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // 今天的笔记，显示时间
      return date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      // 一周内的笔记，显示星期几
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      return weekdays[date.getDay()];
    } else {
      // 更早的笔记，显示日期
      return date.toLocaleDateString('zh-CN', { 
        month: '2-digit', 
        day: '2-digit' 
      });
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: themeColors.surface }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* 笔记标题和收藏按钮 */}
      <View style={styles.header}>
        <Text 
          style={[styles.title, { color: themeColors.text }]} 
          numberOfLines={1}
        >
          {note.title || '无标题笔记'}
        </Text>
        {onFavoritePress && (
          <TouchableOpacity 
            style={styles.favoriteButton} 
            onPress={handleFavoritePress}
            activeOpacity={0.7}
          >
            <Ionicons
              name={Platform.OS === 'ios' ? 
                (note.isFavorite ? 'ios-star' : 'ios-star-outline') : 
                (note.isFavorite ? 'md-star' : 'md-star-outline')}
              size={18}
              color={note.isFavorite ? '#FFD700' : themeColors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* 笔记内容 */}
      {note.content && (
        <Text 
          style={[styles.content, { color: themeColors.textSecondary }]}
          numberOfLines={contentLines}
        >
          {getTruncatedContent()}
        </Text>
      )}

      {/* 笔记元数据 */}
      <View style={styles.footer}>
        {/* 分类标签 */}
        {showCategory && note.category && (
          <View style={[styles.categoryTag, { backgroundColor: themeColors.primary + '20' }]}>
            <Text style={[styles.categoryText, { color: themeColors.primary }]}>
              {note.category}
            </Text>
          </View>
        )}

        {/* 标签列表 */}
        {showTags && note.tags && note.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {note.tags.slice(0, 3).map((tag, index) => (
              <View 
                key={index} 
                style={[styles.tag, { backgroundColor: themeColors.secondary + '20' }]}
              >
                <Text style={[styles.tagText, { color: themeColors.secondary }]}>
                  {tag}
                </Text>
              </View>
            ))}
            {note.tags.length > 3 && (
              <View 
                style={[styles.tag, { backgroundColor: themeColors.textSecondary + '10' }]}
              >
                <Text style={[styles.tagText, { color: themeColors.textSecondary }]}>
                  +{note.tags.length - 3}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 日期 */}
        {showDate && (
          <Text style={[styles.date, { color: themeColors.textSecondary }]}>
            {formatDate(note.updatedTime || note.createdTime)}
          </Text>
        )}
      </View>

      {/* 资源指示器 */}
      {(note.resources && note.resources.length > 0) && (
        <View style={styles.resourcesIndicator}>
          <Ionicons
            name={Platform.OS === 'ios' ? 'ios-attach' : 'md-attach'}
            size={14}
            color={themeColors.textSecondary}
          />
          <Text style={[styles.resourcesCount, { color: themeColors.textSecondary }]}>
            {note.resources.length}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A6CF7',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  favoriteButton: {
    padding: 4,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 11,
  },
  date: {
    fontSize: 12,
    marginLeft: 'auto',
  },
  resourcesIndicator: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 10,
  },
  resourcesCount: {
    fontSize: 11,
    marginLeft: 2,
  },
});

export default NoteItem;