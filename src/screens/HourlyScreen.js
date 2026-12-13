import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWeather } from '../context/WeatherContext';
import { colors } from '../utils/theme';
import { corDoClima, describeWeather } from '../utils/weather';

export default function HourlyScreen() {
  const { weather, loading, location } = useWeather();

  if (!weather) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        {loading && <ActivityIndicator size="large" color={colors.primary} />}
      </SafeAreaView>
    );
  }

  const h = weather.hourly;
  const start = Math.max(0, h.time.findIndex((t) => t >= weather.current.time));
  const items = h.time.slice(start, start + 24).map((t, i) => ({
    time: t,
    temp: h.temperature_2m[start + i],
    code: h.weather_code[start + i],
    rain: h.precipitation_probability[start + i],
  }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Próximas 24 horas</Text>
      <Text style={styles.subtitle}>{location.name}</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.time}
        style={styles.lista}
        renderItem={({ item, index }) => {
          const icon = describeWeather(item.code).icon;
          return (
            <View style={[styles.row, index === 0 && styles.agora, index > 1 && styles.separador]}>
              <Text style={[styles.hour, index === 0 && styles.agoraTexto]}>
                {index === 0 ? 'Agora' : item.time.slice(11, 16)}
              </Text>
              <Ionicons name={icon} size={26} color={corDoClima(icon)} />
              <View style={styles.rain}>
                {item.rain > 0 && (
                  <>
                    <Ionicons name="water" size={12} color="#38BDF8" />
                    <Text style={styles.rainText}>{item.rain}%</Text>
                  </>
                )}
              </View>
              <Text style={styles.temp}>{Math.round(item.temp)}°</Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 24, fontWeight: '700', paddingHorizontal: 16, paddingTop: 16 },
  subtitle: { color: colors.textSecondary, fontSize: 15, paddingHorizontal: 16, marginBottom: 12 },

  lista: { marginHorizontal: 16, marginBottom: 16, backgroundColor: colors.card, borderRadius: 20 },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 16,
  },
  separador: { borderTopWidth: 1, borderTopColor: colors.line },
  agora: { borderWidth: 2, borderColor: colors.accent, borderRadius: 20 },
  agoraTexto: { fontWeight: '700' },

  hour: { color: colors.text, fontSize: 16, width: 60 },
  rain: { flexDirection: 'row', alignItems: 'center', gap: 3, width: 56, justifyContent: 'center' },
  rainText: { color: '#38BDF8', fontSize: 14 },
  temp: { color: colors.text, fontSize: 18, fontWeight: '700', width: 50, textAlign: 'right' },
});
