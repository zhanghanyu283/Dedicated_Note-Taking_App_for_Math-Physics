import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { FontAwesome, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import mathService from '../services/MathService';
import mathConstantsService from '../services/MathConstantsService';

const NoteDetailScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { note } = route.params || {};

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [showMathTools, setShowMathTools] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [versionHistory, setVersionHistory] = useState([]);

  // 加载笔记数据
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags || []);
      
      // 模拟加载AI分析结果
      if (note.hasAIAnalysis) {
        setAiAnalysis(
          '这个公式是导数的定义式，用于计算函数在某一点的瞬时变化率。导数在微积分中有着广泛的应用，包括求函数的极值、判断函数的单调性等。在实际应用中，可以通过求导找到函数的最大值和最小值，这在优化问题中非常有用。'
        );
      }
      
      // 模拟加载版本历史
      loadVersionHistory();
    }
  }, [note]);

  // 模拟加载版本历史
  const loadVersionHistory = async () => {
    try {
      // 实际应用中应该从存储中加载
      const history = [
        {
          id: 'v1',
          date: '2024-01-15 14:30',
          title: '高等数学 - 导数及其应用',
          content: '导数的定义式：\\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \\)\n'
        },
        {
          id: 'v2',
          date: '2024-01-15 15:45',
          title: '高等数学 - 导数及其应用',
          content: '\\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \\)\n导数的几何意义是函数曲线在某一点的切线斜率。'
        },
        {
          id: 'v3',
          date: '2024-01-15 16:20',
          title: '高等数学 - 导数及其应用',
          content: '\\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \\)\n常见函数的导数公式需要牢记：\\( \frac{d}{dx}x^n = nx^{n-1} \\)\n'
        }
      ];
      setVersionHistory(history);
    } catch (error) {
      console.error('加载版本历史失败:', error);
    }
  };

  // 保存笔记
  const saveNote = async () => {
    try {
      // 实际应用中应该保存到数据库
      setIsEditing(false);
      
      // 模拟保存版本历史
      const newVersion = {
        id: `v${versionHistory.length + 1}`,
        date: new Date().toLocaleString('zh-CN'),
        title: title,
        content: content
      };
      setVersionHistory([newVersion, ...versionHistory]);
      
      Alert.alert('保存成功', '笔记已保存');
    } catch (error) {
      console.error('保存笔记失败:', error);
      Alert.alert('保存失败', '请稍后再试');
    }
  };

  // 添加标签
  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  // 删除标签
  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // 调用AI分析
  const analyzeWithAI = () => {
    // 实际应用中应该调用DeepSeek AI API
    setAiAnalysis(
      'AI分析结果：\n' +
      '这个公式是' + title + '中的重要公式。\n' +
      '该公式在' + (tags[0] || '数学') + '中用于解决相关问题。\n' +
      '建议结合相关例题进行练习，加深理解。'
    );
  };

  // 插入数学常数
  const insertMathConstant = (constantId) => {
    const constant = mathConstantsService.getConstantById(constantId);
    if (constant) {
      setContent(prev => prev + constant.value);
    }
  };

  // 导出笔记
  const exportNote = () => {
    Alert.alert(
      '导出笔记',
      '请选择导出格式',
      [
        {
          text: 'PDF',
          onPress: () => Alert.alert('导出PDF', 'PDF导出功能将在后续版本中实现')
        },
        {
          text: 'LaTeX',
          onPress: () => Alert.alert('导出LaTeX', 'LaTeX导出功能将在后续版本中实现')
        },
        {
          text: '图片',
          onPress: () => Alert.alert('导出图片', '图片导出功能将在后续版本中实现')
        },
        {
          text: '取消',
          style: 'cancel'
        }
      ]
    );
  };

  // 应用历史版本
  const applyVersion = (version) => {
    setTitle(version.title);
    setContent(version.content);
    setShowVersionHistory(false);
    setIsEditing(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        
        {isEditing ? (
          <View style={styles.toolbarActions}>
            <TouchableOpacity onPress={saveNote}>
              <Text style={styles.toolbarButton}>保存</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.toolbarActions}>
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={styles.toolbarButton}>编辑</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={analyzeWithAI}>
              <Text style={styles.toolbarButton}>AI分析</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={exportNote}>
              <Text style={styles.toolbarButton}>导出</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 标题 */}
        {isEditing ? (
          <TextInput
            style={[styles.titleInput, { color: theme.colors.text }]}
            value={title}
            onChangeText={setTitle}
            placeholder="输入笔记标题"
            placeholderTextColor={theme.colors.text + '60'}
            multiline
          />
        ) : (
          <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        )}

        {/* 标签 */}
        <View style={styles.tagsContainer}>
          {tags.map((tag, index) => (
            <View 
              key={index} 
              style={[styles.tag, { backgroundColor: theme.colors.primary + '20' }]}
            >
              <Text style={[styles.tagText, { color: theme.colors.primary }]}>{tag}</Text>
              {isEditing && (
                <TouchableOpacity onPress={() => removeTag(tag)}>
                  <FontAwesome name="times" size={10} color={theme.colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          ))}
          
          {isEditing && (
            <View style={styles.addTagContainer}>
              <TextInput
                style={[styles.addTagInput, { color: theme.colors.text }]}
                value={newTag}
                onChangeText={setNewTag}
                placeholder="添加标签"
                placeholderTextColor={theme.colors.text + '60'}
                onSubmitEditing={addTag}
              />
              <TouchableOpacity onPress={addTag}>
                <FontAwesome name="plus" size={14} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 内容 */}
        {isEditing ? (
          <TextInput
            style={[styles.contentInput, { color: theme.colors.text }]}
            value={content}
            onChangeText={setContent}
            placeholder="输入笔记内容，支持LaTeX公式（使用\(公式\)包裹）"
            placeholderTextColor={theme.colors.text + '60'}
            multiline
            textAlignVertical="top"
          />
        ) : (
          <View style={styles.content}>
            <Text style={[styles.contentText, { color: theme.colors.text }]}>{content}</Text>
            
            {/* 这里应该集成MathJax来渲染LaTeX公式 */}
            {/* 由于简化实现，这里只显示原始LaTeX代码 */}
          </View>
        )}

        {/* AI分析结果 */}
        {aiAnalysis && (
          <View style={[styles.aiAnalysisContainer, { backgroundColor: '#e8f4fd' }]}>
            <View style={styles.aiAnalysisHeader}>
              <FontAwesome name="robot" size={16} color="#3498db" />
              <Text style={styles.aiAnalysisTitle}>AI分析结果</Text>
            </View>
            <Text style={styles.aiAnalysisContent}>{aiAnalysis}</Text>
          </View>
        )}

        {/* 数学工具 */}
        {isEditing && showMathTools && (
          <View style={[styles.mathToolsContainer, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>数学工具</Text>
            
            <View style={styles.constantsContainer}>
              <Text style={[styles.subsectionTitle, { color: theme.colors.text }]}>数学常数</Text>
              <View style={styles.constantsGrid}>
                {mathConstantsService.getAllConstants().map((constant) => (
                  <TouchableOpacity 
                    key={constant.id} 
                    onPress={() => insertMathConstant(constant.id)}
                  >
                    <Text style={[styles.constantButton, { color: theme.colors.primary }]}>
                      {constant.symbol} = {constant.value}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* 版本历史 */}
        {showVersionHistory && (
          <View style={[styles.versionHistoryContainer, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>版本历史</Text>
            
            {versionHistory.map((version) => (
              <TouchableOpacity 
                key={version.id} 
                style={styles.versionItem}
                onPress={() => applyVersion(version)}
              >
                <Text style={[styles.versionDate, { color: theme.colors.text }]}>{version.date}</Text>
                <Text style={[styles.versionPreview, { color: theme.colors.text }]} numberOfLines={2}>
                  {version.content.replace(/\\\(.*?\\\)|\\\[.*?\\\]/g, '📐 公式')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* 底部工具栏 */}
      {isEditing && (
        <View style={[styles.bottomToolbar, { backgroundColor: theme.colors.surface }]}>
          <TouchableOpacity 
            style={styles.toolButton}
            onPress={() => setShowMathTools(!showMathTools)}
          >
            <FontAwesome name="calculator" size={20} color={theme.colors.primary} />
            <Text style={[styles.toolButtonText, { color: theme.colors.primary }]}>数学工具</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.toolButton}
            onPress={() => setShowVersionHistory(!showVersionHistory)}
          >
            <FontAwesome name="history" size={20} color={theme.colors.primary} />
            <Text style={[styles.toolButtonText, { color: theme.colors.primary }]}>版本历史</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  toolbarActions: {
    flexDirection: 'row',
    marginLeft: 'auto',
  },
  toolbarButton: {
    color: 'white',
    marginLeft: 20,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginRight: 10,
    marginBottom: 10,
  },
  tagText: {
    fontSize: 14,
    marginRight: 5,
  },
  addTagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
    marginBottom: 10,
    width: 120,
  },
  addTagInput: {
    fontSize: 14,
    flex: 1,
    padding: 0,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    padding: 20,
    height: 400,
  },
  content: {
    padding: 20,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  aiAnalysisContainer: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#b3e0ff',
  },
  aiAnalysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  aiAnalysisTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3498db',
    marginLeft: 8,
  },
  aiAnalysisContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
  },
  mathToolsContainer: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '20',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
  },
  constantsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  constantButton: {
    padding: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: theme.colors.primary + '40',
    borderRadius: 8,
    fontSize: 14,
  },
  versionHistoryContainer: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '20',
  },
  versionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.text + '10',
  },
  versionDate: {
    fontSize: 12,
    marginBottom: 4,
  },
  versionPreview: {
    fontSize: 14,
  },
  bottomToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.text + '10',
  },
  toolButton: {
    alignItems: 'center',
    padding: 10,
  },
  toolButtonText: {
    fontSize: 12,
    marginTop: 4,
  },
});

export default NoteDetailScreen;