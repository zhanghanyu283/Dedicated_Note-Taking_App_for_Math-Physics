import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import themeService from '../services/ThemeService';

// 公式显示组件
const FormulaDisplay = ({ 
  formula, 
  size = 'medium', 
  inline = false, 
  onLongPress, 
  onCopyPress, 
  showCopyButton = true,
  error = false,
  highlight = false,
  containerStyle
}) => {
  // 获取当前主题
  const theme = themeService.getCurrentTheme();
  const themeColors = theme.colors;

  // 状态管理
  const [isCopied, setIsCopied] = useState(false);

  // 引用
  const formulaRef = useRef(null);

  // 处理长按事件
  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress(formula);
    }
  };

  // 处理复制事件
  const handleCopyPress = async () => {
    try {
      if (Platform.OS === 'ios') {
        // iOS平台使用Clipboard API
        // 这里简化处理，实际应用中应该使用@react-native-clipboard/clipboard
        console.log('复制公式到剪贴板:', formula);
      } else {
        // Android平台
        console.log('复制公式到剪贴板:', formula);
      }
      
      // 显示复制成功状态
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      
      if (onCopyPress) {
        onCopyPress(formula);
      }
    } catch (error) {
      console.error('复制公式失败:', error);
    }
  };

  // 获取字体大小
  const getFontSize = () => {
    switch (size) {
      case 'small':
        return 14;
      case 'large':
        return 20;
      default: // medium
        return 16;
    }
  };

  // 获取容器样式
  const getContainerStyle = () => {
    const baseStyle = [
      styles.container,
      {
        backgroundColor: error 
          ? themeColors.error + '10' 
          : highlight 
            ? themeColors.primary + '10' 
            : themeColors.surface,
        borderColor: error 
          ? themeColors.error 
          : highlight 
            ? themeColors.primary 
            : themeColors.border,
      },
      containerStyle
    ];

    if (inline) {
      baseStyle.push(styles.inlineContainer);
    }

    return baseStyle;
  };

  return (
    <View style={getContainerStyle()} ref={formulaRef}>
      <Text 
        style={[
          styles.formula,
          {
            color: themeColors.text,
            fontSize: getFontSize()
          }
        ]}
        onLongPress={handleLongPress}
      >
        {formula}
      </Text>
      
      {showCopyButton && (
        <TouchableOpacity 
          style={[styles.copyButton, { backgroundColor: themeColors.primary + '20' }]}
          onPress={handleCopyPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name={Platform.OS === 'ios' ? 'ios-copy' : 'md-copy'}
            size={14}
            color={themeColors.primary}
          />
        </TouchableOpacity>
      )}
      
      {isCopied && (
        <View style={[styles.copiedIndicator, { backgroundColor: themeColors.success }]}>
          <Text style={styles.copiedText}>已复制</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  inlineContainer: {
    display: 'inline-flex',
    marginHorizontal: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginVertical: 0,
  },
  formula: {
    fontFamily: 'Cambria Math, Times New Roman, serif',
    textAlign: 'center',
  },
  copyButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    padding: 4,
    borderRadius: 4,
  },
  copiedIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  copiedText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '500',
  },
});

export default FormulaDisplay;