module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // 添加支持JSX和React特性的插件
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@src': './src',
            '@components': './src/components',
            '@screens': './src/screens',
            '@services': './src/services',
            '@assets': './assets',
          },
        },
      ],
    ],
  };
};