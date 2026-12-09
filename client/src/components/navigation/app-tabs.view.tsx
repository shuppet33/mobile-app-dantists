import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { COLORS } from '$constants/colors.constants';

import { getTabBarStyle, TAB_LABEL_STYLE } from './app-tabs.styles';

export const AppTabs = () => {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.muted,
                tabBarStyle: getTabBarStyle(insets.bottom),
                tabBarLabelStyle: TAB_LABEL_STYLE,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Главная',
                    tabBarIcon: ({ color, size }) => (
                        <Feather
                            name="home"
                            color={typeof color === 'string' ? color : COLORS.muted}
                            size={size}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="doctors"
                options={{
                    title: 'Врачи',
                    tabBarIcon: ({ color, size }) => (
                        <Feather
                            name="users"
                            color={typeof color === 'string' ? color : COLORS.muted}
                            size={size}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="appointments"
                options={{
                    title: 'Мои записи',
                    tabBarIcon: ({ color, size }) => (
                        <Feather
                            name="calendar"
                            color={typeof color === 'string' ? color : COLORS.muted}
                            size={size}
                        />
                    ),
                }}
            />
        </Tabs>
    );
};
