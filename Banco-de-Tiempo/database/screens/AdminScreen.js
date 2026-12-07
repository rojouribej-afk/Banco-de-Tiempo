import React, { useCallback, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerReportes } from '../../services/adminService';
import { exportarReporte } from './reportExporter';
import { COLORS } from './theme';

const FILTROS = [
  { key: 'Todos', label: 'Todos' },
  { key: 'COMPLETADO', label: 'Completados' },
  { key: 'IMPARTIDO', label: 'Impartidos' },
  { key: 'EN_REVISION', label: 'En revisión' },
  { key: 'CANCELADO', label: 'Cancelados' },
];

const FORMATOS = ['PDF', 'Excel', 'Word'];

export function AdminReportsScreen() {
  const [filtro, setFiltro] = useState('Todos');
  const [metricaGrafica, setMetricaGrafica] = useState('intercambios');
  const [formatoDescarga, setFormatoDescarga] = useState('PDF');
  const [resumen, setResumen] = useState({ total_intercambios: 0, creditos_usados: 0 });
  const [porCategoria, setPorCategoria] = useState([]);
  const [sistema, setSistema] = useState(null);
  const [exportando, setExportando] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerReportes(filtro);
      if (res?.resumen) setResumen(res.resumen);
      setPorCategoria(res?.porCategoria || []);
      setSistema(res?.sistema || null);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar los reportes.');
    }
  }, [filtro]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const manejarDescarga = async () => {
    if (exportando) return;
    setErrorMsg('');
    setExportMsg('');
    setExportando(true);
    try {
      const msg = await exportarReporte({
        formato: formatoDescarga,
        filtro,
        resumen,
        porCategoria,
        sistema,
      });
      setExportMsg(msg);
    } catch (e) {
      const msg = e?.message || `No se pudo generar el reporte en ${formatoDescarga}.`;
      setErrorMsg(msg);
      Alert.alert('Error al exportar', msg);
    } finally {
      setExportando(false);
    }
  };

  const maximoGrafica = Math.max(
    1,
    ...porCategoria.map((c) =>
      Number(metricaGrafica === 'intercambios' ? c.intercambios : c.horas_intercambiadas) || 0
    )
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

        <View style={styles.chartHeader}>
          <Text style={styles.sectionTitle}>Gráfica por categoría</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, metricaGrafica === 'intercambios' && styles.toggleBtnActive]}
              onPress={() => setMetricaGrafica('intercambios')}
            >
              <Text
                style={[
                  styles.toggleText,
                  metricaGrafica === 'intercambios' && styles.toggleTextActive,
                ]}
              >
                Intercambios
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, metricaGrafica === 'horas' && styles.toggleBtnActive]}
              onPress={() => setMetricaGrafica('horas')}
            >
              <Text
                style={[styles.toggleText, metricaGrafica === 'horas' && styles.toggleTextActive]}
              >
                Horas
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.chartCard}>
          {porCategoria.length === 0 ? (
            <Text style={styles.emptyText}>No hay categorías registradas.</Text>
          ) : (
            porCategoria.map((cat) => {
              const valor = Number(
                metricaGrafica === 'intercambios' ? cat.intercambios : cat.horas_intercambiadas
              ) || 0;
              const anchoPct = Math.round((valor / maximoGrafica) * 100);
              return (
                <View key={cat.id_categoria} style={styles.barRow}>
                  <View style={styles.barLabels}>
                    <Text style={styles.barName}>{cat.categoria}</Text>
                    <Text style={styles.barVal}>
                      {valor} {metricaGrafica === 'intercambios' ? 'int.' : 'h'}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${anchoPct}%`,
                          backgroundColor:
                            metricaGrafica === 'intercambios' ? COLORS.navy : COLORS.wine,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}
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

        <Text style={styles.sectionTitle}>Descargar reporte del sistema</Text>
        <View style={styles.formatRow}>
          {FORMATOS.map((fmt) => (
            <TouchableOpacity
              key={fmt}
              style={[styles.formatBtn, formatoDescarga === fmt && styles.formatBtnActive]}
              onPress={() => setFormatoDescarga(fmt)}
            >
              <Text
                style={[styles.formatText, formatoDescarga === fmt && styles.formatTextActive]}
              >
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.btnDownload, exportando && styles.btnDisabled]}
          onPress={manejarDescarga}
          disabled={exportando}
        >
          <Text style={styles.btnDownloadText}>
            {exportando ? 'Generando reporte...' : `Descargar reporte en ${formatoDescarga}`}
          </Text>
        </TouchableOpacity>
        {exportMsg ? <Text style={styles.successText}>{exportMsg}</Text> : null}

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
  successText: { color: '#15803D', fontSize: 12, fontWeight: '600', marginTop: 8, textAlign: 'center' },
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
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 8,
    gap: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginTop: 14, marginBottom: 8 },
  toggleRow: { flexDirection: 'row', gap: 6 },
  toggleBtn: {
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  toggleBtnActive: { backgroundColor: COLORS.navy },
  toggleText: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  toggleTextActive: { color: COLORS.white },
  chartCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    backgroundColor: COLORS.cardBg,
  },
  emptyText: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 8 },
  barRow: { marginBottom: 10 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barName: { fontSize: 12, fontWeight: '700', color: COLORS.textDark },
  barVal: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  barTrack: {
    height: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: { height: 10, borderRadius: 6 },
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
  formatRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  formatBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  formatBtnActive: { backgroundColor: COLORS.navy },
  formatText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  formatTextActive: { color: COLORS.white },
  btnDownload: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnDownloadText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  btnOutlineAdmin: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14,
  },
  btnOutlineAdminText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
});