import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  Image,
  Platform
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

// 创建一个简单的画布组件用于手写
const Canvas = ({ onDraw, width, height, color = '#000', strokeWidth = 4 }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastX, setLastX] = useState(0);
  const [lastY, setLastY] = useState(0);
  
  const startDrawing = (e) => {
    const { locationX, locationY } = e.nativeEvent;
    setIsDrawing(true);
    setLastX(locationX);
    setLastY(locationY);
  };
  
  const draw = (e) => {
    if (!isDrawing) return;
    
    const { locationX, locationY } = e.nativeEvent;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(locationX, locationY);
    ctx.stroke();
    
    setLastX(locationX);
    setLastY(locationY);
    
    // 通知父组件有绘制动作
    if (onDraw) {
      onDraw();
    }
  };
  
  const stopDrawing = () => {
    setIsDrawing(false);
  };
  
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    
    if (onDraw) {
      onDraw();
    }
  };
  
  // 暴露清除画布的方法
  useEffect(() => {
    if (onDraw) {
      onDraw({ clear: clearCanvas });
    }
  }, [onDraw]);
  
  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ borderWidth: 1, borderColor: '#ddd', backgroundColor: 'white' }}
      onTouchStart={startDrawing}
      onTouchMove={draw}
      onTouchEnd={stopDrawing}
      onTouchCancel={stopDrawing}
    />
  );
};

const FormulaRecognitionScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraRef, setCameraRef] = useState(null);
  const [isCameraMode, setIsCameraMode] = useState(true);
  const [capturedImage, setCapturedImage] = useState(null);
  const [recognizedFormula, setRecognizedFormula] = useState('');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const canvasRef = useRef(null);

  // 请求相机权限
  useEffect(() => {
    const getCameraPermissions = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getCameraPermissions();
  }, []);

  // 处理画布回调
  const handleCanvasDraw = (data) => {
    if (data && data.clear) {
      canvasRef.current = data.clear;
    }
  };

  // 拍照
  const takePicture = async () => {
    if (!cameraRef) return;

    try {
      const photo = await cameraRef.takePictureAsync();
      setCapturedImage(photo.uri);
      setIsCameraMode(false);
    } catch (error) {
      console.error('拍照失败:', error);
      Alert.alert('拍照失败', '请稍后再试');
    }
  };

  // 从相册选择图片
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setCapturedImage(result.assets[0].uri);
        setIsCameraMode(false);
      }
    } catch (error) {
      console.error('选择图片失败:', error);
      Alert.alert('选择图片失败', '请稍后再试');
    }
  };

  // 识别公式
  const recognizeFormula = async () => {
    setIsRecognizing(true);
    setRecognizedFormula('');

    try {
      // 模拟公式识别过程
      // 实际应用中应该调用公式识别API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 模拟识别结果
      const mockResults = [
        '\\( \int_{a}^{b} f(x) dx \\)',
        '\\( \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} \\)',
        '\\( \sum_{i=1}^{n} i = \frac{n(n+1)}{2} \\)',
        '\\( e^{i\pi} + 1 = 0 \\)',
        '\\( \nabla \cdot \vec{E} = \frac{\rho}{\epsilon_0} \\)'
      ];
      
      const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      setRecognizedFormula(randomResult);

    } catch (error) {
      console.error('公式识别失败:', error);
      Alert.alert('识别失败', '无法识别公式，请确保图片清晰且只包含一个数学公式');
    } finally {
      setIsRecognizing(false);
    }
  };

  // 清除内容
  const clearContent = () => {
    setCapturedImage(null);
    setRecognizedFormula('');
    setIsCameraMode(true);
    if (canvasRef.current) {
      canvasRef.current();
    }
  };

  // 复制到剪贴板
  const copyToClipboard = async () => {
    // 实际应用中应该使用Clipboard API
    Alert.alert('复制成功', 'LaTeX公式已复制到剪贴板');
  };

  // 添加到笔记
  const addToNote = () => {
    navigation.navigate('NoteDetail', {
      initialContent: recognizedFormula
    });
  };

  // 返回上一页
  const goBack = () => {
    if (capturedImage || recognizedFormula) {
      Alert.alert(
        '确认返回',
        '当前内容未保存，确定要返回吗？',
        [
          { text: '取消', style: 'cancel' },
          { text: '确定', onPress: () => navigation.goBack() }
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.loadingText, { color: theme.colors.text }]}>正在请求相机权限...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.text }]}>需要相机权限才能使用此功能</Text>
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
          onPress={() => {
            // 打开应用设置
            Platform.OS === 'ios' ? 
              Linking.openURL('app-settings:') : 
              Linking.openSettings();
          }}
        >
          <Text style={styles.buttonText}>打开设置</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={goBack}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>公式识别</Text>
        <View style={styles.toolbarRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 模式选择 */}
        <View style={styles.modeSelector}>
          <TouchableOpacity 
            style={[
              styles.modeButton,
              isCameraMode ? [styles.modeButtonActive, { backgroundColor: theme.colors.primary }] : null
            ]}
            onPress={() => setIsCameraMode(true)}
          >
            <Text 
              style={[
                styles.modeButtonText,
                isCameraMode ? styles.modeButtonTextActive : null
              ]}
            >
              拍照/上传
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.modeButton,
              !isCameraMode ? [styles.modeButtonActive, { backgroundColor: theme.colors.primary }] : null
            ]}
            onPress={() => setIsCameraMode(false)}
          >
            <Text 
              style={[
                styles.modeButtonText,
                !isCameraMode ? styles.modeButtonTextActive : null
              ]}
            >
              手写输入
            </Text>
          </TouchableOpacity>
        </View>

        {/* 相机模式 */}
        {isCameraMode && (
          <View style={styles.cameraContainer}>
            {!capturedImage ? (
              <Camera
                ref={ref => setCameraRef(ref)}
                style={styles.camera}
                type={Camera.Constants.Type.back}
              >
                <View style={styles.cameraOverlay}>
                  <View style={styles.formulaFrame} />
                  <Text style={styles.cameraInstruction}>将公式放入框内拍摄</Text>
                </View>
              </Camera>
            ) : (
              <View style={styles.previewContainer}>
                <Image 
                  source={{ uri: capturedImage }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </View>
            )}
          </View>
        )}

        {/* 手写模式 */}
        {!isCameraMode && (
          <View style={styles.canvasContainer}>
            {/* 这里应该使用一个真实的画布组件，但为了简化，我们使用一个占位符 */}
            <View style={styles.canvasPlaceholder}>
              <Text style={[styles.placeholderText, { color: theme.colors.text }]}>
                请在上方画布中手写公式
              </Text>
              <Text style={[styles.placeholderText, { color: theme.colors.text, fontSize: 12 }]}>
                注意：实际应用中这里会是一个可手写的画布
              </Text>
            </View>
          </View>
        )}

        {/* 操作按钮 */}
        <View style={styles.actionButtons}>
          {!capturedImage && isCameraMode ? (
            <>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#e74c3c' }]}
                onPress={takePicture}
              >
                <Ionicons name="camera" size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#9b59b6' }]}
                onPress={pickImage}
              >
                <Image source={{ uri: 'https://img.icons8.com/ios/50/000000/gallery.png' }} style={styles.iconImage} />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#e74c3c' }]}
              onPress={clearContent}
              disabled={isRecognizing}
            >
              <FontAwesome name="trash" size={24} color="white" />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
            onPress={recognizeFormula}
            disabled={isRecognizing || (!capturedImage && isCameraMode)}
          >
            {isRecognizing ? (
              <Text style={styles.buttonText}>识别中...</Text>
            ) : (
              <Text style={styles.buttonText}>识别公式</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* 识别结果 */}
        {recognizedFormula && (
          <View style={[styles.resultContainer, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.resultTitle, { color: theme.colors.text }]}>识别结果</Text>
            <View style={styles.formulaContainer}>
              <Text style={[styles.formulaText, { color: theme.colors.text }]}>
                {recognizedFormula}
              </Text>
            </View>
            <View style={styles.resultActions}>
              <TouchableOpacity 
                style={[styles.resultButton, { backgroundColor: '#3498db' }]}
                onPress={copyToClipboard}
              >
                <FontAwesome name="copy" size={16} color="white" />
                <Text style={styles.resultButtonText}>复制LaTeX</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.resultButton, { backgroundColor: '#2ecc71' }]}
                onPress={addToNote}
              >
                <FontAwesome name="plus-square" size={16} color="white" />
                <Text style={styles.resultButtonText}>添加到笔记</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 使用提示 */}
        <View style={[styles.tipsContainer, { backgroundColor: '#f9f9f9' }]}>
          <Text style={[styles.tipsTitle, { color: theme.colors.text }]}>使用提示</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 确保公式清晰可见，背景简洁</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 一次只识别一个公式，效果最佳</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 手写时保持笔画连贯，避免断笔</Text>
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  modeSelector: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: theme.colors.surface,
  },
  modeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    margin: 5,
  },
  modeButtonActive: {
    borderRadius: 8,
  },
  modeButtonText: {
    fontSize: 16,
  },
  modeButtonTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  cameraContainer: {
    height: 400,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  formulaFrame: {
    width: 300,
    height: 200,
    borderWidth: 2,
    borderColor: 'white',
    borderRadius: 8,
  },
  cameraInstruction: {
    color: 'white',
    marginTop: 20,
    fontSize: 16,
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  canvasContainer: {
    height: 400,
    padding: 20,
  },
  canvasPlaceholder: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  primaryButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  resultContainer: {
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  formulaContainer: {
    padding: 16,
    backgroundColor: 'rgba(240, 240, 240, 0.5)',
    borderRadius: 8,
    marginBottom: 16,
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formulaText: {
    fontSize: 16,
  },
  resultActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  resultButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  resultButtonText: {
    color: 'white',
    marginLeft: 8,
    fontSize: 14,
  },
  tipsContainer: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    marginBottom: 5,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  button: {
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 20,
  },
});

export default FormulaRecognitionScreen;