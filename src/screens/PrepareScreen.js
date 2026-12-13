import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cidadeAtual } from '../data/cidades';
import { useWeather } from '../context/WeatherContext';
import { CORES_RISCO } from '../components/AlertaPopup';
import { progresso } from '../utils/checklist';
import { colors } from '../utils/theme';

export default function PrepareScreen() {
  const params = useLocalSearchParams();
  const [modo, setModo] = useState('preparar');
  const [marcados, setMarcados] = useState({});
  const [acoes, setAcoes] = useState({});
  const [guiaAberto, setGuiaAberto] = useState(null);
  const cidade = cidadeAtual;
  const { risco } = useWeather();
  const scrollRef = useRef(null);
  const guiasY = useRef(0);

  useEffect(() => {
    if (params.modo === 'alerta') setModo('alerta');
    if (params.ir === 'guias') {
      setTimeout(() => scrollRef.current && scrollRef.current.scrollTo({ y: guiasY.current, animated: true }), 300);
    }
  }, [params.modo, params.t]);

  useEffect(() => {
    AsyncStorage.getItem('checklist').then((v) => {
      if (v) setMarcados(JSON.parse(v));
    });
    AsyncStorage.getItem('acoes').then((v) => {
      if (v) setAcoes(JSON.parse(v));
    });
  }, []);

  function marcarItem(id) {
    const novo = { ...marcados, [id]: !marcados[id] };
    setMarcados(novo);
    AsyncStorage.setItem('checklist', JSON.stringify(novo));
  }

  function marcarAcao(id) {
    const novo = { ...acoes, [id]: !acoes[id] };
    setAcoes(novo);
    AsyncStorage.setItem('acoes', JSON.stringify(novo));
  }

  function ligar(telefone) {
    Linking.openURL(`tel:${telefone}`);
  }

  const pct = progresso(cidade.checklist, marcados);
  const cor = CORES_RISCO[risco ? risco.nivel : 0];
  const feitas = cidade.acoesAlerta.filter((a) => acoes[a.id]).length;
  const guia = cidade.guias.find((g) => g.id === guiaAberto);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Preparar</Text>
        <Text style={styles.subtitle}>{cidade.nome} - {cidade.estado} · funciona sem internet</Text>

        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, modo === 'preparar' && styles.tabOn]}
            onPress={() => setModo('preparar')}
          >
            <Text style={[styles.tabText, modo === 'preparar' && styles.tabTextOn]}>Se prepare</Text>
          </Pressable>
          <Pressable
            style={[styles.tab, modo === 'alerta' && styles.tabAlerta]}
            onPress={() => setModo('alerta')}
          >
            <Text style={[styles.tabText, modo === 'alerta' && styles.tabTextOn]}>Alerta chegou</Text>
          </Pressable>
        </View>

        {modo === 'preparar' ? (
          <View>
            <Text style={styles.section}>O que você já tem em casa?</Text>
            <View style={styles.barra}>
              <View style={[styles.barraCheia, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.pct}>{pct}% pronto</Text>
            {cidade.checklist.map((item) => (
              <Item key={item.id} texto={item.texto} feito={marcados[item.id]} onPress={() => marcarItem(item.id)} />
            ))}
          </View>
        ) : (
          <View>
            <View style={[styles.faixa, { backgroundColor: cor }]}>
              <Ionicons name="warning" size={32} color="#0F172A" />
              <Text style={styles.faixaTitulo}>Faça agora</Text>
              <Text style={styles.faixaContador}>{feitas} de {cidade.acoesAlerta.length} feitos</Text>
            </View>
            <View style={styles.grade}>
              {cidade.acoesAlerta.map((a) => {
                const feito = acoes[a.id];
                return (
                  <Pressable
                    key={a.id}
                    style={[styles.acao, feito && styles.acaoFeita]}
                    onPress={() => marcarAcao(a.id)}
                  >
                    {feito && <Ionicons name="checkmark-circle" size={28} color="#4ADE80" style={styles.check} />}
                    <Ionicons name={a.icone} size={40} color={feito ? '#4ADE80' : colors.text} />
                    <Text style={styles.acaoTexto} numberOfLines={2}>{a.curto}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View onLayout={(e) => (guiasY.current = e.nativeEvent.layout.y)}>
          <Text style={styles.section}>Guias rápidos</Text>
          <View style={styles.guiasLinha}>
            {cidade.guias.map((g) => (
              <Pressable
                key={g.id}
                style={[styles.guiaCartao, guiaAberto === g.id && styles.guiaCartaoAberto]}
                onPress={() => setGuiaAberto(guiaAberto === g.id ? null : g.id)}
              >
                <Ionicons name={g.icone} size={36} color={guiaAberto === g.id ? '#FB923C' : colors.text} />
                <Text style={styles.guiaTitulo}>{g.titulo}</Text>
              </Pressable>
            ))}
          </View>
          {guia && (
            <View style={styles.guia}>
              {guia.itens.map((item) => (
                <Text key={item} style={styles.guiaItem}>• {item}</Text>
              ))}
            </View>
          )}
        </View>

        <Text style={styles.section}>Telefones úteis</Text>
        {cidade.contatos.map((c) => {
          const semNumero = c.telefone.includes('CONFIRMAR');
          return (
            <View key={c.nome} style={styles.contato}>
              <View style={{ flex: 1 }}>
                <Text style={styles.contatoNome}>{c.nome}</Text>
                <Text style={styles.contatoTel}>{c.telefone}</Text>
              </View>
              {!semNumero && (
                <Pressable style={styles.ligar} onPress={() => ligar(c.telefone)}>
                  <Ionicons name="call" size={22} color={colors.background} />
                  <Text style={styles.ligarText}>Ligar</Text>
                </Pressable>
              )}
            </View>
          );
        })}

        <Pressable style={styles.sms} onPress={() => Linking.openURL(`sms:${cidade.alertaSms.numero}`)}>
          <Ionicons name="chatbox-ellipses" size={22} color={colors.text} />
          <Text style={styles.smsText}>{cidade.alertaSms.texto}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Item({ texto, feito, onPress }) {
  return (
    <Pressable style={styles.item} onPress={onPress}>
      <Ionicons
        name={feito ? 'checkbox' : 'square-outline'}
        size={28}
        color={feito ? '#4ADE80' : colors.textSecondary}
      />
      <Text style={[styles.itemText, feito && styles.itemFeito]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginBottom: 16 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  tab: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center' },
  tabOn: { backgroundColor: colors.primary },
  tabAlerta: { backgroundColor: '#FB923C' },
  tabText: { color: colors.text, fontSize: 17, fontWeight: '600' },
  tabTextOn: { color: colors.background },
  section: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 20, marginBottom: 10 },
  barra: { height: 14, borderRadius: 7, backgroundColor: colors.card, overflow: 'hidden' },
  barraCheia: { height: 14, backgroundColor: '#4ADE80' },
  pct: { color: colors.textSecondary, fontSize: 15, marginTop: 6, marginBottom: 8 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8,
  },
  itemText: { color: colors.text, fontSize: 17, flex: 1 },
  itemFeito: { color: colors.textSecondary },
  faixa: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, padding: 16, marginTop: 16, marginBottom: 12 },
  faixaTitulo: { color: '#0F172A', fontSize: 22, fontWeight: '700', flex: 1 },
  faixaContador: { color: '#0F172A', fontSize: 15, fontWeight: '700' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  acao: {
    width: '47%', flexGrow: 1, aspectRatio: 1, backgroundColor: colors.card, borderRadius: 18,
    padding: 16, alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 3, borderColor: colors.card,
  },
  acaoFeita: { borderColor: '#4ADE80', backgroundColor: '#273449' },
  check: { position: 'absolute', top: 10, right: 10 },
  acaoTexto: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  guiasLinha: { flexDirection: 'row', gap: 12 },
  guiaCartao: {
    flex: 1, minHeight: 110, backgroundColor: colors.card, borderRadius: 18, padding: 10,
    alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 2, borderColor: colors.card,
  },
  guiaCartaoAberto: { borderColor: '#FB923C' },
  guiaTitulo: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  guia: { backgroundColor: colors.card, borderRadius: 18, padding: 16, marginTop: 12, gap: 10 },
  guiaItem: { color: colors.text, fontSize: 17 },
  contato: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8,
  },
  contatoNome: { color: colors.text, fontSize: 17, fontWeight: '600' },
  contatoTel: { color: colors.textSecondary, fontSize: 16 },
  ligar: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#4ADE80', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16,
  },
  ligarText: { color: colors.background, fontSize: 16, fontWeight: '700' },
  sms: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, marginTop: 12,
  },
  smsText: { color: colors.text, fontSize: 15, flex: 1 },
});
