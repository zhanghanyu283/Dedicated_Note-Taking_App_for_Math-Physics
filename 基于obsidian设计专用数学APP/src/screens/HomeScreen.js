import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';

// 模拟笔记数据
const mockNotes = [
  {
    id: '1',
    title: '高等数学 - 导数及其应用',
    content: '\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \)',
    category: '高数',
    tags: ['高数', '导数', '极限'],
    date: '2024-01-15',
    hasAIAnalysis: true,
  },
  {
    id: '2',
    title: '线性代数 - 矩阵的秩',
    content: '矩阵的秩是矩阵中线性无关的行（或列）的最大数目。',
    category: '线代',
    tags: ['线代', '矩阵', '秩'],
    date: '2024-01-14',
    hasAIAnalysis: false,
  },
  {
    id: '3',
    title: '概率论 - 条件概率公式',
    content: '\( P(A|B) = \frac{P(A \cap B)}{P(B)} \)',
    category: '概率',
    tags: ['概率', '条件概率'],
    date: '2024-01-13',
    hasAIAnalysis: true,
  },
];

// 分类数据
const categories = [
  { id: 'all', name: '全部笔记' },
  { id: '高数', name: '高等数学' },
  { id: '线代', name: '线性代数' },
  { id: '概率', name: '概率论' },
];

const HomeScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredNotes, setFilteredNotes] = useState(mockNotes);
  const [searchQuery, setSearchQuery] = useState('');

  // 过滤笔记
  useEffect(() => {
    let result = mockNotes;
    
    if (selectedCategory !== 'all') {
      result = result.filter(note => note.category === selectedCategory);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(note => 
        note.title.toLowerCase().includes(query) || 
        note.content.toLowerCase().includes(query) ||
        note.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    setFilteredNotes(result);
  }, [selectedCategory, searchQuery]);

  // 导航到笔记详情
  const navigateToNoteDetail = (note) => {
    navigation.navigate('NoteDetail', { note });
  };

  // 导航到公式识别
  const navigateToFormulaRecognition = () => {
    navigation.navigate('FormulaRecognition');
  };

  // 导航到函数图像
  const navigateToFunctionGraph = () => {
    navigation.navigate('FunctionGraph');
  };

  // 导航到AI助手
  const navigateToAIAssistant = () => {
    navigation.navigate('AIAssistant');
  };

  // 导航到设置
  const navigateToSettings = () => {
    navigation.navigate('Settings');
  };

  // 渲染笔记项
  const renderNoteItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.noteItem, { backgroundColor: theme.colors.surface }]} 
      onPress={() => navigateToNoteDetail(item)}
      activeOpacity={0.7}
    >
      <View style={styles.noteHeader}>
        <Text style={[styles.noteTitle, { color: theme.colors.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.hasAIAnalysis && (
          <FontAwesome name="robot" size={14} color="#3498db" style={styles.aiTag} />
        )}
      </View>
      <Text style={[styles.notePreview, { color: theme.colors.text }]} numberOfLines={2}>
        {item.content.replace(/\\\(.*?\\\)|\\\[.*?\\\]/g, '📐 公式')}
      </Text>
      <View style={styles.noteFooter}>
        <Text style={[styles.noteDate, { color: theme.colors.text }]}>{item.date}</Text>
        <View style={styles.tagContainer}>
          {item.tags.slice(0, 2).map((tag, index) => (
            <View 
              key={index} 
              style={[styles.tag, { backgroundColor: theme.colors.primary + '20' }]}
            >
              <Text style={[styles.tagText, { color: theme.colors.primary }]}>{tag}</Text>
            </View>
          ))}
          {item.tags.length > 2 && (
            <View style={[styles.tag, { backgroundColor: theme.colors.primary + '20' }]}>
              <Text style={[styles.tagText, { color: theme.colors.primary }]}>+{item.tags.length - 2}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部导航栏 */}
      <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.headerTitle}>数学笔记大师</Text>
        <TouchableOpacity onPress={navigateToSettings}>
          <FontAwesome name="cog" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* 分类选择 */}
      <ScrollableTabView
        style={styles.categoryContainer}
        showsHorizontalScrollIndicator={false}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryTab,
              selectedCategory === category.id && [
                styles.categoryTabActive,
                { backgroundColor: theme.colors.primary }
              ]
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category.id && {
                  color: theme.colors.onPrimary
                }
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollableTabView>

      {/* 笔记列表 */}
      <FlatList
        data={filteredNotes}
        renderItem={renderNoteItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.notesList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={(
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.colors.text }]}>
              暂无笔记，点击右下角+创建第一条笔记
            </Text>
          </View>
        )}
      />

      {/* 悬浮按钮组 */}
      <View style={styles.fabContainer}>
        <TouchableOpacity 
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          onPress={navigateToFormulaRecognition}
        >
          <FontAwesome name="pencil" size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.fabSmall, { backgroundColor: '#9b59b6' }]}
          onPress={navigateToFunctionGraph}
        >
          <FontAwesome name="line-chart" size={16} color="white" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.fabSmall, { backgroundColor: '#e74c3c' }]}
          onPress={navigateToAIAssistant}
        >
          <FontAwesome name="robot" size={16} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// 滚动标签视图组件
const ScrollableTabView = ({ style, showsHorizontalScrollIndicator = true, children }) => {
  return (
    <FlatList
      horizontal
      data={Array.from({ length: React.Children.count(children) }, (_, i) => i)}
      renderItem={({ index }) => React.Children.toArray(children)[index]}
      keyExtractor={(item) => item.toString()}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      style={style}
      contentContainerStyle={styles.scrollableTabContent}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  categoryContainer: {
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 10,
  },
  scrollableTabContent: {
    paddingHorizontal: 10,
  },
  categoryTab: {
    paddingHorizontal: 20,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
    borderRadius: 20,
  },
  categoryTabActive: {
    height: 40,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  notesList: {
    padding: 16,
    paddingBottom: 100,
  },
  noteItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  aiTag: {
    padding: 4,
  },
  notePreview: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteDate: {
    fontSize: 12,
  },
  tagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 4,
  },
  tagText: {
    fontSize: 12,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: 20,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  fabSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: 65,
    bottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
});

export default HomeScreen;