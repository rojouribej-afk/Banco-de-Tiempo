import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { obtenerEstadoCreditos } from '../../services/creditosService';
import { COLORS } from './theme';

export function CreditsContent() {
  const [filter, setFilter] = useState('Todos');
  const [resumen, setResumen] = useState({ saldo_disponible: 0, saldo_retenido: 0 });
  const [movimientos, setMovimientos] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerEstadoCreditos();
      setResumen(res.resumen);
      setMovimientos(res.movimientos);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar tus créditos.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const filtrados = movimientos.filter((m) => {
    if (filter === 'Ganados') return m.cantidad > 0;
    if (filter === 'Usados') return m.cantidad < 0;
    return true;
  });

  return (
    <>
      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

      <View style={styles.balanceRow}>
        <View style={styles.balanceBox}>
          <Text style={styles.balanceNum}>{resumen.saldo_disponible}</Text>
          <Text style={styles.balanceLbl}>Disponible</Text>
        </View>
        <View style={styles.balanceBox}>
          <Text style={styles.balanceNum}>{resumen.saldo_retenido}</Text>
          <Text style={styles.balanceLbl}>Retenido</Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        {['Todos', 'Ganados', 'Usados'].map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.tabBtn, filter === item && styles.tabBtnActive]}
            onPress={() => setFilter(item)}
          >
            <Text style={[styles.tabText, filter === item && styles.tabTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtrados.map((item) => (
        <View key={item.id_movimiento} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>
              {item.tipo}
              {item.servicio_nombre ? ` · ${item.servicio_nombre}` : ''}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {item.cantidad > 0 ? `+${item.cantidad}` : item.cantidad}
              </Text>
            </View>
          </View>
          <Text style={styles.cardSubtitle}>{item.fecha}</Text>
        </View>
      ))}
    </>
  );
}

export function CreditsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis créditos</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <CreditsContent />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  balanceRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  balanceBox: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  balanceNum: { fontSize: 20, fontWeight: '800', color: COLORS.navy },
  balanceLbl: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
  tabContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 14,
  },
  tabBtn: { flex: 1, paddingVertical: 7, alignItems: 'center', backgroundColor: COLORS.white },
  tabBtnActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  tabTextActive: { color: COLORS.white },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  badge: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeText: { fontSize: 11, color: COLORS.badgeTextBlue, fontWeight: '700' },
});