import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeather } from '../context/WeatherContext';
import { dayName } from '../utils/dayName';
import { colors } from '../utils/theme';
import { corDoClima, describeWeather } from '../utils/weather';

export default function DailyScreen() {
  const { weather, loading, location } = useWeather();

  if (!weather) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        {loading && <ActivityIndicator size="large" color={colors.primary} />}
      </SafeAreaView>
    );
  }

  const d = weather.daily;
  const items = d.time.map((t, i) => ({
    date: t,
    name: dayName(t, i),
    code: d.weather_code[i],
    max: d.temperature_2m_max[i],
    min: d.temperature_2m_min[i],
    rain: d.precipitation_probability_max[i],
  }));

  const menor = Math.min(...items.map((i) => i.min));
  const maior = Math.max(...items.map((i) => i.max));
  const faixa = maior - menor || 1;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Próximos 7 dias</Text>
      <Text style={styles.subtitle}>{location.name}</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.date}
        style={styles.lista}
        renderItem={({ item, index }) => {
          const info = describeWeather(item.code);
          const inicio = ((item.min - menor) / faixa) * 100;
          const largura = ((item.max - item.min) / faixa) * 100;
          return (
            <View style={[styles.row, index > 0 && styles.separador]}>
              <Text style={[styles.day, index === 0 && styles.hoje]}>{item.name}</Text>
              <Ionicons name={info.icon} size={26} color={corDoClima(info.icon)} />
              <View style={styles.rain}>
                {item.rain > 0 && (
                  <>
                    <Ionicons name="water" size={12} color="#38BDF8" />
                    <Text style={styles.rainText}>{item.rain}%</Text>
                  </>
                )}
              </View>
              <Text style={styles.min}>{Math.round(item.min)}°</Text>
              <View style={styles.barra}>
                <View style={[styles.barraCheia, { left: `${inicio}%`, width: `${Math.max(largura, 4)}%` }]} />
              </View>
              <Text style={styles.max}>{Math.round(item.max)}°</Text>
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

  lista: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: colors.card,
    borderRadius: 20, flexGrow: 0,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 16 },
  separador: { borderTopWidth: 1, borderTopColor: colors.line },

  day: { color: colors.text, fontSize: 16, width: 46 },
  hoje: { fontWeight: '700' },
  rain: { flexDirection: 'row', alignItems: 'center', gap: 2, width: 46, justifyContent: 'center' },
  rainText: { color: '#38BDF8', fontSize: 13 },
  min: { color: colors.textSecondary, fontSize: 16, width: 34, textAlign: 'right' },
  barra: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surface2, overflow: 'hidden' },
  barraCheia: { position: 'absolute', top: 0, bottom: 0, borderRadius: 3, backgroundColor: '#38BDF8' },
  max: { color: colors.text, fontSize: 16, fontWeight: '700', width: 34, textAlign: 'right' },
});
