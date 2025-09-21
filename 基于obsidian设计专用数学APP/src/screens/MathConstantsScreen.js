import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  TextInput,
  Platform,
  Alert
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome, MaterialIcons, Ionicons } from '@expo/vector-icons';
import Clipboard from '@react-native-community/clipboard';

// 导入数学常数服务
import mathConstantsService from '../services/MathConstantsService';

const MathConstantsScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  
  // 状态管理
  const [activeTab, setActiveTab] = useState('constants'); // constants 或 converters
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConverter, setSelectedConverter] = useState('angle');
  const [fromUnit, setFromUnit] = useState('度 (°)');
  const [toUnit, setToUnit] = useState('弧度 (rad)');
  const [inputValue, setInputValue] = useState('');
  const [resultValue, setResultValue] = useState('');
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [constants, setConstants] = useState([]);
  const [categories, setCategories] = useState(['全部']);
  const [unitConverters, setUnitConverters] = useState([]);
  
  // 初始化数据
  useEffect(() => {
    // 获取所有数学常数
    const allConstants = mathConstantsService.getAllConstants();
    setConstants(allConstants);
    
    // 获取所有分类
    const allCategories = mathConstantsService.getAllCategories();
    setCategories(['全部', ...allCategories]);
    
    // 获取单位换算器配置
    const converters = [
      {
        id: 'angle',
        name: '角度/弧度',
        fromUnits: ['度 (°)', '弧度 (rad)'],
        toUnits: ['度 (°)', '弧度 (rad)'],
        convert: (value, fromUnit, toUnit) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return '';
          
          if (fromUnit === '度 (°)' && toUnit === '弧度 (rad)') {
            return (numValue * Math.PI / 180).toString();
          } else if (fromUnit === '弧度 (rad)' && toUnit === '度 (°)') {
            return (numValue * 180 / Math.PI).toString();
          }
          return value;
        }
      },
      {
        id: 'length',
        name: '长度',
        fromUnits: ['米 (m)', '厘米 (cm)', '毫米 (mm)', '千米 (km)', '英寸 (in)', '英尺 (ft)', '码 (yd)', '英里 (mi)'],
        toUnits: ['米 (m)', '厘米 (cm)', '毫米 (mm)', '千米 (km)', '英寸 (in)', '英尺 (ft)', '码 (yd)', '英里 (mi)'],
        convert: (value, fromUnit, toUnit) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return '';
          
          // 转换为米
          let meters = 0;
          switch (fromUnit) {
            case '米 (m)': meters = numValue; break;
            case '厘米 (cm)': meters = numValue / 100; break;
            case '毫米 (mm)': meters = numValue / 1000; break;
            case '千米 (km)': meters = numValue * 1000; break;
            case '英寸 (in)': meters = numValue * 0.0254; break;
            case '英尺 (ft)': meters = numValue * 0.3048; break;
            case '码 (yd)': meters = numValue * 0.9144; break;
            case '英里 (mi)': meters = numValue * 1609.344; break;
          }
          
          // 从米转换为目标单位
          let result = 0;
          switch (toUnit) {
            case '米 (m)': result = meters; break;
            case '厘米 (cm)': result = meters * 100; break;
            case '毫米 (mm)': result = meters * 1000; break;
            case '千米 (km)': result = meters / 1000; break;
            case '英寸 (in)': result = meters / 0.0254; break;
            case '英尺 (ft)': result = meters / 0.3048; break;
            case '码 (yd)': result = meters / 0.9144; break;
            case '英里 (mi)': result = meters / 1609.344; break;
          }
          
          return result.toString();
        }
      },
      {
        id: 'area',
        name: '面积',
        fromUnits: ['平方米 (m²)', '平方厘米 (cm²)', '平方毫米 (mm²)', '平方千米 (km²)', '公顷 (ha)', '平方英寸 (in²)', '平方英尺 (ft²)', '平方码 (yd²)', '英亩 (acre)', '平方英里 (mi²)'],
        toUnits: ['平方米 (m²)', '平方厘米 (cm²)', '平方毫米 (mm²)', '平方千米 (km²)', '公顷 (ha)', '平方英寸 (in²)', '平方英尺 (ft²)', '平方码 (yd²)', '英亩 (acre)', '平方英里 (mi²)'],
        convert: (value, fromUnit, toUnit) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return '';
          
          // 转换为平方米
          let squareMeters = 0;
          switch (fromUnit) {
            case '平方米 (m²)': squareMeters = numValue; break;
            case '平方厘米 (cm²)': squareMeters = numValue / 10000; break;
            case '平方毫米 (mm²)': squareMeters = numValue / 1000000; break;
            case '平方千米 (km²)': squareMeters = numValue * 1000000; break;
            case '公顷 (ha)': squareMeters = numValue * 10000; break;
            case '平方英寸 (in²)': squareMeters = numValue * 0.00064516; break;
            case '平方英尺 (ft²)': squareMeters = numValue * 0.092903; break;
            case '平方码 (yd²)': squareMeters = numValue * 0.836127; break;
            case '英亩 (acre)': squareMeters = numValue * 4046.86; break;
            case '平方英里 (mi²)': squareMeters = numValue * 2589988.11; break;
          }
          
          // 从平方米转换为目标单位
          let result = 0;
          switch (toUnit) {
            case '平方米 (m²)': result = squareMeters; break;
            case '平方厘米 (cm²)': result = squareMeters * 10000; break;
            case '平方毫米 (mm²)': result = squareMeters * 1000000; break;
            case '平方千米 (km²)': result = squareMeters / 1000000; break;
            case '公顷 (ha)': result = squareMeters / 10000; break;
            case '平方英寸 (in²)': result = squareMeters / 0.00064516; break;
            case '平方英尺 (ft²)': result = squareMeters / 0.092903; break;
            case '平方码 (yd²)': result = squareMeters / 0.836127; break;
            case '英亩 (acre)': result = squareMeters / 4046.86; break;
            case '平方英里 (mi²)': result = squareMeters / 2589988.11; break;
          }
          
          return result.toString();
        }
      },
      {
        id: 'volume',
        name: '体积',
        fromUnits: ['立方米 (m³)', '立方厘米 (cm³)', '升 (L)', '毫升 (mL)', '加仑 (gal)', '立方英寸 (in³)', '立方英尺 (ft³)'],
        toUnits: ['立方米 (m³)', '立方厘米 (cm³)', '升 (L)', '毫升 (mL)', '加仑 (gal)', '立方英寸 (in³)', '立方英尺 (ft³)'],
        convert: (value, fromUnit, toUnit) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return '';
          
          // 转换为立方米
          let cubicMeters = 0;
          switch (fromUnit) {
            case '立方米 (m³)': cubicMeters = numValue; break;
            case '立方厘米 (cm³)': cubicMeters = numValue / 1000000; break;
            case '升 (L)': cubicMeters = numValue / 1000; break;
            case '毫升 (mL)': cubicMeters = numValue / 1000000; break;
            case '加仑 (gal)': cubicMeters = numValue * 0.00378541; break;
            case '立方英寸 (in³)': cubicMeters = numValue * 0.0000163871; break;
            case '立方英尺 (ft³)': cubicMeters = numValue * 0.0283168; break;
          }
          
          // 从立方米转换为目标单位
          let result = 0;
          switch (toUnit) {
            case '立方米 (m³)': result = cubicMeters; break;
            case '立方厘米 (cm³)': result = cubicMeters * 1000000; break;
            case '升 (L)': result = cubicMeters * 1000; break;
            case '毫升 (mL)': result = cubicMeters * 1000000; break;
            case '加仑 (gal)': result = cubicMeters / 0.00378541; break;
            case '立方英寸 (in³)': result = cubicMeters / 0.0000163871; break;
            case '立方英尺 (ft³)': result = cubicMeters / 0.0283168; break;
          }
          
          return result.toString();
        }
      },
      {
        id: 'weight',
        name: '重量',
        fromUnits: ['千克 (kg)', '克 (g)', '毫克 (mg)', '吨 (t)', '磅 (lb)', '盎司 (oz)'],
        toUnits: ['千克 (kg)', '克 (g)', '毫克 (mg)', '吨 (t)', '磅 (lb)', '盎司 (oz)'],
        convert: (value, fromUnit, toUnit) => {
          const numValue = parseFloat(value);
          if (isNaN(numValue)) return '';
          
          // 转换为千克
          let kilograms = 0;
          switch (fromUnit) {
            case '千克 (kg)': kilograms = numValue; break;
            case '克 (g)': kilograms = numValue / 1000; break;
            case '毫克 (mg)': kilograms = numValue / 1000000; break;
            case '吨 (t)': kilograms = numValue * 1000; break;
            case '磅 (lb)': kilograms = numValue * 0.453592; break;
            case '盎司 (oz)': kilograms = numValue * 0.0283495; break;
          }
          
          // 从千克转换为目标单位
          let result = 0;
          switch (toUnit) {
            case '千克 (kg)': result = kilograms; break;
            case '克 (g)': result = kilograms * 1000; break;
            case '毫克 (mg)': result = kilograms * 1000000; break;
            case '吨 (t)': result = kilograms / 1000; break;
            case '磅 (lb)': result = kilograms / 0.453592; break;
            case '盎司 (oz)': result = kilograms / 0.0283495; break;
          }
          
          return result.toString();
        }
      }
    ];
    
    setUnitConverters(converters);
  }, []);
  
  // 当前转换器配置
  const currentConverter = unitConverters.find(conv => conv.id === selectedConverter);

  // 过滤和搜索逻辑
  const filteredConstants = constants.filter(constant => {
    const matchesCategory = selectedCategory === '全部' || constant.category === selectedCategory;
    const matchesSearch = searchTerm === '' || 
                         constant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         constant.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         constant.value.toString().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  // 处理单位转换
  useEffect(() => {
    if (currentConverter && inputValue) {
      const result = currentConverter.convert(inputValue, fromUnit, toUnit);
      setResultValue(result);
    } else {
      setResultValue('');
    }
  }, [currentConverter, inputValue, fromUnit, toUnit]);

  // 复制常数到剪贴板
  const copyConstant = async (constant) => {
    try {
      await Clipboard.setString(constant.value.toString());
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2000);
    } catch (error) {
      Alert.alert('复制失败', '无法复制常数，请稍后再试');
    }
  };

  // 复制LaTeX表示
  const handleCopyLatex = async (constant) => {
    try {
      const latexString = mathConstantsService.getConstantLatex(constant.id);
      await Clipboard.setString(latexString);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2000);
    } catch (error) {
      Alert.alert('复制失败', '无法复制LaTeX表示，请稍后再试');
    }
  };

  // 复制转换结果
  const copyResult = async () => {
    try {
      await Clipboard.setString(resultValue);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2000);
    } catch (error) {
      Alert.alert('复制失败', '无法复制结果，请稍后再试');
    }
  };

  // 切换单位顺序
  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setInputValue(resultValue);
  };

  // 切换转换器类型
  const handleConverterChange = (converterId) => {
    const converter = unitConverters.find(conv => conv.id === converterId);
    if (converter) {
      setSelectedConverter(converterId);
      setFromUnit(converter.fromUnits[0]);
      setToUnit(converter.fromUnits.length > 1 ? converter.fromUnits[1] : converter.fromUnits[0]);
      setInputValue('');
      setResultValue('');
    }
  };

  // 渲染常数卡片
  const renderConstantCard = (constant) => {
    return (
      <TouchableOpacity 
        style={[styles.constantCard, { backgroundColor: theme.colors.surface }]}
        onPress={() => copyConstant(constant)}
        activeOpacity={0.7}
      >
        <View style={styles.constantHeader}>
          <Text style={[styles.constantSymbol, { color: theme.colors.primary }]}>
            {mathConstantsService.getConstantLatex(constant.id)}
          </Text>
          <View style={styles.constantCategoryBadge}>
            <Text style={styles.constantCategoryText}>{constant.category}</Text>
          </View>
        </View>
        <Text style={[styles.constantName, { color: theme.colors.text }]}>
          {constant.name}
        </Text>
        <View style={styles.constantValueContainer}>
          <Text style={[styles.constantValue, { color: theme.colors.text }]}>
            {constant.value}{constant.unit ? ` ${constant.unit}` : ''}
          </Text>
          <TouchableOpacity 
            style={styles.copyButton}
            onPress={() => copyConstant(constant)}
          >
            <FontAwesome name="copy" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.constantDescription, { color: theme.colors.text + '80' }]}>
          {constant.description}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>数学工具</Text>
        <View style={styles.toolbarRight} />
      </View>

      {/* 标签页选择器 */}
      <View style={styles.tabSelector}>
        <TouchableOpacity 
          style={[
            styles.tabButton,
            activeTab === 'constants' ? [styles.tabButtonActive, { backgroundColor: theme.colors.primary }] : null
          ]}
          onPress={() => setActiveTab('constants')}
        >
          <Text 
            style={[
              styles.tabButtonText,
              activeTab === 'constants' ? styles.tabButtonTextActive : null
            ]}
          >
            数学常数
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.tabButton,
            activeTab === 'converters' ? [styles.tabButtonActive, { backgroundColor: theme.colors.primary }] : null
          ]}
          onPress={() => setActiveTab('converters')}
        >
          <Text 
            style={[
              styles.tabButtonText,
              activeTab === 'converters' ? styles.tabButtonTextActive : null
            ]}
          >
            单位换算
          </Text>
        </TouchableOpacity>
      </View>

      {/* 内容区域 */}
      <ScrollView style={styles.contentContainer}>
        {activeTab === 'constants' ? (
          <View>
            {/* 搜索框 */}
            <View style={styles.searchContainer}>
              <FontAwesome name="search" size={16} color={theme.colors.text + '60'} />
              <TextInput
                style={[styles.searchInput, { color: theme.colors.text }]}
                placeholder="搜索常数..."
                placeholderTextColor={theme.colors.text + '60'}
                value={searchTerm}
                onChangeText={setSearchTerm}
              />
            </View>

            {/* 分类选择器 */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoryContainer}
              contentContainerStyle={styles.categoryContent}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category ? 
                    [styles.categoryButtonActive, { backgroundColor: theme.colors.primary }] : null
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text 
                    style={[
                      styles.categoryButtonText,
                      selectedCategory === category ? styles.categoryButtonTextActive : null
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 常数列表 */}
            <View style={styles.constantsGrid}>
              {filteredConstants.map((constant) => (
                <View key={constant.id} style={styles.constantGridItem}>
                  {renderConstantCard(constant)}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View>
            {/* 单位换算器选择 */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.converterTypeContainer}
              contentContainerStyle={styles.converterTypeContent}
            >
              {unitConverters.map((converter) => (
                <TouchableOpacity
                  key={converter.id}
                  style={[
                    styles.converterTypeButton,
                    selectedConverter === converter.id ? 
                    [styles.converterTypeButtonActive, { backgroundColor: theme.colors.primary }] : null
                  ]}
                  onPress={() => handleConverterChange(converter.id)}
                >
                  <Text 
                    style={[
                      styles.converterTypeButtonText,
                      selectedConverter === converter.id ? styles.converterTypeButtonTextActive : null
                    ]}
                  >
                    {converter.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* 换算器主体 */}
            <View style={[styles.converterContainer, { backgroundColor: theme.colors.surface }]}>
              {/* 输入部分 */}
              <View style={styles.converterInputSection}>
                <View style={styles.unitSelectorContainer}>
                  <TouchableOpacity 
                    style={[styles.unitSelector, { borderColor: theme.colors.text + '30' }]}
                    onPress={() => {
                      // 在实际应用中，这里应该显示一个选择器
                      // 简化版：循环切换单位
                      if (currentConverter) {
                        const currentIndex = currentConverter.fromUnits.indexOf(fromUnit);
                        const nextIndex = (currentIndex + 1) % currentConverter.fromUnits.length;
                        setFromUnit(currentConverter.fromUnits[nextIndex]);
                      }
                    }}
                  >
                    <Text style={[styles.unitSelectorText, { color: theme.colors.text }]}>{fromUnit}</Text>
                    <FontAwesome name="chevron-down" size={14} color={theme.colors.text + '60'} />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.swapButton}
                    onPress={swapUnits}
                  >
                    <FontAwesome name="exchange" size={20} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>
                
                <TextInput
                  style={[styles.converterInput, { color: theme.colors.text, borderColor: theme.colors.text + '30' }]}
                  placeholder="输入数值"
                  placeholderTextColor={theme.colors.text + '60'}
                  keyboardType="numeric"
                  value={inputValue}
                  onChangeText={setInputValue}
                />
              </View>

              {/* 结果部分 */}
              <View style={styles.converterResultSection}>
                <TouchableOpacity 
                  style={[styles.unitSelector, { borderColor: theme.colors.text + '30' }]}
                  onPress={() => {
                    // 在实际应用中，这里应该显示一个选择器
                    // 简化版：循环切换单位
                    if (currentConverter) {
                      const currentIndex = currentConverter.toUnits.indexOf(toUnit);
                      const nextIndex = (currentIndex + 1) % currentConverter.toUnits.length;
                      setToUnit(currentConverter.toUnits[nextIndex]);
                    }
                  }}
                >
                  <Text style={[styles.unitSelectorText, { color: theme.colors.text }]}>{toUnit}</Text>
                  <FontAwesome name="chevron-down" size={14} color={theme.colors.text + '60'} />
                </TouchableOpacity>
                
                <View style={[styles.converterResult, { borderColor: theme.colors.text + '30' }]}>
                  <Text style={[styles.converterResultText, { color: theme.colors.text }]}>
                    {resultValue || '0'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.copyButton}
                    onPress={copyResult}
                    disabled={!resultValue}
                  >
                    <FontAwesome name="copy" size={16} color={resultValue ? theme.colors.primary : theme.colors.text + '30'} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* 常用换算公式 */}
            <View style={styles.conversionTipsContainer}>
              <Text style={[styles.conversionTipsTitle, { color: theme.colors.text }]}>常用换算关系</Text>
              <View style={styles.conversionTipsGrid}>
                <View style={styles.conversionTip}>1米 = 3.28084英尺</View>
                <View style={styles.conversionTip}>1英寸 = 2.54厘米</View>
                <View style={styles.conversionTip}>1千克 = 2.20462磅</View>
                <View style={styles.conversionTip}>1升 = 0.264172加仑</View>
                <View style={styles.conversionTip}>1公顷 = 2.47105英亩</View>
                <View style={styles.conversionTip}>1弧度 = 57.2958度</View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 复制提示 */}
      {showCopiedToast && (
        <View style={[styles.toast, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.toastText}>已复制到剪贴板</Text>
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
  toolbarRight: {
    width: 20,
  },
  tabSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.text + '10',
  },
  tabButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  tabButtonActive: {
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primary,
  },
  tabButtonText: {
    fontSize: 16,
  },
  tabButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.text + '20',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  categoryContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  categoryContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonActive: {
  },
  categoryButtonText: {
    fontSize: 14,
  },
  categoryButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  constantsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  constantGridItem: {
    width: '100%',
    marginBottom: 16,
  },
  constantCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
  },
  constantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  constantSymbol: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  constantCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.primary + '10',
  },
  constantCategoryText: {
    fontSize: 12,
    color: theme.colors.primary,
  },
  constantName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  constantValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  constantValue: {
    fontSize: 18,
    fontWeight: '500',
  },
  copyButton: {
    padding: 4,
  },
  constantDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  converterTypeContainer: {
    marginTop: 16,
    marginBottom: 16,
  },
  converterTypeContent: {
    paddingHorizontal: 16,
  },
  converterTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  converterTypeButtonActive: {
  },
  converterTypeButtonText: {
    fontSize: 14,
  },
  converterTypeButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  converterContainer: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
    marginBottom: 24,
  },
  converterInputSection: {
    marginBottom: 24,
  },
  unitSelectorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  unitSelector: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
  },
  unitSelectorText: {
    fontSize: 16,
  },
  swapButton: {
    marginLeft: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.primary + '10',
  },
  converterInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 18,
    backgroundColor: theme.colors.background,
  },
  converterResultSection: {
  },
  converterResult: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 18,
    backgroundColor: theme.colors.background,
    marginTop: 12,
  },
  converterResultText: {
    fontSize: 18,
    fontWeight: '500',
  },
  conversionTipsContainer: {
    marginHorizontal: 16,
    marginBottom: 32,
  },
  conversionTipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  conversionTipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  conversionTip: {
    width: '48%',
    padding: 12,
    marginBottom: 8,
    marginRight: '4%',
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.text + '10',
    fontSize: 14,
    color: theme.colors.text,
  },
  toast: {
    position: 'absolute',
    bottom: 80,
    left: '50%',
    marginLeft: -100,
    width: 200,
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

export default MathConstantsScreen;