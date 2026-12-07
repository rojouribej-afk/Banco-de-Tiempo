import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { obtenerResumenCobros } from '../../services/intercambiosService';
import { COLORS } from './theme';

export function CashOutServiceScreen() {
  const [resumen, setResumen] = useState({ creditos_por_cobrar: 0, creditos_cobrados: 0 });
  const [lista, setLista] = useState([]);

  const cargar = useCallback(async () => {
    const res = await obtenerResumenCobros();
    setResumen(res.resumen || { creditos_por_cobrar: 0, creditos_cobrados: 0 });
    setLista(res.lista || []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const porCobrar = lista.filter((i) => i.estado === 'IMPARTIDO' || i.estado === 'EN_REVISION');
  const cobrados = lista.filter((i) => i.estado === 'COMPLETADO');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{resumen.creditos_por_cobrar}</Text>
            <Text style={styles.statLbl}>Por cobrar</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{resumen.creditos_cobrados}</Text>
            <Text style={styles.statLbl}>Cobrados</Text>
          </View>
        </View>

        <Text style={styles.sectionHeader}>Por cobrar</Text>
        {porCobrar.length === 0 ? (
          <Text style={styles.empty}>No tienes cobros pendientes.</Text>
        ) : (
          porCobrar.map((item) => (
            <View key={item.id_intercambio} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.servicio}</Text>
                <View style={styles.badgeBlue}>
                  <Text style={styles.badgeBlueText}>+{item.horas}</Text>
                </View>
              </View>
              <Text style={styles.cardSubtitle}>
                Esperando pago de {item.cliente} ({item.estado})
              </Text>
            </View>
          ))
        )}

        <Text style={[styles.sectionHeader, { marginTop: 16 }]}>Cobrados</Text>
        {cobrados.length === 0 ? (
          <Text style={styles.empty}>Aún no tienes servicios cobrados.</Text>
        ) : (
          cobrados.map((item) => (
            <View key={item.id_intercambio} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.servicio}</Text>
                <View style={styles.badgeBlue}>
                  <Text style={styles.badgeBlueText}>+{item.horas}</Text>
                </View>
              </View>
              <Text style={styles.cardSubtitle}>
                Cobrado a {item.cliente} · {item.fecha_cierre}
              </Text>
            </View>
          ))
        )}

        <Text style={styles.footerInfo}>
          Si el cliente no paga en 72 horas, el pago se hace automático.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 20 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.navy },
  statLbl: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 10 },
  empty: { fontSize: 12, color: COLORS.textMuted, marginBottom: 12 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  badgeBlue: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeBlueText: { fontSize: 11, fontWeight: '700', color: COLORS.badgeTextBlue },
  footerInfo: { fontSize: 11, color: COLORS.textMuted, marginTop: 14, textAlign: 'center' },
});
