/**
 * Main Navigator - Bottom Tabs
 * Navegación principal con las 3 pantallas: Home, Inventory, Metrics
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { HomeScreen } from '../screens/Home/HomeScreen';
import { InventoryScreen } from '../screens/Inventory/InventoryScreen';
import { MetricsScreen } from '../screens/Metrics/MetricsScreen';
import { MainTabParamList } from '../types';
import { COLORS, TYPOGRAPHY } from '../constants/theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainNavigator: React.FC = () => {
  const handleTabPress = () => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.cardBackground,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: COLORS.blue,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: {
          fontSize: TYPOGRAPHY.fontSize.xs,
          fontWeight: TYPOGRAPHY.fontWeight.medium,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Asistente',
          tabBarIcon: ({ color }) => <TabIcon icon="🤖" color={color} />,
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          tabBarLabel: 'Inventario',
          tabBarIcon: ({ color }) => <TabIcon icon="🚗" color={color} />,
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tab.Screen
        name="Metrics"
        component={MetricsScreen}
        options={{
          tabBarLabel: 'Métricas',
          tabBarIcon: ({ color }) => <TabIcon icon="📊" color={color} />,
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
    </Tab.Navigator>
  );
};

// Componente de ícono para tabs
const TabIcon: React.FC<{ icon: string; color: string }> = ({ icon }) => {
  return <Text style={{ fontSize: 24 }}>{icon}</Text>;
};
