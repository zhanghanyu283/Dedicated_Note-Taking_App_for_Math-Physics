import AsyncStorage from '@react-native-async-storage/async-storage';

// 存储键名
const STORAGE_KEYS = {
  FAVORITE_CONSTANTS: 'favorite_math_constants',
  RECENTLY_USED: 'recently_used_constants'
};

// 预定义的数学常数
const PREDEFINED_CONSTANTS = [
  {
    id: 'pi',
    name: '圆周率 (π)',
    value: '3.141592653589793',
    description: '圆的周长与直径的比值',
    symbol: 'π',
    category: '几何'
  },
  {
    id: 'e',
    name: '自然对数的底 (e)',
    value: '2.718281828459045',
    description: '自然对数的底数，在微积分、概率统计等领域有广泛应用',
    symbol: 'e',
    category: '分析'
  },
  {
    id: 'sqrt2',
    name: '根号2 (√2)',
    value: '1.4142135623730951',
    description: '2的平方根，等腰直角三角形斜边与直角边的比值',
    symbol: '√2',
    category: '代数'
  },
  {
    id: 'phi',
    name: '黄金比例 (φ)',
    value: '1.618033988749895',
    description: '在自然、艺术和建筑中广泛出现的比例关系',
    symbol: 'φ',
    category: '代数'
  },
  {
    id: 'gamma',
    name: '欧拉-马歇罗尼常数 (γ)',
    value: '0.5772156649015329',
    description: '调和级数与自然对数之间的差值的极限',
    symbol: 'γ',
    category: '分析'
  },
  {
    id: 'catalan',
    name: '卡塔兰常数 (G)',
    value: '0.915965594177219',
    description: '出现在组合数学和数论中的重要常数',
    symbol: 'G',
    category: '数论'
  },
  {
    id: 'avogadro',
    name: '阿伏伽德罗常数',
    value: '6.02214076 × 10²³',
    description: '1摩尔任何物质所含的基本单元数',
    symbol: 'N_A',
    category: '物理'
  },
  {
    id: 'planck',
    name: '普朗克常数',
    value: '6.62607015 × 10⁻³⁴',
    description: '量子力学中的基本常数，描述量子化的大小',
    symbol: 'h',
    category: '物理'
  },
  {
    id: 'speedoflight',
    name: '光速',
    value: '299792458',
    description: '真空中光的传播速度',
    symbol: 'c',
    unit: 'm/s',
    category: '物理'
  },
  {
    id: 'gravity',
    name: '重力加速度',
    value: '9.80665',
    description: '地球表面的平均重力加速度',
    symbol: 'g',
    unit: 'm/s²',
    category: '物理'
  }
];

// 单位换算器配置
const UNIT_CONVERTERS = [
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
  }
];

class MathConstantsService {
  constructor() {
    this.constants = PREDEFINED_CONSTANTS;
    this.unitConverters = UNIT_CONVERTERS;
  }

  // 获取所有数学常数
  getAllConstants() {
    return this.constants;
  }

  // 根据ID获取数学常数
  getConstantById(id) {
    return this.constants.find(constant => constant.id === id) || null;
  }

  // 根据类别获取数学常数
  getConstantsByCategory(category) {
    return this.constants.filter(constant => constant.category === category);
  }

  // 获取所有类别
  getAllCategories() {
    const categories = [...new Set(this.constants.map(constant => constant.category))];
    return categories.sort();
  }

  // 搜索数学常数
  searchConstants(query) {
    if (!query || query.trim() === '') {
      return this.constants;
    }

    const lowerQuery = query.toLowerCase().trim();
    return this.constants.filter(constant => 
      constant.name.toLowerCase().includes(lowerQuery) ||
      constant.description.toLowerCase().includes(lowerQuery) ||
      constant.symbol.toLowerCase().includes(lowerQuery) ||
      constant.category.toLowerCase().includes(lowerQuery)
    );
  }

  // 标记常数为收藏
  async toggleFavorite(id) {
    try {
      const favorites = await this.getFavoriteConstants();
      const index = favorites.indexOf(id);
      
      if (index > -1) {
        // 移除收藏
        favorites.splice(index, 1);
      } else {
        // 添加收藏
        favorites.push(id);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITE_CONSTANTS, JSON.stringify(favorites));
      return favorites;
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      throw error;
    }
  }

  // 获取收藏的常数
  async getFavoriteConstants() {
    try {
      const favoritesJson = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITE_CONSTANTS);
      return favoritesJson ? JSON.parse(favoritesJson) : [];
    } catch (error) {
      console.error('获取收藏常数失败:', error);
      return [];
    }
  }

  // 记录最近使用的常数
  async recordRecentUse(id) {
    try {
      const recents = await this.getRecentlyUsedConstants();
      
      // 移除已存在的ID（为了将其移到最前面）
      const index = recents.indexOf(id);
      if (index > -1) {
        recents.splice(index, 1);
      }
      
      // 添加到最前面
      recents.unshift(id);
      
      // 限制最近使用列表的大小
      const maxRecentItems = 20;
      if (recents.length > maxRecentItems) {
        recents.splice(maxRecentItems);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.RECENTLY_USED, JSON.stringify(recents));
      return recents;
    } catch (error) {
      console.error('记录最近使用失败:', error);
      throw error;
    }
  }

  // 获取最近使用的常数
  async getRecentlyUsedConstants() {
    try {
      const recentsJson = await AsyncStorage.getItem(STORAGE_KEYS.RECENTLY_USED);
      return recentsJson ? JSON.parse(recentsJson) : [];
    } catch (error) {
      console.error('获取最近使用常数失败:', error);
      return [];
    }
  }

  // 获取所有单位换算器
  getAllUnitConverters() {
    return this.unitConverters;
  }

  // 根据ID获取单位换算器
  getUnitConverterById(id) {
    return this.unitConverters.find(converter => converter.id === id) || null;
  }

  // 执行单位转换
  convertUnit(converterId, value, fromUnit, toUnit) {
    const converter = this.getUnitConverterById(converterId);
    if (!converter) {
      return value;
    }
    
    return converter.convert(value, fromUnit, toUnit);
  }

  // 获取常数的LaTeX表示
  getConstantLatex(constantId) {
    const constant = this.getConstantById(constantId);
    if (!constant) {
      return '';
    }
    
    // 根据常数类型返回合适的LaTeX表示
    switch (constantId) {
      case 'pi':
        return '\\\\pi';
      case 'e':
        return 'e';
      case 'sqrt2':
        return '\\\\sqrt{2}';
      case 'phi':
        return '\\\\phi';
      case 'gamma':
        return '\\\\gamma';
      case 'catalan':
        return 'G';
      case 'avogadro':
        return 'N_A';
      case 'planck':
        return 'h';
      case 'speedoflight':
        return 'c';
      case 'gravity':
        return 'g';
      default:
        return constant.symbol || '';
    }
  }
}

// 创建单例实例
const mathConstantsService = new MathConstantsService();

export default mathConstantsService;
export { PREDEFINED_CONSTANTS, UNIT_CONVERTERS, STORAGE_KEYS };