import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { obtenerHistorial } from '../../services/intercambiosService';
import { COLORS } from './theme';
import { CreditsContent } from './CreditsScreen';

export function HistoryScreen() {
  const { section } = useLocalSearchParams();
  const tab =
    section === 'creditos'
      ? 'Créditos'
      : section === 'incompletos'
        ? 'Incompletos'
        : 'Completados';
  const [data, setData] = useState({ completados: [], incompletos: [] });
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerHistorial();
      setData(res);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudo cargar tu historial.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Historial</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.tabContainer}>
          {['Completados', 'Incompletos', 'Créditos'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.tabBtn, tab === item && styles.tabBtnActive]}
              onPress={() =>
                router.setParams({
                  section:
                    item === 'Créditos' ? 'creditos' : item === 'Incompletos' ? 'incompletos' : 'completados',
                })
              }
            >
              <Text style={[styles.tabText, tab === item && styles.tabTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {tab === 'Completados' &&
          data.completados.map((item) => (
            <View key={item.id_intercambio} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.servicio}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Completado</Text>
                </View>
              </View>
              <Text style={styles.cardSubtitle}>
                {item.vendedor} · {item.horas} h {item.estrellas ? `· ★ ${item.estrellas}` : ''}
              </Text>
              {!item.estrellas && (
                <TouchableOpacity
                  style={styles.linkBtn}
                  onPress={() =>
                    router.push({
                      pathname: '/calificar',
                      params: { id_intercambio: item.id_intercambio },
                    })
                  }
                >
                  <Text style={styles.linkBtnText}>Calificar servicio</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

        {tab === 'Incompletos' &&
          data.incompletos.map((item) => (
            <View key={item.id_solicitud} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.servicio}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {item.estado_intercambio || item.estado_solicitud}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardSubtitle}>
                {item.vendedor} · {item.fecha_programada} · {item.horas} h
              </Text>
              {item.estado_intercambio === 'IMPARTIDO' && item.id_intercambio && (
                <TouchableOpacity
                  style={styles.linkBtn}
                  onPress={() =>
                    router.push({
                      pathname: '/pagar',
                      params: { id_intercambio: item.id_intercambio },
                    })
                  }
                >
                  <Text style={styles.linkBtnText}>Ir a pagar servicio</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

        {tab === 'Créditos' && <CreditsContent />}

        {tab === 'Incompletos' && (
          <Text style={styles.footnote}>
            En Incompletos verás pendientes, programados, impartidos sin pagar y cancelados.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  tabContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: COLORS.white },
  tabBtnActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  tabTextActive: { color: COLORS.white },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  badge: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  badgeText: { fontSize: 10, color: COLORS.badgeTextBlue, fontWeight: '600' },
  linkBtn: { marginTop: 8 },
  linkBtnText: { color: COLORS.wine, fontSize: 12, fontWeight: '700' },
  footnote: { fontSize: 11, color: COLORS.textMuted, marginTop: 14, textAlign: 'center', lineHeight: 16 },
});