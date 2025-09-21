import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ThemeProvider, createTheme } from '@react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 导入屏幕组件
import HomeScreen from './src/screens/HomeScreen';
import NoteDetailScreen from './src/screens/NoteDetailScreen';
import FormulaRecognitionScreen from './src/screens/FormulaRecognitionScreen';
import FunctionGraphScreen from './src/screens/FunctionGraphScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SplashScreen from './src/screens/SplashScreen';

const Stack = createStackNavigator();

// 创建护眼主题
const createEyeCareTheme = () => {
  return createTheme({
    colors: {
      primary: '#3498db',
      background: '#f5f5f0', // 护眼米色背景
      surface: '#f5f5f0',
      text: '#333333',
      onPrimary: 'white',
      onSurface: '#333333',
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: 'normal',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '100',
      },
    },
  });
};

// 创建默认主题
const createDefaultTheme = () => {
  return createTheme({
    colors: {
      primary: '#3498db',
      background: '#ffffff',
      surface: '#ffffff',
      text: '#000000',
      onPrimary: 'white',
      onSurface: '#000000',
    },
    fonts: {
      regular: {
        fontFamily: 'System',
        fontWeight: 'normal',
      },
      medium: {
        fontFamily: 'System',
        fontWeight: '500',
      },
      light: {
        fontFamily: 'System',
        fontWeight: '300',
      },
      thin: {
        fontFamily: 'System',
        fontWeight: '100',
      },
    },
  });
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isEyeCareMode, setIsEyeCareMode] = useState(true); // 默认开启护眼模式
  const [theme, setTheme] = useState(createEyeCareTheme());

  // 加载设置
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const eyeCareMode = await AsyncStorage.getItem('eyeCareMode');
        if (eyeCareMode !== null) {
          setIsEyeCareMode(eyeCareMode === 'true');
          setTheme(eyeCareMode === 'true' ? createEyeCareTheme() : createDefaultTheme());
        }
      } catch (error) {
        console.error('加载设置失败:', error);
      } finally {
        // 模拟加载过程
        setTimeout(() => {
          setIsLoading(false);
        }, 1500);
      }
    };

    loadSettings();
  }, []);

  // 切换护眼模式
  const toggleEyeCareMode = async (value) => {
    setIsEyeCareMode(value);
    setTheme(value ? createEyeCareTheme() : createDefaultTheme());
    try {
      await AsyncStorage.setItem('eyeCareMode', value.toString());
    } catch (error) {
      console.error('保存护眼模式设置失败:', error);
    }
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <ThemeProvider theme={theme}>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.primary,
            },
            headerTintColor: theme.colors.onPrimary,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: '数学笔记大师' }}
          />
          <Stack.Screen 
            name="NoteDetail" 
            component={NoteDetailScreen} 
            options={{ title: '笔记详情' }}
          />
          <Stack.Screen 
            name="FormulaRecognition" 
            component={FormulaRecognitionScreen} 
            options={{ title: '公式识别' }}
          />
          <Stack.Screen 
            name="FunctionGraph" 
            component={FunctionGraphScreen} 
            options={{ title: '函数图像' }}
          />
          <Stack.Screen 
            name="AIAssistant" 
            component={AIAssistantScreen} 
            options={{ title: 'AI助手' }}
          />
          <Stack.Screen 
            name="Settings" 
            component={() => (
              <SettingsScreen 
                isEyeCareMode={isEyeCareMode} 
                onToggleEyeCareMode={toggleEyeCareMode}
              />
            )}
            options={{ title: '设置' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}