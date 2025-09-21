import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import themeService from '../services/ThemeService';

// 数学键盘组件
const MathKeyboard = ({ 
  onSymbolPress, 
  onDeletePress, 
  onClearPress,
  onSubmitPress,
  showSubmit = false,
  showClear = true
}) => {
  // 获取当前主题
  const theme = themeService.getCurrentTheme();
  const themeColors = theme.colors;

  // 状态管理
  const [activeTab, setActiveTab] = useState('symbols');

  // 符号分类
  const symbolCategories = {
    symbols: [
      ['+', '-', '×', '÷'],
      ['=', '≠', '<', '>'],
      ['≤', '≥', '±', '∓'],
      ['∑', '∏', '∫', '∮'],
      ['√', '∛', '∜', '\u03C0'] // π
    ],
    functions: [
      ['sin', 'cos', 'tan', 'cot'],
      ['sec', 'csc', 'sinh', 'cosh'],
      ['tanh', 'log', 'ln', 'exp'],
      ['abs', 'floor', 'ceil', 'round'],
      ['lim', 'arg', 'det', 'mod']
    ],
    greek: [
      ['α', 'β', 'γ', 'δ'],
      ['ε', 'ζ', 'η', 'θ'],
      ['ι', 'κ', 'λ', 'μ'],
      ['ν', 'ξ', 'π', 'ρ'],
      ['σ', 'τ', 'υ', 'φ']
    ],
    advanced: [
      ['∂', '∇', 'Δ', '∂'],
      ['∈', '∉', '⊂', '⊃'],
      ['∪', '∩', '∅', '∞'],
      ['ℝ', 'ℤ', 'ℕ', 'ℚ'],
      ['ℂ', '⊥', '⊤', '¬']
    ],
  };

  // 键盘标签
  const keyboardTabs = [
    { id: 'symbols', label: '符号', icon: 'calculator' },
    { id: 'functions', label: '函数', icon: 'trending-up' },
    { id: 'greek', label: '希腊字母', icon: 'aperture' },
    { id: 'advanced', label: '高级', icon: 'cube' },
  ];

  // 处理符号点击
  const handleSymbolPress = (symbol) => {
    if (onSymbolPress) {
      onSymbolPress(symbol);
    }
  };

  // 处理删除点击
  const handleDeletePress = () => {
    if (onDeletePress) {
      onDeletePress();
    }
  };

  // 处理清空点击
  const handleClearPress = () => {
    if (onClearPress) {
      onClearPress();
    }
  };

  // 处理提交点击
  const handleSubmitPress = () => {
    if (onSubmitPress) {
      onSubmitPress();
    }
  };

  // 渲染符号按键
  const renderSymbolButton = (symbol) => (
    <TouchableOpacity
      key={symbol}
      style={[styles.symbolButton, { backgroundColor: themeColors.surface }]}
      onPress={() => handleSymbolPress(symbol)}
      activeOpacity={0.7}
    >
      <Text style={[styles.symbolText, { color: themeColors.text }]}>
        {symbol}
      </Text>
    </TouchableOpacity>
  );

  // 渲染特殊功能按键
  const renderFunctionButton = (label, icon, onPress, isPrimary = false) => (
    <TouchableOpacity
      style={[
        styles.functionButton,
        isPrimary ? { backgroundColor: themeColors.primary } : { backgroundColor: themeColors.surface },
        icon ? styles.iconButton : null
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon ? (
        <Ionicons
          name={Platform.OS === 'ios' ? `ios-${icon}` : `md-${icon}`}
          size={20}
          color={isPrimary ? '#FFFFFF' : themeColors.text}
        />
      ) : (
        <Text 
          style={[
            styles.functionText,
            isPrimary ? { color: '#FFFFFF' } : { color: themeColors.text }
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );

  // 渲染标签页
  const renderTabButton = (tab) => (
    <TouchableOpacity
      key={tab.id}
      style={[
        styles.tabButton,
        activeTab === tab.id ? { backgroundColor: themeColors.primary } : { backgroundColor: themeColors.surface }
      ]}
      onPress={() => setActiveTab(tab.id)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={Platform.OS === 'ios' ? `ios-${tab.icon}` : `md-${tab.icon}`}
        size={16}
        color={activeTab === tab.id ? '#FFFFFF' : themeColors.text}
      />
      <Text 
        style={[
          styles.tabText,
          activeTab === tab.id ? { color: '#FFFFFF' } : { color: themeColors.text }
        ]}
      >
        {tab.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* 标签栏 */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
        contentContainerStyle={styles.tabContentContainer}
      >
        {keyboardTabs.map(renderTabButton)}
      </ScrollView>

      {/* 符号键盘区域 */}
      <View style={styles.keyboardContainer}>
        {symbolCategories[activeTab].map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keyboardRow}>
            {row.map(renderSymbolButton)}
          </View>
        ))}

        {/* 功能键区域 */}
        <View style={styles.functionRow}>
          {showClear && renderFunctionButton('清空', null, handleClearPress)}
          {renderFunctionButton('删除', 'backspace', handleDeletePress)}
          {showSubmit && renderFunctionButton('确定', 'checkmark', handleSubmitPress, true)}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tabContentContainer: {
    paddingHorizontal: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    marginTop: 8,
    marginBottom: 4,
  },
  tabText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  keyboardContainer: {
    padding: 8,
  },
  keyboardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  symbolButton: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  symbolText: {
    fontSize: 18,
    fontWeight: '500',
  },
  functionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  functionButton: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  functionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  iconButton: {
    // 特定样式用于图标按钮
  },
});

export default MathKeyboard;