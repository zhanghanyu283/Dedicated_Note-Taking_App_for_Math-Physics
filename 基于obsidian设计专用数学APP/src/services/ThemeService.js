import AsyncStorage from '@react-native-async-storage/async-storage';

// 主题类型常量
export const THEME_LIGHT = 'light';
export const THEME_DARK = 'dark';
export const THEME_EYE_CARE = 'eye_care';

// 主题服务类
class ThemeService {
  constructor() {
    this.themeKey = 'math_note_theme';
    this.currentTheme = THEME_LIGHT; // 默认浅色主题
    this.themes = {
      [THEME_LIGHT]: {
        name: '浅色模式',
        colors: {
          primary: '#4A6CF7',
          secondary: '#6C63FF',
          accent: '#FF6B6B',
          background: '#FFFFFF',
          surface: '#F5F5F5',
          text: '#333333',
          textSecondary: '#666666',
          border: '#E0E0E0',
          success: '#4CAF50',
          warning: '#FF9800',
          error: '#F44336',
          info: '#2196F3',
        },
        fontFamily: {
          regular: 'sans-serif',
          medium: 'sans-serif-medium',
          bold: 'sans-serif-bold',
        },
      },
      [THEME_DARK]: {
        name: '深色模式',
        colors: {
          primary: '#6482FF',
          secondary: '#8A85FF',
          accent: '#FF8787',
          background: '#121212',
          surface: '#1E1E1E',
          text: '#FFFFFF',
          textSecondary: '#B0B0B0',
          border: '#333333',
          success: '#66BB6A',
          warning: '#FFB74D',
          error: '#EF5350',
          info: '#42A5F5',
        },
        fontFamily: {
          regular: 'sans-serif',
          medium: 'sans-serif-medium',
          bold: 'sans-serif-bold',
        },
      },
      [THEME_EYE_CARE]: {
        name: '护眼模式',
        colors: {
          primary: '#4A6CF7',
          secondary: '#6C63FF',
          accent: '#FF6B6B',
          background: '#F2F9F1', // 浅绿色背景
          surface: '#F7FCF6',
          text: '#3E4E3D',
          textSecondary: '#5F755E',
          border: '#D6E8D4',
          success: '#4CAF50',
          warning: '#FF9800',
          error: '#F44336',
          info: '#2196F3',
        },
        fontFamily: {
          regular: 'sans-serif',
          medium: 'sans-serif-medium',
          bold: 'sans-serif-bold',
        },
      },
    };
    
    // 加载保存的主题
    this.loadTheme();
  }

  // 加载保存的主题
  async loadTheme() {
    try {
      const savedTheme = await AsyncStorage.getItem(this.themeKey);
      if (savedTheme && this.themes[savedTheme]) {
        this.currentTheme = savedTheme;
      }
    } catch (error) {
      console.error('加载主题失败:', error);
    }
  }

  // 保存主题设置
  async saveTheme(theme) {
    try {
      if (this.themes[theme]) {
        this.currentTheme = theme;
        await AsyncStorage.setItem(this.themeKey, theme);
        return true;
      }
      return false;
    } catch (error) {
      console.error('保存主题失败:', error);
      return false;
    }
  }

  // 获取当前主题
  getCurrentTheme() {
    return this.themes[this.currentTheme];
  }

  // 获取当前主题类型
  getCurrentThemeType() {
    return this.currentTheme;
  }

