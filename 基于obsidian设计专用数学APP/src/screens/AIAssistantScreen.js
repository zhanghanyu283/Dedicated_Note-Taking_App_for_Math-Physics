import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome, MaterialIcons, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 模拟DeepSeek AI API调用
const deepSeekAI = {
  // 分析公式
  analyzeFormula: async (formula) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 模拟不同公式的分析结果
    const responses = {
      '\\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \\)': {
        title: '导数的定义',
        content: '这个公式是导数的正式定义，用于计算函数在某一点的瞬时变化率。导数在微积分中有着核心地位，它可以帮助我们理解函数的行为，包括单调性、极值和凹凸性等。',
        applications: ['求函数的极值点', '分析函数的单调性', '计算曲线的切线斜率', '解决最优化问题'],
        relatedTopics: ['微分学', '极限理论', '中值定理', '泰勒展开'],
        resources: [
          { type: '视频', title: '导数的直观理解', url: 'https://bilibili.com/video/av123456' },
          { type: '文章', title: '微积分基本概念详解', url: 'https://example.com/calculus-derivative' }
        ]
      },
      '\\( \int_{a}^{b} f(x) dx \\)': {
        title: '定积分',
        content: '定积分表示函数f(x)在区间[a,b]上的积分和的极限。它可以用来计算曲线下方面积、体积、弧长等几何量，也可以解决物理中的位移、功等问题。',
        applications: ['计算面积和体积', '求解物理问题', '概率统计中的期望值计算', '解决微分方程'],
        relatedTopics: ['积分学', '微积分基本定理', '反常积分', '重积分'],
        resources: [
          { type: '视频', title: '定积分的几何意义', url: 'https://bilibili.com/video/av234567' },
          { type: '文章', title: '积分在物理学中的应用', url: 'https://example.com/integral-physics' }
        ]
      },
      '\\( e^{i\pi} + 1 = 0 \\)': {
        title: '欧拉公式',
        content: '这是数学中最美的公式之一，它将五个最基本的数学常数联系在一起：自然对数的底e，虚数单位i，圆周率π，以及基本的数字0和1。这个公式在复变函数论中有着重要应用。',
        applications: ['信号处理', '量子力学', '电气工程', '傅里叶变换'],
        relatedTopics: ['复变函数', '傅里叶分析', '微分方程', '特殊函数'],
        resources: [
          { type: '视频', title: '欧拉公式的证明与意义', url: 'https://bilibili.com/video/av345678' },
          { type: '文章', title: '数学中最美丽的公式', url: 'https://example.com/euler-formula' }
        ]
      }
    };
    
    // 返回匹配的响应或默认响应
    return responses[formula] || {
      title: '公式分析',
      content: '这是一个数学公式。通过AI分析，我们可以了解它的含义、推导过程和应用场景。',
      applications: ['数学研究', '工程计算', '学术论文'],
      relatedTopics: ['相关数学领域'],
      resources: []
    };
  },
  
  // 生成思维导图
  generateMindMap: async (topic) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // 模拟思维导图数据
    return {
      title: topic,
      nodes: [
        {
          id: '1',
          text: '基本概念',
          children: [
            { id: '1-1', text: '定义' },
            { id: '1-2', text: '性质' },
            { id: '1-3', text: '几何意义' }
          ]
        },
        {
          id: '2',
          text: '计算公式',
          children: [
            { id: '2-1', text: '基本公式' },
            { id: '2-2', text: '推导过程' },
            { id: '2-3', text: '变形形式' }
          ]
        },
        {
          id: '3',
          text: '应用场景',
          children: [
            { id: '3-1', text: '理论研究' },
            { id: '3-2', text: '工程实践' },
            { id: '3-3', text: '实际问题' }
          ]
        },
        {
          id: '4',
          text: '相关知识',
          children: [
            { id: '4-1', text: '前置知识' },
            { id: '4-2', text: '扩展内容' },
            { id: '4-3', text: '研究前沿' }
          ]
        }
      ]
    };
  },
  
  // 回答数学问题
  answerQuestion: async (question) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 模拟回答
    return {
      answer: `根据您的问题，我来提供一些见解。${question}是一个常见的数学问题，解决这类问题通常需要以下步骤：\n\n1. 理解问题的基本概念\n2. 应用相关的数学定理和公式\n3. 进行逻辑推导和计算\n4. 验证结果的正确性\n\n在实际应用中，这类问题经常出现在${question.includes('导数') ? '微积分' : question.includes('矩阵') ? '线性代数' : question.includes('概率') ? '概率论' : '数学'}领域。`,
      steps: [
        '明确问题定义和已知条件',
        '选择合适的数学方法',
        '逐步推导和计算',
        '检查结果是否合理'
      ],
      examples: [
        '例1：简单情况下的应用',
        '例2：复杂问题的分析',
        '例3：实际场景中的应用'
      ]
    };
  }
};

const AIAssistantScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  
  // 状态管理
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedFunction, setSelectedFunction] = useState('analyze'); // analyze, mindmap, question
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [userAuthorized, setUserAuthorized] = useState(false);
  
  const scrollViewRef = useRef(null);

  // 加载用户授权状态
  useEffect(() => {
    const loadAuthorization = async () => {
      try {
        const authorized = await AsyncStorage.getItem('allowRecommendations');
        setUserAuthorized(authorized === 'true');
      } catch (error) {
        console.error('加载授权状态失败:', error);
      }
    };
    
    loadAuthorization();
  }, []);

  // 处理AI请求
  const handleAIRequest = async () => {
    if (!inputText.trim() || isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // 添加用户消息到聊天历史
      const newChatHistory = [...chatHistory, {
        id: Date.now().toString(),
        type: 'user',
        content: inputText
      }];
      setChatHistory(newChatHistory);
      
      let result = null;
      
      // 根据选择的功能调用不同的AI服务
      if (selectedFunction === 'analyze') {
        result = await deepSeekAI.analyzeFormula(inputText);
      } else if (selectedFunction === 'mindmap') {
        result = await deepSeekAI.generateMindMap(inputText);
      } else if (selectedFunction === 'question') {
        result = await deepSeekAI.answerQuestion(inputText);
      }
      
      // 添加AI回复到聊天历史
      newChatHistory.push({
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: result,
        functionType: selectedFunction
      });
      
      setChatHistory(newChatHistory);
      setAnalysisResult(result);
      
      // 如果有相关资源且用户已授权，显示推荐
      if (result.resources && result.resources.length > 0 && userAuthorized) {
        setShowRecommendations(true);
      }
      
    } catch (error) {
      console.error('AI请求失败:', error);
      Alert.alert('请求失败', '无法连接到AI服务，请稍后再试');
    } finally {
      setIsProcessing(false);
      setInputText('');
      
      // 滚动到底部
      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true });
        }
      }, 100);
    }
  };

  // 切换功能
  const toggleFunction = (functionType) => {
    setSelectedFunction(functionType);
    setAnalysisResult(null);
    setShowRecommendations(false);
  };

  // 处理推荐授权
  const handleRecommendationPermission = async (allow) => {
    try {
      await AsyncStorage.setItem('allowRecommendations', allow.toString());
      setUserAuthorized(allow);
      if (allow) {
        setShowRecommendations(true);
      }
    } catch (error) {
      console.error('保存授权状态失败:', error);
    }
  };

  // 复制分析结果
  const copyResult = () => {
    // 实际应用中应该使用Clipboard API
    Alert.alert('复制成功', '分析结果已复制到剪贴板');
  };

  // 渲染聊天消息
  const renderChatMessage = ({ item }) => {
    if (item.type === 'user') {
      return (
        <View style={styles.userMessageContainer}>
          <View style={[styles.userMessageBubble, { backgroundColor: '#e3f2fd' }]}>
            <Text style={[styles.userMessageText, { color: theme.colors.text }]}>{item.content}</Text>
          </View>
          <View style={styles.userAvatar}>
            <FontAwesome name="user" size={20} color="#90caf9" />
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.aiMessageContainer}>
          <View style={styles.aiAvatar}>
            <FontAwesome name="robot" size={20} color="#4fc3f7" />
          </View>
          <View style={[styles.aiMessageBubble, { backgroundColor: '#f5f5f5' }]}>
            {renderAIContent(item.content, item.functionType)}
          </View>
        </View>
      );
    }
  };

  // 渲染AI回复内容
  const renderAIContent = (content, functionType) => {
    if (functionType === 'analyze') {
      return (
        <View>
          <Text style={[styles.aiMessageTitle, { color: theme.colors.primary }]}>{content.title}</Text>
          <Text style={[styles.aiMessageText, { color: theme.colors.text }]}>{content.content}</Text>
          
          {content.applications && content.applications.length > 0 && (
            <View style={styles.applicationsContainer}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>应用场景：</Text>
              <View style={styles.tagsContainer}>
                {content.applications.map((app, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Text style={[styles.tagText, { color: theme.colors.primary }]}>{app}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      );
    } else if (functionType === 'mindmap') {
      return (
        <View>
          <Text style={[styles.aiMessageTitle, { color: theme.colors.primary }]}>思维导图：{content.title}</Text>
          <View style={styles.mindmapContainer}>
            {/* 简化的思维导图表示 */}
            {content.nodes.map((node, index) => (
              <View key={index} style={styles.mindmapNode}>
                <Text style={[styles.mindmapNodeText, { color: theme.colors.text }]}>{node.text}</Text>
                <View style={styles.mindmapChildren}>
                  {node.children.map((child, childIndex) => (
                    <Text key={childIndex} style={[styles.mindmapChildText, { color: theme.colors.text }]}>
                      • {child.text}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>
      );
    } else if (functionType === 'question') {
      return (
        <View>
          <Text style={[styles.aiMessageText, { color: theme.colors.text }]}>{content.answer}</Text>
          
          {content.steps && content.steps.length > 0 && (
            <View style={styles.stepsContainer}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>解决步骤：</Text>
              {content.steps.map((step, index) => (
                <Text key={index} style={[styles.stepText, { color: theme.colors.text }]}>
                  {index + 1}. {step}
                </Text>
              ))}
            </View>
          )}
        </View>
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>DeepSeek AI助手</Text>
        <TouchableOpacity onPress={copyResult} disabled={!analysisResult}>
          <FontAwesome name="copy" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* 功能选择 */}
      <View style={styles.functionSelector}>
        <TouchableOpacity 
          style={[
            styles.functionButton,
            selectedFunction === 'analyze' ? [styles.functionButtonActive, { backgroundColor: theme.colors.primary }] : null
          ]}
          onPress={() => toggleFunction('analyze')}
        >
          <Text 
            style={[
              styles.functionButtonText,
              selectedFunction === 'analyze' ? styles.functionButtonTextActive : null
            ]}
          >
            公式分析
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.functionButton,
            selectedFunction === 'mindmap' ? [styles.functionButtonActive, { backgroundColor: theme.colors.primary }] : null
          ]}
          onPress={() => toggleFunction('mindmap')}
        >
          <Text 
            style={[
              styles.functionButtonText,
              selectedFunction === 'mindmap' ? styles.functionButtonTextActive : null
            ]}
          >
            思维导图
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.functionButton,
            selectedFunction === 'question' ? [styles.functionButtonActive, { backgroundColor: theme.colors.primary }] : null
          ]}
          onPress={() => toggleFunction('question')}
        >
          <Text 
            style={[
              styles.functionButtonText,
              selectedFunction === 'question' ? styles.functionButtonTextActive : null
            ]}
          >
            问题解答
          </Text>
        </TouchableOpacity>
      </View>

      {/* 聊天记录 */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatContainer}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={true}
      >
        <FlatList
          data={chatHistory}
          renderItem={renderChatMessage}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
        
        {isProcessing && (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={[styles.typingText, { color: theme.colors.text }]}>AI正在思考...</Text>
          </View>
        )}
      </ScrollView>

      {/* 推荐内容提示 */}
      {!userAuthorized && analysisResult && analysisResult.resources && analysisResult.resources.length > 0 && (
        <View style={[styles.recommendationPermission, { backgroundColor: '#fff3cd' }]}>
          <Text style={[styles.recommendationText, { color: '#856404' }]}>
            我们找到了一些相关的学习资源，是否允许显示推荐内容？
          </Text>
          <View style={styles.permissionButtons}>
            <TouchableOpacity 
              style={[styles.permissionButton, { backgroundColor: '#28a745' }]}
              onPress={() => handleRecommendationPermission(true)}
            >
              <Text style={styles.permissionButtonText}>允许</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.permissionButton, { backgroundColor: '#dc3545' }]}
              onPress={() => handleRecommendationPermission(false)}
            >
              <Text style={styles.permissionButtonText}>不允许</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 相关资源推荐 */}
      {showRecommendations && analysisResult && analysisResult.resources && analysisResult.resources.length > 0 && (
        <View style={[styles.recommendationsContainer, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.recommendationsTitle, { color: theme.colors.text }]}>推荐学习资源</Text>
          {analysisResult.resources.map((resource, index) => (
            <TouchableOpacity key={index} style={styles.resourceItem}>
              <View style={styles.resourceTypeBadge}>
                <Text style={styles.resourceTypeText}>{resource.type}</Text>
              </View>
              <Text style={[styles.resourceTitle, { color: theme.colors.text }]} numberOfLines={1}>
                {resource.title}
              </Text>
              <FontAwesome name="external-link" size={16} color="#3498db" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* 输入区域 */}
      <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
        <TextInput
          style={[styles.inputText, { color: theme.colors.text }]}
          value={inputText}
          onChangeText={setInputText}
          placeholder={
            selectedFunction === 'analyze' ? '输入LaTeX公式，例如：\\( \frac{d}{dx}f(x) \\)' :
            selectedFunction === 'mindmap' ? '输入主题，例如：微积分基本定理' :
            '输入你的数学问题，例如：如何求解这个微分方程？'
          }
          placeholderTextColor={theme.colors.text + '60'}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity 
          style={[
            styles.sendButton, 
            { backgroundColor: isProcessing || !inputText.trim() ? '#bdc3c7' : theme.colors.primary }
          ]}
          onPress={handleAIRequest}
          disabled={isProcessing || !inputText.trim()}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <FontAwesome name="send" size={20} color="white" />
          )}
        </TouchableOpacity>
      </View>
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
  toolbarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  functionSelector: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.text + '10',
  },
  functionButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    margin: 5,
  },
  functionButtonActive: {
    borderRadius: 8,
  },
  functionButtonText: {
    fontSize: 14,
  },
  functionButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
  },
  userMessageContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  userMessageBubble: {
    padding: 12,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    maxWidth: '75%',
  },
  userMessageText: {
    fontSize: 15,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  aiMessageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  aiAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  aiMessageBubble: {
    padding: 12,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    maxWidth: '75%',
  },
  aiMessageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  aiMessageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  applicationsContainer: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 13,
  },
  mindmapContainer: {
    marginTop: 12,
  },
  mindmapNode: {
    marginBottom: 12,
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: theme.colors.primary,
  },
  mindmapNodeText: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  mindmapChildren: {
    paddingLeft: 16,
  },
  mindmapChildText: {
    fontSize: 14,
    marginBottom: 2,
  },
  stepsContainer: {
    marginTop: 12,
  },
  stepText: {
    fontSize: 14,
    marginBottom: 4,
    paddingLeft: 8,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 18,
    maxWidth: '75%',
  },
  typingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  recommendationPermission: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffeaa7',
  },
  recommendationText: {
    fontSize: 14,
    marginBottom: 12,
  },
  permissionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  permissionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 12,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 14,
  },
  recommendationsContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.text + '10',
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  resourceTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#3498db',
    borderRadius: 4,
    marginRight: 12,
  },
  resourceTypeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  resourceTitle: {
    flex: 1,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.text + '10',
  },
  inputText: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '30',
    borderRadius: 24,
    fontSize: 15,
    backgroundColor: 'white',
    maxHeight: 120,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
});

export default AIAssistantScreen;