import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@react-native-paper';
import { FontAwesome } from '@expo/vector-icons';

const SettingsScreen = ({ isEyeCareMode, onToggleEyeCareMode }) => {
  const theme = useTheme();

  // 模拟的其他设置选项
  const [settings, setSettings] = React.useState({
    autoSave: true,
    syncWithCloud: true,
    showNotifications: true,
    enableAI: true,
    darkMode: false,
    highContrast: false,
  });

  // 切换设置
  const toggleSetting = (settingName) => {
    setSettings(prev => ({
      ...prev,
      [settingName]: !prev[settingName]
    }));
  };

  // 设置项组件
  const SettingItem = ({ title, description, value, onToggle, icon }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <View style={styles.iconContainer}>
          <FontAwesome name={icon} size={18} color={theme.colors.primary} />
        </View>
        <View style={styles.settingTextContainer}>
          <Text style={[styles.settingTitle, { color: theme.colors.text }]}>{title}</Text>
          {description && (
            <Text style={[styles.settingDescription, { color: theme.colors.text }]}>{description}</Text>
          )}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#767577', true: theme.colors.primary }}
        thumbColor={theme.colors.surface}
        ios_backgroundColor="#767577"
      />
    </View>
  );

  // 分组标题组件
  const SectionTitle = ({ title }) => (
    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title}</Text>
  );

  // 分隔线组件
  const Divider = () => <View style={[styles.divider, { backgroundColor: theme.colors.divider || '#e0e0e0' }]} />;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 基本设置 */}
        <View style={styles.section}>
          <SectionTitle title="基本设置" />
          <Divider />
          
          <SettingItem
            title="护眼模式"
            description="使用米色背景减轻眼睛疲劳"
            value={isEyeCareMode}
            onToggle={onToggleEyeCareMode}
            icon="eye"
          />
          
          <SettingItem
            title="深色模式"
            description="使用深色背景减少屏幕亮度"
            value={settings.darkMode}
            onToggle={() => toggleSetting('darkMode')}
            icon="moon-o"
          />
          
          <SettingItem
            title="高对比度"
            description="增加界面元素对比度"
            value={settings.highContrast}
            onToggle={() => toggleSetting('highContrast')}
            icon="adjust"
          />
        </View>

        {/* 功能设置 */}
        <View style={styles.section}>
          <SectionTitle title="功能设置" />
          <Divider />
          
          <SettingItem
            title="自动保存"
            description="定时自动保存笔记内容"
            value={settings.autoSave}
            onToggle={() => toggleSetting('autoSave')}
            icon="floppy-o"
          />
          
          <SettingItem
            title="云同步"
            description="自动将笔记同步到云端"
            value={settings.syncWithCloud}
            onToggle={() => toggleSetting('syncWithCloud')}
            icon="cloud-upload"
          />
          
          <SettingItem
            title="通知提醒"
            description="接收新消息和更新通知"
            value={settings.showNotifications}
            onToggle={() => toggleSetting('showNotifications')}
            icon="bell-o"
          />
        </View>

        {/* AI功能设置 */}
        <View style={styles.section}>
          <SectionTitle title="AI功能" />
          <Divider />
          
          <SettingItem
            title="启用AI助手"
            description="使用AI提供数学公式解析和建议"
            value={settings.enableAI}
            onToggle={() => toggleSetting('enableAI')}
            icon="robot"
          />
        </View>

        {/* 其他设置区域 */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
              关于我们
            </Text>
            <FontAwesome name="chevron-right" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
          
          <Divider />
          
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
              帮助与支持
            </Text>
            <FontAwesome name="chevron-right" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* 版本信息 */}
        <View style={styles.footer}>
          <Text style={[styles.versionText, { color: theme.colors.text }]}>
            数学笔记大师 v1.0.0
          </Text>
          <Text style={[styles.copyrightText, { color: theme.colors.text }]}>
            © 2024 数学笔记大师团队 保留所有权利
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: 8,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    opacity: 0.7,
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  actionButtonText: {
    fontSize: 16,
  },
  footer: {
    marginTop: 24,
    marginBottom: 40,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
    opacity: 0.6,
  },
});

export default SettingsScreen;