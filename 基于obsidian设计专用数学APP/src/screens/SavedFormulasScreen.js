import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  TextInput,
  Alert,
  Platform,
  FlatList
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome, MaterialIcons, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 预设的常用公式
const presetFormulas = [
  {
    id: 'taylor1',
    name: '泰勒展开 - 一般形式',
    latex: '\\( f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!} (x-a)^n \\)',
    description: '函数在某一点的泰勒级数展开式',
    category: '微积分',
    symbol: 'f(x)',
    tags: ['泰勒展开', '级数', '微积分']
  },
  {
    id: 'taylor2',
    name: '泰勒展开 - 指数函数',
    latex: '\\( e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!} \\)',
    description: '指数函数的泰勒级数展开',
    category: '微积分',
    symbol: 'e^x',
    tags: ['泰勒展开', '指数函数', '级数']
  },
  {
    id: 'taylor3',
    name: '泰勒展开 - 正弦函数',
    latex: '\\( \sin x = \sum_{n=0}^{\infty} \frac{(-1)^n x^{2n+1}}{(2n+1)!} \\)',
    description: '正弦函数的泰勒级数展开',
    category: '微积分',
    symbol: 'sin x',
    tags: ['泰勒展开', '三角函数', '级数']
  },
  {
    id: 'fourier1',
    name: '傅里叶变换',
    latex: '\\( \hat{f}(\omega) = \int_{-\infty}^{\infty} f(t) e^{-i\omega t} dt \\)',
    description: '连续傅里叶变换的定义式',
    category: '信号处理',
    symbol: 'F',
    tags: ['傅里叶变换', '信号处理', '积分变换']
  },
  {
    id: 'fourier2',
    name: '逆傅里叶变换',
    latex: '\\( f(t) = \frac{1}{2\pi} \int_{-\infty}^{\infty} \hat{f}(\omega) e^{i\omega t} d\omega \\)',
    description: '逆傅里叶变换的定义式',
    category: '信号处理',
    symbol: 'F^{-1}',
    tags: ['傅里叶变换', '信号处理', '积分变换']
  },
  {
    id: 'calc1',
    name: '导数的链式法则',
    latex: '\\( \frac{d}{dx}f(g(x)) = f'(g(x)) \cdot g'(x) \\)',
    description: '复合函数求导的链式法则',
    category: '微积分',
    symbol: 'd/dx',
    tags: ['导数', '链式法则', '微分']
  },
  {
    id: 'calc2',
    name: '分部积分法',
    latex: '\\( \int u dv = uv - \int v du \\)',
    description: '积分计算中的分部积分公式',
    category: '微积分',
    symbol: '∫',
    tags: ['积分', '分部积分', '微积分']
  },
  {
    id: 'lin1',
    name: '矩阵乘法',
    latex: '\\( (AB)_{ij} = \sum_{k=1}^{n} A_{ik} B_{kj} \\)',
    description: '矩阵乘法的定义式',
    category: '线性代数',
    symbol: 'A×B',
    tags: ['矩阵', '线性代数', '乘法']
  },
  {
    id: 'lin2',
    name: '行列式展开',
    latex: '\\( \det(A) = \sum_{j=1}^{n} (-1)^{i+j} A_{ij} M_{ij} \\)',
    description: '行列式按行或列展开的公式',
    category: '线性代数',
    symbol: 'det',
    tags: ['行列式', '线性代数', '展开']
  },
  {
    id: 'prob1',
    name: '全概率公式',
    latex: '\\( P(A) = \sum_{i=1}^{n} P(B_i) P(A|B_i) \\)',
    description: '计算复杂事件概率的全概率公式',
    category: '概率论',
    symbol: 'P(A)',
    tags: ['概率', '全概率', '概率论']
  },
  {
    id: 'prob2',
    name: '贝叶斯公式',
    latex: '\\( P(B_i|A) = \frac{P(B_i) P(A|B_i)}{\sum_{j=1}^{n} P(B_j) P(A|B_j)} \\)',
    description: '根据新信息更新概率的贝叶斯公式',
    category: '概率论',
    symbol: 'P(B|A)',
    tags: ['概率', '贝叶斯', '概率论']
  },
  {
    id: 'geom1',
    name: '圆的面积',
    latex: '\\( S = \pi r^2 \\)',
    description: '计算圆面积的公式',
    category: '几何',
    symbol: 'S',
    tags: ['几何', '面积', '圆']
  }
];

