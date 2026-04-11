import React from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarIcon from '../components/layout/TabBarIcon';
import { colors } from '../constants/colors';
import { useAuth } from '../hooks/useAuth';
import { isManagement } from '../utils/roleUtils';

import DashboardScreen from '../screens/dashboard/DashboardScreen';
import AttendanceStack from './AttendanceStack';
import LeaveStack from './LeaveStack';
import EmployeeStack from './EmployeeStack';
import MenuStack from './MenuStack';

const Tab = createBottomTabNavigator();

const MainNavigator = () => {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const showTeamTab = isManagement(user?.role);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => (
          <TabBarIcon routeName={route.name} focused={focused} color={color} size={size} />
        ),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '800',
          marginBottom: 10,
          letterSpacing: 0.2,
          textTransform: 'uppercase'
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          position: 'absolute',
          bottom: insets.bottom > 0 ? insets.bottom : 20,
          marginHorizontal: 16,
          height: 72,
          borderRadius: 30,
          borderTopWidth: 0,
          paddingTop: 10,
          paddingBottom: 0,
          // Premium Multi-Layer Shadows
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 20 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 15,
          borderWidth: 1,
          borderColor: colors.border + '30',
        },
      })}
    >
      <Tab.Screen 
        name="DashboardTab" 
        component={DashboardScreen} 
        options={{ title: 'Home' }} 
      />
      <Tab.Screen 
        name="AttendanceTab" 
        component={AttendanceStack} 
        options={{ title: 'Entry' }} 
      />
      <Tab.Screen 
        name="LeavesTab" 
        component={LeaveStack} 
        options={{ title: 'Leaves' }} 
      />
      
      {showTeamTab && (
        <Tab.Screen 
          name="TeamTab" 
          component={EmployeeStack} 
          options={{ title: 'Team' }} 
        />
      )}
      
      <Tab.Screen 
        name="MenuTab" 
        component={MenuStack} 
        options={{ title: 'More' }} 
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
