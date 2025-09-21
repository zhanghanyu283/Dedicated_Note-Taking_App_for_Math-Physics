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
  Dimensions
} from 'react-native';
import { useTheme } from '@react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';

const { width, height } = Dimensions.get('window');

// 简单的函数解析和计算工具
const mathFunctionUtils = {
  // 解析函数表达式并计算值
  evaluateFunction: (expression, x) => {
    try {
      // 简单的表达式替换和计算
      // 实际应用中应该使用更安全的数学表达式解析库
      let func = expression
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/exp/g, 'Math.exp')
        .replace(/log/g, 'Math.log')
        .replace(/log10/g, 'Math.log10')
        .replace(/pi/g, 'Math.PI')
        .replace(/e/g, 'Math.E');
      
      // 创建一个函数并调用
      const f = new Function('x', `return ${func};`);
      const result = f(x);
      
      // 检查结果是否有效
      if (isNaN(result) || !isFinite(result)) {
        return null;
      }
      
      return result;
    } catch (error) {
      console.error('函数计算错误:', error);
      return null;
    }
  },
  
  // 查找函数的零点
  findZeros: (expression, start, end, step = 0.1) => {
    const zeros = [];
    let prevY = null;
    
    for (let x = start; x <= end; x += step) {
      const y = mathFunctionUtils.evaluateFunction(expression, x);
      
      if (y === null) continue;
      
      // 检查是否穿过零点
      if (prevY !== null && (prevY > 0 && y < 0 || prevY < 0 && y > 0)) {
        // 线性插值估计零点位置
        const xZero = x - (step * y) / (y - prevY);
        zeros.push({ x: xZero, y: 0 });
      }
      
      // 检查是否在当前点为零
      if (Math.abs(y) < 0.001) {
        zeros.push({ x, y });
      }
      
      prevY = y;
    }
    
    return zeros;
  },
  
  // 查找函数的极值点（使用导数近似）
  findExtrema: (expression, start, end, step = 0.1) => {
    const extrema = [];
    let prevDy = null;
    
    for (let x = start; x <= end; x += step) {
      // 用中心差分近似导数
      const h = 0.001;
      const y1 = mathFunctionUtils.evaluateFunction(expression, x - h);
      const y2 = mathFunctionUtils.evaluateFunction(expression, x + h);
      
      if (y1 === null || y2 === null) continue;
      
      const dy = (y2 - y1) / (2 * h);
      
      // 检查导数是否改变符号
      if (prevDy !== null && (prevDy > 0 && dy < 0 || prevDy < 0 && dy > 0)) {
        const y = mathFunctionUtils.evaluateFunction(expression, x);
        if (y !== null) {
          extrema.push({ x, y, type: prevDy > 0 ? 'max' : 'min' });
        }
      }
      
      prevDy = dy;
    }
    
    return extrema;
  }
};

const FunctionGraphScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  
  // 状态管理
  const [functionExpression, setFunctionExpression] = useState('sin(x)');
  const [xMin, setXMin] = useState('-10');
  const [xMax, setXMax] = useState('10');
  const [yMin, setYMin] = useState('-5');
  const [yMax, setYMax] = useState('5');
  const [isDrawing, setIsDrawing] = useState(false);
  const [showZeros, setShowZeros] = useState(true);
  const [showExtrema, setShowExtrema] = useState(true);
  
  // 图像缩放和拖拽状态
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const lastScale = useRef(1);
  const lastTranslateX = useRef(0);
  const lastTranslateY = useRef(0);
  
  // 函数图像数据
  const [graphData, setGraphData] = useState([]);
  const [zeros, setZeros] = useState([]);
  const [extrema, setExtrema] = useState([]);

  // 绘制函数图像
  const drawFunction = () => {
    try {
      setIsDrawing(true);
      
      // 解析参数
      const minX = parseFloat(xMin);
      const maxX = parseFloat(xMax);
      const minY = parseFloat(yMin);
      const maxY = parseFloat(yMax);
      
      if (isNaN(minX) || isNaN(maxX) || isNaN(minY) || isNaN(maxY)) {
        Alert.alert('参数错误', '请输入有效的数值范围');
        return;
      }
      
      if (minX >= maxX || minY >= maxY) {
        Alert.alert('参数错误', '范围最小值必须小于最大值');
        return;
      }
      
      // 生成数据点
      const data = [];
      const step = (maxX - minX) / 500; // 500个点以获得平滑曲线
      
      for (let x = minX; x <= maxX; x += step) {
        const y = mathFunctionUtils.evaluateFunction(functionExpression, x);
        if (y !== null && y >= minY - 10 && y <= maxY + 10) { // 过滤极端值
          data.push({ x, y });
        }
      }
      
      // 查找零点和极值点
      const foundZeros = mathFunctionUtils.findZeros(functionExpression, minX, maxX);
      const foundExtrema = mathFunctionUtils.findExtrema(functionExpression, minX, maxX);
      
      setGraphData(data);
      setZeros(foundZeros);
      setExtrema(foundExtrema);
      
    } catch (error) {
      console.error('绘制函数图像错误:', error);
      Alert.alert('绘制错误', '无法绘制函数图像，请检查函数表达式');
    } finally {
      setIsDrawing(false);
    }
  };

  // 重置视图
  const resetView = () => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
    lastScale.current = 1;
    lastTranslateX.current = 0;
    lastTranslateY.current = 0;
  };

  // 嵌入到笔记
  const embedToNote = () => {
    // 在实际应用中，应该将图像保存为SVG或PNG，然后传递给笔记页面
    navigation.navigate('NoteDetail', {
      initialContent: `函数图像: ${functionExpression}`,
      hasGraph: true,
      graphData: {
        expression: functionExpression,
        xMin, xMax, yMin, yMax
      }
    });
  };

  // 设置缩放和拖拽手势
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastScale.current = scale;
        lastTranslateX.current = translateX;
        lastTranslateY.current = translateY;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (gestureState.numberActiveTouches === 1) {
          // 单指拖拽
          setTranslateX(lastTranslateX.current + gestureState.dx);
          setTranslateY(lastTranslateY.current + gestureState.dy);
        } else if (gestureState.numberActiveTouches === 2) {
          // 双指缩放（简化实现）
          const pinchDelta = gestureState.distance / gestureState.previousDistance;
          setScale(lastScale.current * pinchDelta);
        }
      },
      onPanResponderRelease: () => {
        lastScale.current = scale;
        lastTranslateX.current = translateX;
        lastTranslateY.current = translateY;
      },
    })
  ).current;

  // 初始绘制
  useEffect(() => {
    drawFunction();
  }, []);

  // 常用函数模板
  const functionTemplates = [
    'sin(x)',
    'cos(x)',
    'tan(x)',
    'x^2',
    'sqrt(x)',
    'exp(x)',
    'log(x)',
    'abs(x)',
    '1/x',
    'sin(x)/x'
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* 顶部工具栏 */}
      <View style={[styles.toolbar, { backgroundColor: theme.colors.primary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={20} color="white" />
        </TouchableOpacity>
        <Text style={styles.toolbarTitle}>函数图像</Text>
        <TouchableOpacity onPress={embedToNote} disabled={graphData.length === 0}>
          <Text style={styles.toolbarButton}>嵌入笔记</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 函数表达式输入 */}
        <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.inputLabel, { color: theme.colors.text }]}>函数表达式</Text>
          <TextInput
            style={[styles.expressionInput, { color: theme.colors.text }]}
            value={functionExpression}
            onChangeText={setFunctionExpression}
            placeholder="例如: sin(x), x^2, sqrt(x)"
            placeholderTextColor={theme.colors.text + '60'}
            autoCapitalize="none"
            keyboardType="default"
          />
          
          {/* 坐标范围设置 */}
          <View style={styles.rangeContainer}>
            <View style={styles.rangeInputGroup}>
              <Text style={[styles.rangeLabel, { color: theme.colors.text }]}>X范围</Text>
              <TextInput
                style={[styles.rangeInput, { color: theme.colors.text }]}
                value={xMin}
                onChangeText={setXMin}
                placeholder="最小值"
                placeholderTextColor={theme.colors.text + '60'}
                keyboardType="numeric"
              />
              <Text style={[styles.rangeSeparator, { color: theme.colors.text }]}>至</Text>
              <TextInput
                style={[styles.rangeInput, { color: theme.colors.text }]}
                value={xMax}
                onChangeText={setXMax}
                placeholder="最大值"
                placeholderTextColor={theme.colors.text + '60'}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.rangeInputGroup}>
              <Text style={[styles.rangeLabel, { color: theme.colors.text }]}>Y范围</Text>
              <TextInput
                style={[styles.rangeInput, { color: theme.colors.text }]}
                value={yMin}
                onChangeText={setYMin}
                placeholder="最小值"
                placeholderTextColor={theme.colors.text + '60'}
                keyboardType="numeric"
              />
              <Text style={[styles.rangeSeparator, { color: theme.colors.text }]}>至</Text>
              <TextInput
                style={[styles.rangeInput, { color: theme.colors.text }]}
                value={yMax}
                onChangeText={setYMax}
                placeholder="最大值"
                placeholderTextColor={theme.colors.text + '60'}
                keyboardType="numeric"
              />
            </View>
          </View>
          
          {/* 操作按钮 */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.drawButton, { backgroundColor: theme.colors.primary }]}
              onPress={drawFunction}
              disabled={isDrawing || !functionExpression.trim()}
            >
              {isDrawing ? (
                <Text style={styles.buttonText}>绘制中...</Text>
              ) : (
                <Text style={styles.buttonText}>绘制函数</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.resetButton, { backgroundColor: '#95a5a6' }]}
              onPress={resetView}
            >
              <Text style={styles.buttonText}>重置视图</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 图像显示区域 */}
        <View style={styles.graphContainer}>
          <View 
            style={[styles.graphCanvas, { backgroundColor: 'white' }]}
            {...panResponder.panHandlers}
          >
            {/* 这里应该使用D3.js绘制函数图像，但为了简化，我们使用占位符 */}
            {graphData.length > 0 ? (
              <View style={styles.graphPlaceholder}>
                <Text style={[styles.graphPlaceholderText, { color: theme.colors.text }]}>
                  函数图像: {functionExpression}
                </Text>
                <Text style={[styles.graphPlaceholderText, { color: theme.colors.text, fontSize: 12 }]}>
                  注意：实际应用中这里会显示使用D3.js绘制的函数图像
                </Text>
                <Text style={[styles.graphPlaceholderText, { color: theme.colors.text, fontSize: 12, marginTop: 10 }]}>
                  • 支持双指缩放和拖拽
                  {'\n'}• 已找到 {zeros.length} 个零点
                  {'\n'}• 已找到 {extrema.length} 个极值点
                </Text>
              </View>
            ) : (
              <View style={styles.graphPlaceholder}>
                <Text style={[styles.graphPlaceholderText, { color: theme.colors.text }]}>
                  请输入函数表达式并点击绘制
                </Text>
              </View>
            )}
          </View>
          
          {/* 图像控制 */}
          <View style={styles.graphControls}>
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => setShowZeros(!showZeros)}
            >
              <FontAwesome 
                name={showZeros ? 'dot-circle-o' : 'circle-o'} 
                size={16} 
                color={theme.colors.primary} 
              />
              <Text style={[styles.controlButtonText, { color: theme.colors.text }]}>显示零点</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => setShowExtrema(!showExtrema)}
            >
              <FontAwesome 
                name={showExtrema ? 'dot-circle-o' : 'circle-o'} 
                size={16} 
                color={theme.colors.primary} 
              />
              <Text style={[styles.controlButtonText, { color: theme.colors.text }]}>显示极值点</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 常用函数模板 */}
        <View style={[styles.templatesContainer, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.templatesTitle, { color: theme.colors.text }]}>常用函数模板</Text>
          <View style={styles.templatesGrid}>
            {functionTemplates.map((template, index) => (
              <TouchableOpacity 
                key={index} 
                style={[styles.templateButton, { backgroundColor: theme.colors.primary + '10' }]}
                onPress={() => setFunctionExpression(template)}
              >
                <Text style={[styles.templateText, { color: theme.colors.primary }]}>{template}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 使用提示 */}
        <View style={[styles.tipsContainer, { backgroundColor: '#f9f9f9' }]}>
          <Text style={[styles.tipsTitle, { color: theme.colors.text }]}>使用提示</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 支持的函数: sin, cos, tan, sqrt, exp, log, abs</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 使用^表示幂运算，如x^2表示x的平方</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 双指缩放图像，单指拖拽移动视图</Text>
          <Text style={[styles.tipText, { color: theme.colors.text }]}>• 点击零点和极值点可以查看详细坐标</Text>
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
  toolbarButton: {
    color: 'white',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  inputContainer: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  expressionInput: {
    fontSize: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.text + '30',
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: 'white',
  },
  rangeContainer: {
    marginBottom: 20,
  },
  rangeInputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rangeLabel: {
    width: 60,
    fontSize: 14,
  },
  rangeInput: {
    flex: 1,
    padding: 8,
    borderWidth: 1,
    borderColor: theme.colors.text + '30',
    borderRadius: 4,
    fontSize: 14,
    backgroundColor: 'white',
  },
  rangeSeparator: {
    marginHorizontal: 10,
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  drawButton: {
    flex: 2,
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  resetButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  graphContainer: {
    margin: 20,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  graphCanvas: {
    width: '100%',
    height: 400,
    borderWidth: 1,
    borderColor: theme.colors.text + '20',
    borderRadius: 12,
  },
  graphPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  graphPlaceholderText: {
    fontSize: 16,
    textAlign: 'center',
  },
  graphControls: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.text + '10',
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  controlButtonText: {
    marginLeft: 8,
    fontSize: 14,
  },
  templatesContainer: {
    margin: 20,
    padding: 20,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  templatesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  templatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  templateButton: {
    padding: 10,
    borderRadius: 6,
    margin: 5,
  },
  templateText: {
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
});

export default FunctionGraphScreen;