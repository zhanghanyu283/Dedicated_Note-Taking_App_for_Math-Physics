import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import themeService from '../services/ThemeService';

// 头部组件
const Header = ({ 
  title, 
  showBackButton = false, 
  onBackPress, 
  showThemeToggle = false, 
  onThemeToggle, 
  showSearch = false, 
  onSearchPress,
  showMenu = false,
  onMenuPress,
  rightButtonIcon,
  onRightButtonPress,
  customRightComponent
}) => {
  // 获取当前主题
  const theme = themeService.getCurrentTheme();
  const themeColors = theme.colors;

  // 主题切换处理
  const handleThemeToggle = () => {
    if (onThemeToggle) {
      onThemeToggle();
    } else {
      themeService.cycleTheme();
    }
  };

  return (
    <View style={[styles.header, { backgroundColor: themeColors.background }]}>
      {/* 左侧按钮区域 */}
      <View style={styles.leftSection}>
        {showBackButton && (
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={onBackPress} 
            activeOpacity={0.7}
          >
            <Ionicons 
              name={Platform.OS === 'ios' ? 'ios-arrow-back' : 'md-arrow-back'} 
              size={20} 
              color={themeColors.text} 
            />
          </TouchableOpacity>
        )}
      </View>

      {/* 标题区域 */}
      <View style={styles.titleSection}>
        <Text style={[styles.title, { color: themeColors.text }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {/* 右侧按钮区域 */}
      <View style={styles.rightSection}>
        {showSearch && (
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={onSearchPress} 
            activeOpacity={0.7}
          >
            <Ionicons 
              name={Platform.OS === 'ios' ? 'ios-search' : 'md-search'} 
              size={20} 
              color={themeColors.text} 
            />
          </TouchableOpacity>
        )}

        {showThemeToggle && (
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={handleThemeToggle} 
            activeOpacity={0.7}
          >
            <Ionicons 
              name={themeService.isDarkTheme() 
                ? Platform.OS === 'ios' ? 'ios-sunny' : 'md-sunny' 
                : Platform.OS === 'ios' ? 'ios-moon' : 'md-moon'}
              size={20} 
              color={themeColors.text} 
            />
          </TouchableOpacity>
        )}

        {showMenu && (
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={onMenuPress} 
            activeOpacity={0.7}
          >
            <Ionicons 
              name={Platform.OS === 'ios' ? 'ios-menu' : 'md-menu'} 
              size={20} 
              color={themeColors.text} 
            />
          </TouchableOpacity>
        )}

        {rightButtonIcon && (
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={onRightButtonPress} 
            activeOpacity={0.7}
          >
            <Ionicons 
              name={rightButtonIcon} 
              size={20} 
              color={themeColors.text} 
            />
          </TouchableOpacity>
        )}

        {customRightComponent}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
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
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
});

export default Header;