  // 切换到下一个主题
  async cycleTheme() {
    const themes = [THEME_LIGHT, THEME_DARK, THEME_EYE_CARE];
    const currentIndex = themes.indexOf(this.currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    await this.saveTheme(themes[nextIndex]);
    return this.getCurrentTheme();
  }

  // 切换到浅色模式
  async setLightTheme() {
    await this.saveTheme(THEME_LIGHT);
    return this.getCurrentTheme();
  }

  // 切换到深色模式
  async setDarkTheme() {
    await this.saveTheme(THEME_DARK);
    return this.getCurrentTheme();
  }

  // 切换到护眼模式
  async setEyeCareTheme() {
    await this.saveTheme(THEME_EYE_CARE);
    return this.getCurrentTheme();
  }

  // 获取所有可用主题
  getAllThemes() {
    return Object.keys(this.themes).map(key => ({
      type: key,
      name: this.themes[key].name
    }));
  }

  // 获取颜色
  getColor(colorName) {
    return this.themes[this.currentTheme].colors[colorName] || '#000000';
  }

  // 获取字体
  getFont(fontName) {
    return this.themes[this.currentTheme].fontFamily[fontName] || 'sans-serif';
  }

  // 获取主题样式对象
  getThemeStyles() {
    const theme = this.getCurrentTheme();
    return {
      container: {
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      },
      card: {
        backgroundColor: theme.colors.surface,
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      },
      text: {
        color: theme.colors.text,
        fontSize: 16,
        fontFamily: theme.fontFamily.regular,
      },
      textSecondary: {
        color: theme.colors.textSecondary,
        fontSize: 14,
        fontFamily: theme.fontFamily.regular,
      },
      heading: {
        color: theme.colors.text,
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: theme.fontFamily.bold,
      },
      button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
      },
      buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: theme.fontFamily.medium,
      },
      border: {
        borderWidth: 1,
        borderColor: theme.colors.border,
      },
      input: {
        backgroundColor: theme.colors.surface,
        color: theme.colors.text,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 4,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 16,
      },
      // 特定组件的样式
      noteItem: {
        backgroundColor: theme.colors.surface,
        padding: 16,
        marginBottom: 12,
        borderRadius: 8,
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.primary,
      },
      formulaContainer: {
        backgroundColor: theme.colors.surface,
        padding: 12,
        borderRadius: 6,
        marginVertical: 8,
      },
      graphContainer: {
        backgroundColor: theme.colors.surface,
        borderRadius: 8,
        padding: 16,
        marginVertical: 12,
      },
      tag: {
        backgroundColor: theme.colors.secondary + '20', // 20% opacity
        color: theme.colors.secondary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        fontSize: 12,
        marginRight: 6,
        marginBottom: 6,
      },
    };
  }

  // 获取高亮样式
  getHighlightStyles() {
    const theme = this.getCurrentTheme();
    return {
      highlight: {
        backgroundColor: theme.colors.accent + '20', // 20% opacity
        padding: 2,
        borderRadius: 2,
      },
      selected: {
        backgroundColor: theme.colors.primary + '30', // 30% opacity
        borderWidth: 2,
        borderColor: theme.colors.primary,
      },
      success: {
        backgroundColor: theme.colors.success + '20', // 20% opacity
        borderWidth: 1,
        borderColor: theme.colors.success,
      },
      warning: {
        backgroundColor: theme.colors.warning + '20', // 20% opacity
        borderWidth: 1,
        borderColor: theme.colors.warning,
      },
      error: {
        backgroundColor: theme.colors.error + '20', // 20% opacity
        borderWidth: 1,
        borderColor: theme.colors.error,
      },
      info: {
        backgroundColor: theme.colors.info + '20', // 20% opacity
        borderWidth: 1,
        borderColor: theme.colors.info,
      },
    };
  }

  // 检查是否为深色主题
  isDarkTheme() {
    return this.currentTheme === THEME_DARK;
  }

  // 检查是否为护眼主题
  isEyeCareTheme() {
    return this.currentTheme === THEME_EYE_CARE;
  }

  // 根据系统设置自动切换主题
  async updateThemeFromSystem() {
    try {
      // 在React Native中，可以使用 Appearance API来获取系统主题设置
      // 这里只是模拟该功能
      
      // 实际应用中应该这样实现:
      // import { Appearance } from 'react-native';
      // const colorScheme = Appearance.getColorScheme();
      // if (colorScheme === 'dark') {
      //   await this.setDarkTheme();
      // } else {
      //   await this.setLightTheme();
      // }
      
      // 这里使用模拟的系统主题检测
      const hour = new Date().getHours();
      // 晚上10点到早上6点之间自动切换到深色模式
      if (hour >= 22 || hour < 6) {
        await this.setDarkTheme();
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('从系统更新主题失败:', error);
      return false;
    }
  }

  // 获取主题的可读性设置
  getReadabilitySettings() {
    const theme = this.getCurrentTheme();
    return {
      // 字体大小调整建议
      fontSize: {
        regular: 16,
        large: 18,
        small: 14,
      },
      // 行高建议
      lineHeight: {
        regular: 1.5,
        large: 1.6,
        small: 1.4,
      },
      // 字间距建议
      letterSpacing: {
        regular: 0,
        large: 0.5,
        small: -0.2,
      },
      // 背景对比度建议
      contrastRatio: this.calculateContrastRatio(theme.colors.background, theme.colors.text),
    };
  }

  // 计算颜色对比度
  calculateContrastRatio(color1, color2) {
    try {
      const luminance1 = this.getLuminance(color1);
      const luminance2 = this.getLuminance(color2);
      const brightest = Math.max(luminance1, luminance2);
      const darkest = Math.min(luminance1, luminance2);
      return (brightest + 0.05) / (darkest + 0.05);
    } catch (error) {
      console.error('计算对比度失败:', error);
      return 1;
    }
  }

  // 获取颜色的亮度
  getLuminance(color) {
    // 移除#前缀
    color = color.replace('#', '');
    
    // 解析RGB值
    const r = parseInt(color.substr(0, 2), 16) / 255;
    const g = parseInt(color.substr(2, 2), 16) / 255;
    const b = parseInt(color.substr(4, 2), 16) / 255;
    
    // 计算亮度
    const [R, G, B] = [r, g, b].map(value => 
      value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
    );
    
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  }

  // 订阅主题变化
  subscribe(listener) {
    // 实际应用中应该实现一个发布-订阅模式
    // 这里简单模拟
    this.listeners = this.listeners || [];
    this.listeners.push(listener);
    
    // 返回取消订阅的函数
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // 通知所有监听器主题已变化
  notifyThemeChanged() {
    if (this.listeners && this.listeners.length > 0) {
      const theme = this.getCurrentTheme();
      this.listeners.forEach(listener => {
        try {
          listener(theme);
        } catch (error) {
          console.error('通知主题变化失败:', error);
        }
      });
    }
  }
}

// 创建单例实例
const themeService = new ThemeService();

export default themeService;