// 学科分类
const categories = ['全部', '微积分', '线性代数', '概率论', '几何', '信号处理', '其他'];

const SavedFormulasScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  
  // 状态管理
  const [formulas, setFormulas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [selectedSymbol, setSelectedSymbol] = useState('全部');
  const [symbols, setSymbols] = useState(['全部']);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFormula, setNewFormula] = useState({
    name: '',
    latex: '',
    description: '',
    category: '其他',
    symbol: '',
    tags: []
  });
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [formulaToDelete, setFormulaToDelete] = useState(null);
  const [searchType, setSearchType] = useState('all'); // all, name, symbol, latex
  
  // 加载公式数据
  useEffect(() => {
    loadFormulas();
  }, []);

  // 加载公式数据
  const loadFormulas = async () => {
    try {
      const savedFormulas = await AsyncStorage.getItem('savedFormulas');
      
      if (savedFormulas) {
        const parsedFormulas = JSON.parse(savedFormulas);
        setFormulas(parsedFormulas);
        extractSymbols(parsedFormulas);
      } else {
        // 首次加载，使用预设公式
        setFormulas(presetFormulas);
        extractSymbols(presetFormulas);
        await AsyncStorage.setItem('savedFormulas', JSON.stringify(presetFormulas));
      }
    } catch (error) {
      console.error('加载公式失败:', error);
      Alert.alert('加载失败', '无法加载收藏的公式，请稍后再试');
    }
  };

  // 提取所有符号用于筛选
  const extractSymbols = (formulaList) => {
    const symbolSet = new Set(['全部']);
    formulaList.forEach(formula => {
      if (formula.symbol) {
        symbolSet.add(formula.symbol);
      }
    });
    setSymbols(Array.from(symbolSet));
  };

  // 保存公式到本地存储
  const saveFormulas = async (formulaList) => {
    try {
      await AsyncStorage.setItem('savedFormulas', JSON.stringify(formulaList));
    } catch (error) {
      console.error('保存公式失败:', error);
      Alert.alert('保存失败', '无法保存公式，请稍后再试');
    }
  };

  // 过滤公式列表
  const filteredFormulas = formulas.filter(formula => {
    const matchesCategory = selectedCategory === '全部' || formula.category === selectedCategory;
    const matchesSymbol = selectedSymbol === '全部' || formula.symbol === selectedSymbol;
    
    if (!searchTerm) {
      return matchesCategory && matchesSymbol;
    }
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    if (searchType === 'name') {
      return formula.name.toLowerCase().includes(lowerSearchTerm) && matchesCategory && matchesSymbol;
    } else if (searchType === 'symbol') {
      return formula.symbol.toLowerCase().includes(lowerSearchTerm) && matchesCategory && matchesSymbol;
    } else if (searchType === 'latex') {
      return formula.latex.toLowerCase().includes(lowerSearchTerm) && matchesCategory && matchesSymbol;
    } else {
      // 全字段搜索
      return (
        formula.name.toLowerCase().includes(lowerSearchTerm) ||
        formula.description.toLowerCase().includes(lowerSearchTerm) ||
        formula.latex.toLowerCase().includes(lowerSearchTerm) ||
        formula.symbol.toLowerCase().includes(lowerSearchTerm) ||
        formula.tags.some(tag => tag.toLowerCase().includes(lowerSearchTerm))
      ) && matchesCategory && matchesSymbol;
    }
  });

  // 复制公式到剪贴板
  const copyFormula = async (formula) => {
    try {
      // 在实际应用中，应该使用Clipboard API
      // await Clipboard.setString(formula.latex);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2000);
      
      // 通知父组件添加到笔记（在实际应用中）
      if (navigation.getParam('onAddToNote')) {
        navigation.getParam('onAddToNote')(formula.latex);
      }
    } catch (error) {
      Alert.alert('复制失败', '无法复制公式，请稍后再试');
    }
  };

  // 添加新公式
  const addNewFormula = async () => {
    if (!newFormula.name.trim() || !newFormula.latex.trim()) {
      Alert.alert('提示', '请输入公式名称和LaTeX代码');
      return;
    }
    
    try {
      const updatedFormulas = [
        ...formulas,
        {
          ...newFormula,
          id: Date.now().toString(),
          tags: newFormula.tags.filter(tag => tag.trim())
        }
      ];
      
      setFormulas(updatedFormulas);
      extractSymbols(updatedFormulas);
      await saveFormulas(updatedFormulas);
      
      // 重置表单
      setNewFormula({
        name: '',
        latex: '',
        description: '',
        category: '其他',
        symbol: '',
        tags: []
      });
      setShowAddForm(false);
      
      Alert.alert('成功', '公式已添加');
    } catch (error) {
      console.error('添加公式失败:', error);
      Alert.alert('添加失败', '无法添加公式，请稍后再试');
    }
  };

  // 删除公式
  const deleteFormula = async (formulaId) => {
    try {
      const updatedFormulas = formulas.filter(formula => formula.id !== formulaId);
      setFormulas(updatedFormulas);
      extractSymbols(updatedFormulas);
      await saveFormulas(updatedFormulas);
      setShowDeleteConfirm(false);
      setFormulaToDelete(null);
    } catch (error) {
      console.error('删除公式失败:', error);
      Alert.alert('删除失败', '无法删除公式，请稍后再试');
    }
  };

  // 显示删除确认对话框
  const confirmDelete = (formula) => {
    setFormulaToDelete(formula);
    setShowDeleteConfirm(true);
  };

  // 渲染公式卡片
  const renderFormulaCard = (formula) => {
    return (
      <TouchableOpacity 
        style={[styles.formulaCard, { backgroundColor: theme.colors.surface }]}
        onPress={() => copyFormula(formula)}
        activeOpacity={0.7}
      >
        <View style={styles.formulaHeader}>
          <Text style={[styles.formulaName, { color: theme.colors.text }]} numberOfLines={1}>
            {formula.name}
          </Text>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => confirmDelete(formula)}
          >
            <FontAwesome name="trash" size={16} color="#e74c3c" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.formulaLatexContainer}>
          <Text style={[styles.formulaLatex, { color: theme.colors.primary }]}>
            {formula.latex}
          </Text>
        </View>
        
        {formula.symbol && (
          <View style={styles.formulaSymbolContainer}>
            <View style={[styles.symbolBadge, { backgroundColor: theme.colors.primary + '10' }]}>
              <Text style={[styles.symbolText, { color: theme.colors.primary }]}>{formula.symbol}</Text>
            </View>
            <View style={[styles.categoryBadge, { backgroundColor: '#3498db10' }]}>
              <Text style={[styles.categoryText, { color: '#3498db' }]}>{formula.category}</Text>
            </View>
          </View>
        )}
        
        {formula.description && (
          <Text style={[styles.formulaDescription, { color: theme.colors.text + '80' }]} numberOfLines={2}>
            {formula.description}
          </Text>
        )}
        
        {formula.tags && formula.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {formula.tags.map((tag, index) => (
              <View key={index} style={[styles.tag, { backgroundColor: '#95a5a610' }]}>
                <Text style={[styles.tagText, { color: '#7f8c8d' }]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // 渲染搜索选项
  const renderSearchOptions = () => {
    return (
      <View style={styles.searchOptions}>
        <TouchableOpacity 
          style={[styles.searchTypeButton, searchType === 'all' && styles.searchTypeButtonActive]}
          onPress={() => setSearchType('all')}
        >
          <Text style={[styles.searchTypeText, searchType === 'all' && styles.searchTypeTextActive]}>全部</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.searchTypeButton, searchType === 'name' && styles.searchTypeButtonActive]}
          onPress={() => setSearchType('name')}
        >
          <Text style={[styles.searchTypeText, searchType === 'name' && styles.searchTypeTextActive]}>名称</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.searchTypeButton, searchType === 'symbol' && styles.searchTypeButtonActive]}
          onPress={() => setSearchType('symbol')}
        >
          <Text style={[styles.searchTypeText, searchType === 'symbol' && styles.searchTypeTextActive]}>符号</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.searchTypeButton, searchType === 'latex' && styles.searchTypeButtonActive]}
          onPress={() => setSearchType('latex')}
        >
          <Text style={[styles.searchTypeText, searchType === 'latex' && styles.searchTypeTextActive]}>LaTeX</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 渲染添加公式表单
  const renderAddForm = () => {
    return (
      <View style={[styles.addFormContainer, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.addFormTitle, { color: theme.colors.text }]}>添加新公式</Text>
        
        <TextInput
          style={[styles.formInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
          placeholder="公式名称"
          placeholderTextColor={theme.colors.text + '60'}
          value={newFormula.name}
          onChangeText={(text) => setNewFormula({...newFormula, name: text})}
        />
        
        <TextInput
          style={[styles.formInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
          placeholder="LaTeX代码"
          placeholderTextColor={theme.colors.text + '60'}
          value={newFormula.latex}
          onChangeText={(text) => setNewFormula({...newFormula, latex: text})}
        />
        
        <TextInput
          style={[styles.formInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
          placeholder="简短描述"
          placeholderTextColor={theme.colors.text + '60'}
          value={newFormula.description}
          onChangeText={(text) => setNewFormula({...newFormula, description: text})}
        />
        
        <View style={styles.formRow}>
          <TouchableOpacity 
            style={[styles.categorySelector, { borderColor: theme.colors.text + '30' }]}
            onPress={() => {
              // 在实际应用中，这里应该显示一个选择器
              // 简化版：循环切换分类
              const currentIndex = categories.indexOf(newFormula.category);
              const nextIndex = (currentIndex + 1) % categories.length;
              const nextCategory = categories[nextIndex === 0 ? 6 : nextIndex]; // 跳过'全部'
              setNewFormula({...newFormula, category: nextCategory});
            }}
          >
            <Text style={[styles.categorySelectorText, { color: theme.colors.text }]}>{newFormula.category}</Text>
            <FontAwesome name="chevron-down" size={14} color={theme.colors.text + '60'} />
          </TouchableOpacity>
          
          <TextInput
            style={[styles.symbolInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
            placeholder="符号"
            placeholderTextColor={theme.colors.text + '60'}
            value={newFormula.symbol}
            onChangeText={(text) => setNewFormula({...newFormula, symbol: text})}
          />
        </View>
        
        <TextInput
          style={[styles.formInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
          placeholder="标签（用逗号分隔）"
          placeholderTextColor={theme.colors.text + '60'}
          value={newFormula.tags.join(', ')}
          onChangeText={(text) => setNewFormula({
            ...newFormula, 
            tags: text.split(',').map(tag => tag.trim())
          })}
        />
        
        <View style={styles.formButtons}>
          <TouchableOpacity 
            style={[styles.cancelButton, { backgroundColor: '#e74c3c' }]}
            onPress={() => {
              setShowAddForm(false);
              setNewFormula({
                name: '',
                latex: '',
                description: '',
                category: '其他',
                symbol: '',
                tags: []
              });
            }}
          >
            <Text style={styles.buttonText}>取消</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
            onPress={addNewFormula}
          >
            <Text style={styles.buttonText}>保存</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>常用公式</Text>
        <TouchableOpacity onPress={() => setShowAddForm(!showAddForm)}>
          <FontAwesome name={showAddForm ? "times" : "plus"} size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* 添加公式表单 */}
      {showAddForm && (
        <View style={styles.addFormWrapper}>
          {renderAddForm()}
        </View>
      )}

      {/* 搜索区域 */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <FontAwesome name="search" size={16} color={theme.colors.text + '60'} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="搜索公式..."
            placeholderTextColor={theme.colors.text + '60'}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          {searchTerm && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <FontAwesome name="times-circle" size={16} color={theme.colors.text + '60'} />
            </TouchableOpacity>
          )}
        </View>
        
        {renderSearchOptions()}
      </View>

      {/* 筛选器 */}
      <View style={styles.filtersContainer}>
        {/* 学科分类 */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoryFilter}
          contentContainerStyle={styles.filterContent}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterButton,
                selectedCategory === category ? 
                [styles.filterButtonActive, { backgroundColor: theme.colors.primary }] : null
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text 
                style={[
                  styles.filterButtonText,
                  selectedCategory === category ? styles.filterButtonTextActive : null
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {/* 符号分类 */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.symbolFilter}
          contentContainerStyle={styles.filterContent}
        >
          {symbols.map((symbol) => (
            <TouchableOpacity
              key={symbol}
              style={[
                styles.filterButton,
                selectedSymbol === symbol ? 
                [styles.filterButtonActive, { backgroundColor: theme.colors.primary }] : null
              ]}
              onPress={() => setSelectedSymbol(symbol)}
            >
              <Text 
                style={[
                  styles.filterButtonText,
                  selectedSymbol === symbol ? styles.filterButtonTextActive : null
                ]}
              >
                {symbol}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 公式列表 */}
      <ScrollView 
        style={styles.formulasList}
        contentContainerStyle={styles.formulasListContent}
        showsVerticalScrollIndicator={true}
      >
        {filteredFormulas.length > 0 ? (
          filteredFormulas.map((formula) => (
            <View key={formula.id} style={styles.formulaItem}>
              {renderFormulaCard(formula)}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <FontAwesome name="book" size={64} color={theme.colors.text + '30'} />
            <Text style={[styles.emptyStateText, { color: theme.colors.text + '60' }]}>
              没有找到匹配的公式
            </Text>
            {!showAddForm && (
              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => setShowAddForm(true)}
              >
                <Text style={styles.buttonText}>添加公式</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      {/* 删除确认对话框 */}
      {showDeleteConfirm && formulaToDelete && (
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmDialog, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.confirmTitle, { color: theme.colors.text }]}>确认删除</Text>
            <Text style={[styles.confirmMessage, { color: theme.colors.text }]}>
              确定要删除公式 "{formulaToDelete.name}" 吗？
            </Text>
            <View style={styles.confirmButtons}>
              <TouchableOpacity 
                style={[styles.cancelButton, { backgroundColor: '#7f8c8d' }]}
                onPress={() => {
                  setShowDeleteConfirm(false);
                  setFormulaToDelete(null);
                }}
              >
                <Text style={styles.buttonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.deleteConfirmButton, { backgroundColor: '#e74c3c' }]}
                onPress={() => deleteFormula(formulaToDelete.id)}
              >
                <Text style={styles.buttonText}>删除</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 复制提示 */}
      {showCopiedToast && (
        <View style={[styles.toast, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.toastText}>公式已复制到剪贴板</Text>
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
  toolbarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  addFormWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.text + '10',
  },
  addFormContainer: {
    padding: 16,
  },
  addFormTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  formInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: theme.colors.background,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  categorySelector: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    marginRight: 8,
  },
  categorySelectorText: {
    fontSize: 16,
  },
  symbolInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: theme.colors.background,
    marginLeft: 8,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 12,
  },
  saveButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.text + '10',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.background,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.text + '20',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
    fontSize: 16,
  },
  searchOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  searchTypeButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  searchTypeButtonActive: {
    backgroundColor: theme.colors.primary + '20',
  },
  searchTypeText: {
    fontSize: 14,
  },
  searchTypeTextActive: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  filtersContainer: {
    marginBottom: 16,
  },
  categoryFilter: {
    marginTop: 12,
    marginBottom: 8,
  },
  symbolFilter: {
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
  },
  filterButtonText: {
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  formulasList: {
    flex: 1,
  },
  formulasListContent: {
    padding: 16,
    paddingBottom: 32,
  },
  formulaItem: {
    marginBottom: 16,
  },
  formulaCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
  },
  formulaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formulaName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  formulaLatexContainer: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
  },
  formulaLatex: {
    fontSize: 16,
    textAlign: 'center',
  },
  formulaSymbolContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  symbolBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  symbolText: {
    fontSize: 14,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 14,
  },
  formulaDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyStateText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  addButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  confirmDialog: {
    width: '80%',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  confirmMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deleteConfirmButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  toast: {
    position: 'absolute',
    bottom: 80,
    left: '50%',
    marginLeft: -120,
    width: 240,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SavedFormulasScreen;