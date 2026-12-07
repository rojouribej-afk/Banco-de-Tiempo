import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerMetricasAdmin } from '../../services/adminService';
import { clearCurrentUser } from '../session';
import { COLORS } from './theme';

export function AdminDashboardScreen() {
  const [indicadores, setIndicadores] = useState({
    usuarios_activos: 0,
    intercambios: 0,
    en_revision: 0,
  });
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerMetricasAdmin();
      if (res) setIndicadores(res);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar las métricas.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const salir = () => {
    clearCurrentUser();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerAdmin}>
        <Text style={styles.headerTitle}>Panel de administración</Text>
        <TouchableOpacity onPress={salir} style={styles.logoutBtn} hitSlop={10}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.welcome}>Hola, administrador</Text>
        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <View style={styles.metricsGrid}>
          <View style={styles.metricBox}>
            <Text style={styles.metricNum}>{indicadores.usuarios_activos}</Text>
            <Text style={styles.metricLbl}>Usuarios activos</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricNum}>{indicadores.intercambios}</Text>
            <Text style={styles.metricLbl}>Intercambios</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricNum}>{indicadores.en_revision}</Text>
            <Text style={styles.metricLbl}>En revisión</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.moduleCard} onPress={() => router.push('/(admin)/usuarios')}>
          <Text style={styles.moduleTitle}>Usuarios</Text>
          <Text style={styles.moduleSubtitle}>Consultar, editar y cambiar estado</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moduleCard} onPress={() => router.push('/(admin)/reportes')}>
          <Text style={styles.moduleTitle}>Datos y reportes</Text>
          <Text style={styles.moduleSubtitle}>Reportes, filtros y categorías</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moduleCard}
          onPress={() => router.push('/(admin)/intercambios')}
        >
          <Text style={styles.moduleTitle}>Solicitudes e intercambios</Text>
          <Text style={styles.moduleSubtitle}>Revisar y resolver disputas</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moduleCard}
          onPress={() => router.push('/admin-categorias')}
        >
          <Text style={styles.moduleTitle}>Gestión de categorías</Text>
          <Text style={styles.moduleSubtitle}>Crear, activar o desactivar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  headerAdmin: {
    backgroundColor: COLORS.wine,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  logoutBtn: { position: 'absolute', right: 12, paddingHorizontal: 8, paddingVertical: 6, zIndex: 10 },
  logoutText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  container: { padding: 20 },
  welcome: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginBottom: 16 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
  metricsGrid: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricNum: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  metricLbl: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
  moduleCard: {
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  moduleTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  moduleSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});