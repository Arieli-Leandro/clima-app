import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWeather } from '../context/WeatherContext';
import { searchCities } from '../services/weatherApi';
import { colors } from '../utils/theme';

export default function SearchScreen() {
  const router = useRouter();
  const { load, locateMe } = useWeather();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function onSearch() {
    const q = query.trim();
    if (q.length < 2) {
      setMessage('Digite pelo menos 2 letras.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const found = await searchCities(q);
      setResults(found);
      if (found.length === 0) setMessage('Nenhuma cidade encontrada. Confira o nome digitado.');
    } catch (e) {
      setResults([]);
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function choose(city) {
    await load(city);
    router.navigate('/');
  }

  async function chooseMyLocation() {
    await locateMe();
    router.navigate('/');
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.title}>Cidades</Text>

      <View style={styles.busca}>
        <Ionicons name="search" size={22} color={colors.textSecondary} />
        <TextInput
          style={styles.input}
          placeholder="Buscar cidade (ex.: Londrina)"
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={onSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.btn} onPress={onSearch}>
          <Text style={styles.btnText}>Buscar</Text>
        </Pressable>
        <Pressable style={styles.btnAlt} onPress={chooseMyLocation}>
          <Ionicons name="locate" size={20} color={colors.accent} />
          <Text style={styles.btnAltText}>Usar minha localização</Text>
        </Pressable>
      </View>

      {busy && <ActivityIndicator color={colors.accent} style={{ marginTop: 16 }} />}
      {!!message && <Text style={styles.message}>{message}</Text>}

      {results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(c) => c.id}
          style={styles.lista}
          renderItem={({ item, index }) => (
            <Pressable style={[styles.item, index > 0 && styles.separador]} onPress={() => choose(item)}>
              <Ionicons name="location" size={22} color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemSub}>{[item.admin1 || item.region, item.country].filter(Boolean).join(' · ')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  title: { color: colors.text, fontSize: 24, fontWeight: '700', paddingTop: 16, marginBottom: 12 },

  busca: {
    flexDirection: 'row', alignItems: 'center', gap: 10, height: 52,
    backgroundColor: colors.card, borderRadius: 14, paddingHorizontal: 14,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, height: 52 },

  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn: {
    backgroundColor: colors.accent, borderRadius: 14, paddingHorizontal: 20,
    height: 48, alignItems: 'center', justifyContent: 'center',
  },
  btnText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  btnAlt: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: colors.accent, borderRadius: 14, height: 48,
  },
  btnAltText: { color: colors.accent, fontSize: 15, fontWeight: '700' },

  message: { color: colors.text, marginTop: 14 },

  lista: { marginTop: 16, marginBottom: 16, backgroundColor: colors.card, borderRadius: 18, flexGrow: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  separador: { borderTopWidth: 1, borderTopColor: colors.line },
  itemName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  itemSub: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
});
