import React, { useEffect, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useWeather } from '../context/WeatherContext';
import { cidadeAtual } from '../data/cidades';
import { chaveAlerta, NIVEIS } from '../utils/risco';

export const CORES_RISCO = ['#FB923C', '#FACC15', '#FB923C', '#F87171'];
const ESCURO = '#0F172A';

export default function AlertaPopup() {
  const { risco, demo } = useWeather();
  const [ultimaChave, setUltimaChave] = useState(null);
  const [visivel, setVisivel] = useState(false);
  const [aberto, setAberto] = useState(null);

  const chave = chaveAlerta(risco);

  useEffect(() => {
    if (chave && chave !== ultimaChave) {
      setUltimaChave(chave);
      setAberto(null);
      setVisivel(true);
      irPara('alerta');
    }
    if (!chave) {
      setUltimaChave(null);
      setVisivel(false);
    }
  }, [chave]);

  function irPara(destino) {
    router.navigate({ pathname: '/prepare', params: { modo: 'alerta', ir: destino, t: Date.now() } });
  }

  function fechar(destino) {
    setVisivel(false);
    irPara(destino);
  }

  function tocar(acao) {
    if (acao.telefone) {
      Linking.openURL(`tel:${acao.telefone}`);
      return;
    }
    setAberto(aberto === acao.id ? null : acao.id);
  }

  function detalhes(acao) {
    if (acao.guia) {
      const guia = cidadeAtual.guias.find((g) => g.id === acao.guia);
      return guia ? guia.itens.slice(0, 5) : [];
    }
    if (acao.detalhe) return cidadeAtual[acao.detalhe].slice(0, 5);
    return [];
  }

  if (!chave) return null;

  const cor = CORES_RISCO[risco.nivel];
  const motivo = risco.motivo.replace('Rajadas de até', 'Rajadas de');
  const hora = risco.hora ? risco.hora.slice(11, 13) + 'h' : '';

  return (
    <Modal visible={visivel} animationType="slide" onRequestClose={() => fechar('alerta')}>
      <View style={styles.tela}>
        <SafeAreaView edges={['top']} style={[styles.faixa, { backgroundColor: cor }]}>
          <Ionicons name="warning" size={64} color={ESCURO} />
          <Text style={styles.nivel}>{NIVEIS[risco.nivel].toUpperCase()}</Text>
          <Text style={styles.motivo}>{motivo} · {hora}</Text>
          {demo && <Text style={styles.simulacao}>Simulação: temporal de 21/09/2026</Text>}
        </SafeAreaView>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.titulo}>Faça agora</Text>

          {cidadeAtual.acoesRapidas.map((acao) => {
            const estaAberto = aberto === acao.id;
            return (
              <View key={acao.id} style={[styles.cartao, { borderColor: cor }]}>
                <Pressable style={styles.cartaoLinha} onPress={() => tocar(acao)}>
                  <View style={[styles.circulo, { backgroundColor: cor }]}>
                    <Ionicons name={acao.icone} size={32} color={ESCURO} />
                  </View>
                  <Text style={styles.cartaoTitulo}>{acao.titulo}</Text>
                  <Ionicons
                    name={acao.telefone ? 'call' : estaAberto ? 'chevron-up' : 'chevron-down'}
                    size={28}
                    color={acao.telefone ? cor : '#94A3B8'}
                  />
                </Pressable>
                {estaAberto && (
                  <View style={styles.detalhes}>
                    {detalhes(acao).map((item) => (
                      <Text key={item} style={styles.detalheTexto}>• {item}</Text>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.rodape}>
          <Pressable style={[styles.botao, { backgroundColor: cor }]} onPress={() => fechar('alerta')}>
            <Text style={styles.botaoTexto}>Entendi, ver o que fazer</Text>
          </Pressable>
          <Text style={styles.link} onPress={() => fechar('guias')}>Ver todos os guias</Text>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: ESCURO },
  faixa: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 22 },
  nivel: { color: ESCURO, fontSize: 30, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  motivo: { color: ESCURO, fontSize: 20, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  simulacao: { color: ESCURO, fontSize: 14, marginTop: 8 },
  content: { padding: 16, paddingBottom: 24 },
  titulo: { color: '#F8FAFC', fontSize: 24, fontWeight: '700', marginBottom: 14 },
  cartao: { backgroundColor: '#1E293B', borderRadius: 18, borderWidth: 2, marginBottom: 12 },
  cartaoLinha: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14 },
  circulo: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  cartaoTitulo: { color: '#F8FAFC', fontSize: 20, fontWeight: '700', flex: 1 },
  detalhes: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  detalheTexto: { color: '#F8FAFC', fontSize: 17 },
  rodape: { padding: 16, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#334155' },
  botao: { height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  botaoTexto: { color: ESCURO, fontSize: 20, fontWeight: '700' },
  link: { color: '#94A3B8', fontSize: 16, textAlign: 'center', marginTop: 12, textDecorationLine: 'underline' },
});
