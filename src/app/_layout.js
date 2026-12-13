import React from 'react';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { WeatherProvider, useWeather } from '../context/WeatherContext';
import AlertaPopup from '../components/AlertaPopup';
import { emAlerta } from '../utils/risco';
import { colors } from '../utils/theme';

const tab = (title, icon) => ({
  title,
  tabBarIcon: ({ color }) => <Ionicons name={icon} size={24} color={color} />,
});

function Abas() {
  const { risco } = useWeather();
  const alerta = emAlerta(risco);
  const insets = useSafeAreaInsets();

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.line,
            height: 72 + insets.bottom,
            paddingTop: 6,
            paddingBottom: insets.bottom + 10,
          },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
        }}
      >
        <Tabs.Screen name="index" options={tab('Agora', 'partly-sunny-outline')} />
        <Tabs.Screen name="hourly" options={tab('Por hora', 'time-outline')} />
        <Tabs.Screen name="daily" options={tab('7 dias', 'calendar-outline')} />
        <Tabs.Screen name="search" options={tab('Cidades', 'search-outline')} />
        <Tabs.Screen
          name="prepare"
          options={{
            ...tab('Preparar', 'shield-checkmark-outline'),
            tabBarBadge: alerta ? '!' : undefined,
            tabBarBadgeStyle: { backgroundColor: '#FB923C' },
          }}
        />
      </Tabs>
      <AlertaPopup />
    </>
  );
}

export default function RootLayout() {
  return (
    <WeatherProvider>
      <StatusBar style="light" />
      <Abas />
    </WeatherProvider>
  );
}
