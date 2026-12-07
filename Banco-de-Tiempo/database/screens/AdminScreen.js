import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerReportes } from '../../services/adminService';
import { COLORS } from './theme';

const FILTROS = [
  { key: 'Todos', label: 'Todos' },
  { key: 'COMPLETADO', label: 'Completados' },
  { key: 'IMPARTIDO', label: 'Impartidos' },
  { key: 'EN_REVISION', label: 'En revisión' },
  { key: 'CANCELADO', label: 'Cancelados' },
];

export function AdminReportsScreen() {
  const [filtro, setFiltro] = useState('Todos');
  const [resumen, setResumen] = useState({ total_intercambios: 0, creditos_usados: 0 });
  const [porCategoria, setPorCategoria] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerReportes(filtro);
      if (res?.resumen) setResumen(res.resumen);
      setPorCategoria(res?.porCategoria || []);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar los reportes.');
    }
  }, [filtro]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerAdmin}>
        <Text style={styles.headerTitle}>Datos y reportes</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          <View style={styles.chipRow}>
            {FILTROS.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.chip, filtro === item.key && styles.chipActive]}
                onPress={() => setFiltro(item.key)}
              >
                <Text style={[styles.chipText, filtro === item.key && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={[styles.metricValue, { color: COLORS.wine }]}>
              {resumen.total_intercambios}
            </Text>
            <Text style={styles.metricLabel}>Intercambios</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={[styles.metricValue, { color: COLORS.wine }]}>
              {resumen.creditos_usados}
            </Text>
            <Text style={styles.metricLabel}>
              {filtro === 'Todos' ? 'Créditos completados' : 'Créditos en filtro'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Por categoría</Text>
        {porCategoria.map((cat) => (
          <View key={cat.id_categoria} style={styles.rowCard}>
            <Text style={styles.rowName}>{cat.categoria}</Text>
            <Text style={styles.rowMeta}>
              {cat.intercambios} intercambios · {cat.horas_intercambiadas} h
            </Text>
          </View>
        ))}

        <TouchableOpacity
          style={styles.btnOutlineAdmin}
          onPress={() => router.push('/admin-categorias')}
        >
          <Text style={styles.btnOutlineAdminText}>Gestión de categorías</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  headerAdmin: { backgroundColor: COLORS.wine, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  chipScroll: { marginBottom: 10 },
  chipRow: { flexDirection: 'row', gap: 6 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textDark },
  chipTextActive: { color: COLORS.white },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  metricsRow: { flexDirection: 'row', gap: 10, marginVertical: 10 },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingVertical: 18,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricValue: { fontSize: 24, fontWeight: '800' },
  metricLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', marginTop: 4 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginTop: 14, marginBottom: 8 },
  rowCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowName: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  rowMeta: { fontSize: 11, color: COLORS.textMuted },
  btnOutlineAdmin: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  btnOutlineAdminText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
});