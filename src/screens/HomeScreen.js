import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWeather } from '../context/WeatherContext';
import { colors } from '../utils/theme';
import { corDoClima, describeWeather } from '../utils/weather';
import { NIVEIS } from '../utils/risco';

export default function HomeScreen() {
  const { location, weather, loading, error, refresh, demo, toggleDemo, risco } = useWeather();

  if (loading && !weather) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error && !weather) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.error}>{error}</Text>
        <Text style={styles.link} onPress={refresh}>Tentar novamente</Text>
      </SafeAreaView>
    );
  }

  const c = weather.current;
  const info = describeWeather(c.weather_code);
  const max = Math.round(weather.daily.temperature_2m_max[0]);
  const min = Math.round(weather.daily.temperature_2m_min[0]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} />}
      >
        <Text style={styles.city}>{location.name}</Text>
        <Text style={styles.country}>
          {location.country ? `${location.country} · ` : ''}Atualizado às {c.time.slice(11, 16)}
        </Text>

        <View style={styles.principal}>
          <Ionicons name={info.icon} size={110} color={corDoClima(info.icon)} />
          <Text style={styles.temp}>{Math.round(c.temperature_2m)}°</Text>
          <Text style={styles.desc}>{info.label}</Text>
          <Text style={styles.maxMin}>Máx {max}° · Mín {min}°</Text>
        </View>

        <View style={styles.row}>
          <Stat icon="thermometer" label="Sensação" value={`${Math.round(c.apparent_temperature)}°`} />
          <Stat icon="water" label="Umidade" value={`${c.relative_humidity_2m}%`} />
          <Stat icon="flag" label="Vento" value={`${Math.round(c.wind_speed_10m)} km/h`} />
        </View>

        {risco.nivel > 0 && (
          <Pressable
            style={[styles.aviso, { backgroundColor: CORES_RISCO[risco.nivel] }]}
            onPress={() => router.push({ pathname: '/prepare', params: { modo: 'alerta', t: Date.now() } })}
          >
            <Ionicons name="warning" size={28} color="#0F172A" />
            <View style={{ flex: 1 }}>
              <Text style={styles.avisoTitulo}>{NIVEIS[risco.nivel]}: {risco.motivo}</Text>
              <Text style={styles.avisoTexto}>Previsto para {risco.hora.slice(11, 16)}. Toque para ver o que fazer.</Text>
              {demo && <Text style={styles.avisoTexto}>Simulação do temporal de 21/09/2026</Text>}
            </View>
          </Pressable>
        )}

        <Text style={styles.demoLink} onPress={toggleDemo}>
          {demo ? 'Desligar modo demonstração' : 'Modo demonstração'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const CORES_RISCO = ['', '#FACC15', '#FB923C', '#F87171'];

function Stat({ icon, label, value }) {
  return (
    <View style={styles.stat}>
      <View style={styles.statIcone}>
        <Ionicons name={icon} size={20} color={colors.accent} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 32 },

  city: { color: colors.text, fontSize: 32, fontWeight: '700', marginTop: 8 },
  country: { color: colors.textSecondary, fontSize: 15, marginTop: 2 },

  principal: {
    backgroundColor: colors.card, borderRadius: 24, padding: 24,
    alignItems: 'center', marginTop: 20,
  },
  temp: { color: colors.text, fontSize: 88, fontWeight: '200', marginTop: 4 },
  desc: { color: colors.text, fontSize: 20 },
  maxMin: { color: colors.textSecondary, fontSize: 16, marginTop: 6 },

  row: { flexDirection: 'row', gap: 12, marginTop: 12 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 18, padding: 14, alignItems: 'center', gap: 6 },
  statIcone: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface2,
    alignItems: 'center', justifyContent: 'center',
  },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '700' },
  statLabel: { color: colors.textSecondary, fontSize: 12, letterSpacing: 1 },

  error: { color: '#F87171', fontSize: 16, marginBottom: 12 },
  link: { color: colors.primary, fontSize: 16 },

  aviso: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 16, marginTop: 16 },
  avisoTitulo: { color: '#0F172A', fontSize: 17, fontWeight: '700' },
  avisoTexto: { color: '#0F172A', fontSize: 14 },
  demoLink: {
    color: colors.textSecondary, fontSize: 14, marginTop: 24,
    textDecorationLine: 'underline', textAlign: 'center',
  },
});
