import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import themeService from '../services/ThemeService';

// 导航抽屉组件
const NavigationDrawer = ({ 
  isOpen, 
  onClose, 
  onNavigate,
  userInfo,
  categories = [],
  tags = []
}) => {
  // 获取当前主题
  const theme = themeService.getCurrentTheme();
  const themeColors = theme.colors;

  // 状态管理
  const [expandedSections, setExpandedSections] = useState({
    categories: false,
    tags: false
  });

  // 切换区块展开状态
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // 处理导航点击
  const handleNavigate = (route) => {
    if (onNavigate) {
      onNavigate(route);
    }
    if (onClose) {
      onClose();
    }
  };

  // 导航项配置
  const navItems = [
    {
      id: 'home',
      label: '首页',
      icon: 'home',
      route: 'Home'
    },
    {
      id: 'newNote',
      label: '新建笔记',
      icon: 'add-circle',
      route: 'NoteDetail'
    },
    {
      id: 'formulaRecognition',
      label: '公式识别',
      icon: 'scan',
      route: 'FormulaRecognition'
    },
    {
      id: 'functionGraph',
      label: '函数图像',
      icon: 'line-chart',
      route: 'FunctionGraph'
    },
    {
      id: 'aiAssistant',
      label: 'AI助手',
      icon: 'bot',
      route: 'AIAssistant'
    },
    {
      id: 'mathConstants',
      label: '数学常数',
      icon: 'calculator',
      route: 'MathConstants'
    },
    {
      id: 'savedFormulas',
      label: '常用公式',
      icon: 'bookmark',
      route: 'SavedFormulas'
    },
    {
      id: 'settings',
      label: '设置',
      icon: 'settings',
      route: 'Settings'
    },
  ];

  // 渲染导航项
  const renderNavItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.navItem, { backgroundColor: themeColors.surface }]}
      onPress={() => handleNavigate(item.route)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={Platform.OS === 'ios' ? `ios-${item.icon}` : `md-${item.icon}`}
        size={20}
        color={themeColors.primary}
        style={styles.navIcon}
      />
      <Text style={[styles.navLabel, { color: themeColors.text }]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  // 渲染分类项
  const renderCategoryItem = (category) => (
    <TouchableOpacity
      key={category}
      style={[styles.subItem, { backgroundColor: themeColors.surface }]}
      onPress={() => handleNavigate({ route: 'Home', params: { category } })}
      activeOpacity={0.7}
    >
      <Text style={[styles.subLabel, { color: themeColors.textSecondary }]}>
        {category}
      </Text>
    </TouchableOpacity>
  );

  // 渲染标签项
  const renderTagItem = (tag) => (
    <TouchableOpacity
      key={tag}
      style={[styles.subItem, { backgroundColor: themeColors.surface }]}
      onPress={() => handleNavigate({ route: 'Home', params: { tag } })}
      activeOpacity={0.7}
    >
      <Text style={[styles.subLabel, { color: themeColors.textSecondary }]}>
        {tag}
      </Text>
    </TouchableOpacity>
  );

  // 如果抽屉未打开，不渲染内容
  if (!isOpen) return null;

  return (
    <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
      <View 
        style={[
          styles.drawer,
          { 
            backgroundColor: themeColors.background,
            borderRightColor: themeColors.border
          }
        ]}
      >
        {/* 用户信息区域 */}
        <View style={[styles.userSection, { backgroundColor: themeColors.surface }]}>
          {userInfo ? (
            <>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'M'}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: themeColors.text }]}>
                  {userInfo.name || '数学爱好者'}
                </Text>
                <Text style={[styles.userEmail, { color: themeColors.textSecondary }]}>
                  {userInfo.email || 'math@example.com'}
                </Text>
              </View>
            </>
          ) : (
            <Text style={[styles.userName, { color: themeColors.text }]}>
              欢迎使用数学笔记大师
            </Text>
          )}
        </View>

        {/* 导航列表 */}
        <ScrollView style={styles.navList}>
          <View style={styles.navSection}>
            {navItems.map(renderNavItem)}
          </View>

          {/* 分类区域 */}
          {categories.length > 0 && (
            <View style={styles.navSection}>
              <TouchableOpacity
                style={[styles.sectionHeader, { backgroundColor: themeColors.surface }]}
                onPress={() => toggleSection('categories')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={Platform.OS === 'ios' ? 'ios-folder' : 'md-folder'}
                  size={18}
                  color={themeColors.primary}
                  style={styles.sectionIcon}
                />
                <Text style={[styles.sectionLabel, { color: themeColors.text }]}>
                  分类
                </Text>
                <Ionicons
                  name={Platform.OS === 'ios' ? 
                    (expandedSections.categories ? 'ios-arrow-down' : 'ios-arrow-right') : 
                    (expandedSections.categories ? 'md-arrow-down' : 'md-arrow-right')}
                  size={16}
                  color={themeColors.textSecondary}
                />
              </TouchableOpacity>
              
              {expandedSections.categories && (
                <View style={styles.subList}>
                  {categories.map(renderCategoryItem)}
                </View>
              )}
            </View>
          )}

          {/* 标签区域 */}
          {tags.length > 0 && (
            <View style={styles.navSection}>
              <TouchableOpacity
                style={[styles.sectionHeader, { backgroundColor: themeColors.surface }]}
                onPress={() => toggleSection('tags')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={Platform.OS === 'ios' ? 'ios-pricetags' : 'md-pricetags'}
                  size={18}
                  color={themeColors.primary}
                  style={styles.sectionIcon}
                />
                <Text style={[styles.sectionLabel, { color: themeColors.text }]}>
                  标签
                </Text>
                <Ionicons
                  name={Platform.OS === 'ios' ? 
                    (expandedSections.tags ? 'ios-arrow-down' : 'ios-arrow-right') : 
                    (expandedSections.tags ? 'md-arrow-down' : 'md-arrow-right')}
                  size={16}
                  color={themeColors.textSecondary}
                />
              </TouchableOpacity>
              
              {expandedSections.tags && (
                <View style={styles.subList}>
                  {tags.map(renderTagItem)}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* 底部区域 */}
        <View style={[styles.footer, { backgroundColor: themeColors.surface }]}>
          <TouchableOpacity
            style={styles.footerItem}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons
              name={Platform.OS === 'ios' ? 'ios-close' : 'md-close'}
              size={18}
              color={themeColors.textSecondary}
            />
            <Text style={[styles.footerLabel, { color: themeColors.textSecondary }]}>
              关闭
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  drawer: {
    width: 280,
    height: '100%',
    borderRightWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  userSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4A6CF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  navList: {
    flex: 1,
  },
  navSection: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sectionIcon: {
    marginRight: 12,
  },
  sectionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  subList: {
    backgroundColor: '#F5F5F5',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  navIcon: {
    marginRight: 12,
  },
  navLabel: {
    fontSize: 15,
  },
  subItem: {
    paddingHorizontal: 44,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  subLabel: {
    fontSize: 14,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  footerLabel: {
    fontSize: 14,
    marginLeft: 8,
  },
});

export default NavigationDrawer;