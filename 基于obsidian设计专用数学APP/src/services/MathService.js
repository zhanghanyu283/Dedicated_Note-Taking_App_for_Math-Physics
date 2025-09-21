import { Dimensions, Platform } from 'react-native';

// 获取屏幕尺寸
export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 默认画布尺寸
const CANVAS_WIDTH = SCREEN_WIDTH - 40;
const CANVAS_HEIGHT = 300;

// 数学服务类
class MathService {
  constructor() {
    // 初始化数学服务
    this.precision = 100; // 函数绘图的精度
  }

  // 计算函数值
  calculateFunctionValue(expression, x) {
    try {
      // 安全的函数计算 - 使用沙箱环境避免eval的安全问题
      // 在实际应用中，应该使用更安全的数学表达式解析库
      
      // 替换常见的数学函数缩写
      let safeExpression = expression
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/log/g, 'Math.log10')
        .replace(/ln/g, 'Math.log')
        .replace(/sqrt/g, 'Math.sqrt')
        .replace(/abs/g, 'Math.abs')
        .replace(/pi/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/\^/g, '**'); // 替换幂运算符
      
      // 替换x变量
      safeExpression = safeExpression.replace(/x/g, `(${x})`);
      
      // 使用函数构造器代替eval，增加安全性
      const func = new Function('x', `return ${safeExpression}`);
      const result = func(x);
      
      // 检查结果是否为有效数字
      if (isNaN(result) || !isFinite(result)) {
        return null;
      }
      
      return result;
    } catch (error) {
      console.error('函数计算错误:', error);
      return null;
    }
  }

  // 生成函数图像数据
  generateFunctionGraph(expression, xRange = { min: -10, max: 10 }, yRange = { min: -10, max: 10 }) {
    try {
      const points = [];
      const step = (xRange.max - xRange.min) / this.precision;
      
      for (let i = 0; i <= this.precision; i++) {
        const x = xRange.min + i * step;
        const y = this.calculateFunctionValue(expression, x);
        
        if (y !== null && isFinite(y)) {
          points.push({ x, y });
        }
      }
      
      return points;
    } catch (error) {
      console.error('生成函数图像失败:', error);
      return [];
    }
  }

  // 坐标转换 - 数学坐标到屏幕坐标
  mathToScreen(point, xRange, yRange, canvasWidth = CANVAS_WIDTH, canvasHeight = CANVAS_HEIGHT) {
    const x = ((point.x - xRange.min) / (xRange.max - xRange.min)) * canvasWidth;
    // 注意：屏幕坐标系的Y轴方向与数学坐标系相反
    const y = canvasHeight - ((point.y - yRange.min) / (yRange.max - yRange.min)) * canvasHeight;
    
    return { x, y };
  }

  // 坐标转换 - 屏幕坐标到数学坐标
  screenToMath(point, xRange, yRange, canvasWidth = CANVAS_WIDTH, canvasHeight = CANVAS_HEIGHT) {
    const x = xRange.min + (point.x / canvasWidth) * (xRange.max - xRange.min);
    const y = yRange.min + ((canvasHeight - point.y) / canvasHeight) * (yRange.max - yRange.min);
    
    return { x, y };
  }

  // 查找函数的零点（根）
  findZeros(expression, xRange = { min: -10, max: 10 }, tolerance = 0.0001) {
    const zeros = [];
    const step = (xRange.max - xRange.min) / this.precision;
    
    try {
      for (let i = 0; i < this.precision; i++) {
        const x1 = xRange.min + i * step;
        const x2 = xRange.min + (i + 1) * step;
        
        const y1 = this.calculateFunctionValue(expression, x1);
        const y2 = this.calculateFunctionValue(expression, x2);
        
        if (y1 !== null && y2 !== null) {
          // 检查符号变化，判断是否有零点
          if (y1 * y2 < 0) {
            // 使用二分法更精确地查找零点
            const zero = this.bisectionMethod(expression, x1, x2, tolerance);
            if (zero !== null) {
              // 避免重复添加接近的零点
              if (!zeros.some(z => Math.abs(z - zero) < tolerance * 10)) {
                zeros.push(zero);
              }
            }
          }
          // 检查是否在点上恰好为零
          else if (Math.abs(y1) < tolerance) {
            if (!zeros.some(z => Math.abs(z - x1) < tolerance * 10)) {
              zeros.push(x1);
            }
          }
        }
      }
    } catch (error) {
      console.error('查找零点失败:', error);
    }
    
    return zeros;
  }

  // 二分法求解方程
  bisectionMethod(expression, a, b, tolerance) {
    try {
      let fa = this.calculateFunctionValue(expression, a);
      let fb = this.calculateFunctionValue(expression, b);
      
      if (fa === null || fb === null || fa * fb > 0) {
        return null;
      }
      
      let iterations = 0;
      const maxIterations = 100;
      
      while ((b - a) / 2 > tolerance && iterations < maxIterations) {
        const c = (a + b) / 2;
        const fc = this.calculateFunctionValue(expression, c);
        
        if (fc === null || Math.abs(fc) < tolerance) {
          return c;
        }
        
        if (fa * fc < 0) {
          b = c;
          fb = fc;
        } else {
          a = c;
          fa = fc;
        }
        
        iterations++;
      }
      
      return (a + b) / 2;
    } catch (error) {
      console.error('二分法求解失败:', error);
      return null;
    }
  }

  // 查找函数的极值点
  findExtrema(expression, xRange = { min: -10, max: 10 }, tolerance = 0.0001) {
    const extrema = [];
    const step = (xRange.max - xRange.min) / this.precision;
    
    try {
      // 计算导数的近似值来查找极值点
      for (let i = 1; i < this.precision; i++) {
        const x1 = xRange.min + (i - 1) * step;
        const x2 = xRange.min + i * step;
        const x3 = xRange.min + (i + 1) * step;
        
        const y1 = this.calculateFunctionValue(expression, x1);
        const y2 = this.calculateFunctionValue(expression, x2);
        const y3 = this.calculateFunctionValue(expression, x3);
        
        if (y1 !== null && y2 !== null && y3 !== null) {
          // 检查是否为局部最大值
          if (y2 > y1 && y2 > y3) {
            extrema.push({ x: x2, y: y2, type: 'maximum' });
          }
          // 检查是否为局部最小值
          else if (y2 < y1 && y2 < y3) {
            extrema.push({ x: x2, y: y2, type: 'minimum' });
          }
        }
      }
    } catch (error) {
      console.error('查找极值点失败:', error);
    }
    
    return extrema;
  }

  // 简化数学表达式（模拟实现）
  simplifyExpression(expression) {
    try {
      // 实际应用中应该使用专门的数学表达式简化库
      // 这里仅提供一些基本的简化规则
      let simplified = expression;
      
      // 替换常见的简化情况
      simplified = simplified.replace(/\+0/g, '').replace(/0\+/g, '');
      simplified = simplified.replace(/\-0/g, '').replace(/0\-/g, '-');
      simplified = simplified.replace(/\*1/g, '').replace(/1\*/g, '');
      simplified = simplified.replace(/\/1/g, '');
      
      // 移除多余的括号
      simplified = this.removeRedundantParentheses(simplified);
      
      return simplified;
    } catch (error) {
      console.error('简化表达式失败:', error);
      return expression;
    }
  }

  // 移除多余的括号（简单实现）
  removeRedundantParentheses(expression) {
    // 这个函数的完整实现比较复杂，这里仅提供基本功能
    // 在实际应用中应该使用更复杂的解析器
    let result = expression;
    
    // 移除简单的冗余括号，如 (x) -> x
    const simpleParenthesesRegex = /\(([^()]+)\)/g;
    let match;
    let temp = result;
    
    while ((match = simpleParenthesesRegex.exec(temp)) !== null) {
      const inner = match[1];
      // 检查括号内的内容是否需要括号保护
      if (!this.needsParenthesesProtection(inner)) {
        result = result.replace(match[0], inner);
        temp = result; // 重新开始搜索
        simpleParenthesesRegex.lastIndex = 0;
      }
    }
    
    return result;
  }

  // 检查表达式是否需要括号保护
  needsParenthesesProtection(expression) {
    // 简单判断：如果包含加、减运算符，则可能需要括号保护
    const hasAddSub = /[+-]/.test(expression);
    return hasAddSub;
  }

  // 计算表达式在区间内的积分（使用数值积分）
  calculateIntegral(expression, a, b, method = 'simpson', steps = 1000) {
    try {
      switch (method) {
        case 'simpson':
          return this.simpsonIntegral(expression, a, b, steps);
        case 'trapezoidal':
          return this.trapezoidalIntegral(expression, a, b, steps);
        default:
          return this.simpsonIntegral(expression, a, b, steps);
      }
    } catch (error) {
      console.error('计算积分失败:', error);
      return null;
    }
  }

  // 辛普森积分法
  simpsonIntegral(expression, a, b, steps) {
    if (steps % 2 !== 0) steps++;
    const h = (b - a) / steps;
    let sum = 0;
    
    for (let i = 0; i <= steps; i++) {
      const x = a + i * h;
      const y = this.calculateFunctionValue(expression, x);
      
      if (y === null) return null;
      
      if (i === 0 || i === steps) {
        sum += y;
      } else if (i % 2 === 1) {
        sum += 4 * y;
      } else {
        sum += 2 * y;
      }
    }
    
    return (h / 3) * sum;
  }

  // 梯形积分法
  trapezoidalIntegral(expression, a, b, steps) {
    const h = (b - a) / steps;
    let sum = 0;
    
    for (let i = 0; i <= steps; i++) {
      const x = a + i * h;
      const y = this.calculateFunctionValue(expression, x);
      
      if (y === null) return null;
      
      if (i === 0 || i === steps) {
        sum += y / 2;
      } else {
        sum += y;
      }
    }
    
    return h * sum;
  }

  // 常用数学公式模板
  getCommonFunctionTemplates() {
    return [
      { id: 'linear', name: '线性函数', expression: 'm*x + b' },
      { id: 'quadratic', name: '二次函数', expression: 'a*x^2 + b*x + c' },
      { id: 'cubic', name: '三次函数', expression: 'a*x^3 + b*x^2 + c*x + d' },
      { id: 'sine', name: '正弦函数', expression: 'A*sin(w*x + phi)' },
      { id: 'cosine', name: '余弦函数', expression: 'A*cos(w*x + phi)' },
      { id: 'exponential', name: '指数函数', expression: 'A*e^(k*x)' },
      { id: 'logarithmic', name: '对数函数', expression: 'A*log(x) + B' },
      { id: 'rational', name: '有理函数', expression: '(a*x + b)/(c*x + d)' },
      { id: 'sqrt', name: '平方根函数', expression: 'sqrt(x)' },
      { id: 'abs', name: '绝对值函数', expression: 'abs(x)' }
    ];
  }

  // 常用数学常数
  getMathConstants() {
    return {
      pi: Math.PI,
      e: Math.E,
      sqrt2: Math.SQRT2,
      sqrt3: Math.SQRT3,
      phi: (1 + Math.sqrt(5)) / 2, // 黄金比例
      gamma: 0.5772156649015329 // 欧拉-马歇罗尼常数（近似值）
    };
  }

  // 单位换算
  convertUnit(value, fromUnit, toUnit) {
    try {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) return null;
      
      // 角度/弧度转换
      if (fromUnit === 'degree' && toUnit === 'radian') {
        return numValue * Math.PI / 180;
      } else if (fromUnit === 'radian' && toUnit === 'degree') {
        return numValue * 180 / Math.PI;
      }
      
      // 长度转换（米为基准）
      const lengthConversions = {
        meter: 1,
        centimeter: 0.01,
        millimeter: 0.001,
        kilometer: 1000,
        inch: 0.0254,
        foot: 0.3048,
        yard: 0.9144,
        mile: 1609.344
      };
      
      if (lengthConversions[fromUnit] && lengthConversions[toUnit]) {
        return numValue * lengthConversions[fromUnit] / lengthConversions[toUnit];
      }
      
      // 面积转换（平方米为基准）
      const areaConversions = {
        squareMeter: 1,
        squareCentimeter: 0.0001,
        squareKilometer: 1000000,
        squareInch: 0.00064516,
        squareFoot: 0.092903,
        squareYard: 0.836127,
        acre: 4046.86,
        squareMile: 2589988.11
      };
      
      if (areaConversions[fromUnit] && areaConversions[toUnit]) {
        return numValue * areaConversions[fromUnit] / areaConversions[toUnit];
      }
      
      // 默认返回原值
      return numValue;
    } catch (error) {
      console.error('单位换算失败:', error);
      return null;
    }
  }

  // 检查表达式是否有效
  isValidExpression(expression) {
    try {
      // 简单的有效性检查
      if (!expression || typeof expression !== 'string') {
        return false;
      }
      
      // 尝试计算一个简单的值来验证表达式
      const testValue = this.calculateFunctionValue(expression, 1);
      return testValue !== null && isFinite(testValue);
    } catch (error) {
      console.error('表达式验证失败:', error);
      return false;
    }
  }

  // 格式化数学结果
  formatResult(value, precision = 6) {
    try {
      if (value === null || value === undefined || !isFinite(value)) {
        return '无效值';
      }
      
      // 对于整数，不显示小数部分
      if (Number.isInteger(value)) {
        return value.toString();
      }
      
      // 格式化小数，移除末尾的零
      let formatted = value.toFixed(precision);
      formatted = parseFloat(formatted).toString();
      
      return formatted;
    } catch (error) {
      console.error('格式化结果失败:', error);
      return value.toString();
    }
  }
}

// 创建单例实例
const mathService = new MathService();

export default mathService;
export { CANVAS_WIDTH, CANVAS_HEIGHT };