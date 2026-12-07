import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { obtenerDatosInicio } from '../../services/authService';
import { clearCurrentUser } from '../session';
import { COLORS } from './theme';

export function HomeScreen() {
  const [datos, setDatos] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const cargarInicio = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await obtenerDatosInicio();
      if (!res) {
        router.replace('/login');
        return;
      }
      setDatos(res);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar los datos de inicio.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarInicio();
    }, [cargarInicio])
  );

  const cerrarSesion = () => {
    clearCurrentUser();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace('/login');
  };

  const abrirProximoIntercambio = () => {
    if (!datos?.proximo || !datos?.usuario) return;
    const esVendedor = datos.proximo.id_vendedor === datos.usuario.id_usuario;
    if (esVendedor) {
      router.push({
        pathname: '/impartir',
        params: { id_intercambio: datos.proximo.id_intercambio },
      });
      return;
    }
    if (datos.proximo.estado === 'IMPARTIDO') {
      router.push({
        pathname: '/pagar',
        params: { id_intercambio: datos.proximo.id_intercambio },
      });
      return;
    }
    router.push({ pathname: '/(tabs)/historial', params: { section: 'incompletos' } });
  };

  const nombreCorto = datos?.resumen?.nombre?.split(' ')[0] || 'Usuario';

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inicio</Text>
        <TouchableOpacity onPress={cerrarSesion} style={styles.logoutBtn} hitSlop={10}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.welcome}>Hola, {nombreCorto}</Text>
        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <View style={styles.metricsRow}>
          <TouchableOpacity
            style={styles.metricCard}
            onPress={() =>
              router.push({ pathname: '/(tabs)/historial', params: { section: 'creditos' } })
            }
          >
            <Text style={styles.metricValue}>{datos?.resumen?.saldo ?? 0}</Text>
            <Text style={styles.metricLabel}>Créditos</Text>
          </TouchableOpacity>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{datos?.resumen?.reputacion ?? 'Nuevo'}</Text>
            <Text style={styles.metricLabel}>Reputación</Text>
          </View>
          <TouchableOpacity
            style={styles.metricCard}
            onPress={() =>
              router.push({ pathname: '/(tabs)/servicios', params: { mode: 'ofrecer' } })
            }
          >
            <Text style={styles.metricValue}>{datos?.resumen?.solicitudes_por_responder ?? 0}</Text>
            <Text style={styles.metricLabel}>Por responder</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() =>
            router.push({ pathname: '/(tabs)/servicios', params: { mode: 'ofrecer' } })
          }
        >
          <Text style={styles.actionTitle}>Brindar servicio</Text>
          <Text style={styles.actionDesc}>Sube, imparte y cobra</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() =>
            router.push({ pathname: '/(tabs)/servicios', params: { mode: 'explorar' } })
          }
        >
          <Text style={styles.actionTitle}>Solicitar servicio</Text>
          <Text style={styles.actionDesc}>Selecciona, pide, paga y califica</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/cobrar')}>
          <Text style={styles.actionTitle}>Cobrar servicios</Text>
          <Text style={styles.actionDesc}>Créditos por cobrar y cobrados</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/historial')}>
          <Text style={styles.actionTitle}>Historial</Text>
          <Text style={styles.actionDesc}>Revisa tus solicitudes e intercambios</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/favoritos')}>
          <Text style={styles.actionTitle}>Mis favoritos</Text>
          <Text style={styles.actionDesc}>Servicios que guardaste para después</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/perfil')}>
          <Text style={styles.actionTitle}>Mi perfil y habilidades</Text>
          <Text style={styles.actionDesc}>Actualiza tus datos y consulta tu reputación</Text>
        </TouchableOpacity>

        {datos?.proximo && (
          <TouchableOpacity style={styles.nextEventCard} onPress={abrirProximoIntercambio}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventTitle}>Próximo intercambio</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{datos.proximo.estado}</Text>
              </View>
            </View>
            <Text style={styles.eventDesc}>
              {datos.proximo.fecha_programada} · {datos.proximo.servicio}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: {
    backgroundColor: COLORS.navy,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  logoutBtn: { position: 'absolute', right: 12, paddingHorizontal: 8, paddingVertical: 6, zIndex: 10 },
  logoutText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  container: { padding: 20 },
  welcome: { fontSize: 20, fontWeight: '800', color: COLORS.navy, marginBottom: 16 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricValue: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  metricLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600', marginTop: 2 },
  actionCard: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  actionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  actionDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  nextEventCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  eventTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  badge: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, color: COLORS.badgeTextBlue, fontWeight: '700' },
  eventDesc: { fontSize: 12, color: COLORS.textDark },
});