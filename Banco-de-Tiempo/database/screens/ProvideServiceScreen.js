import React, { useCallback, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerMisServicios } from '../../services/serviciosService';
import {
  aceptarSolicitud,
  declinarSolicitud,
  obtenerSolicitudesVendedor,
} from '../../services/intercambiosService';
import { COLORS } from './theme';

export function ProvideServiceScreen({ embedded = false }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [misServicios, setMisServicios] = useState([]);
  const [procesandoId, setProcesandoId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const [sols, servs] = await Promise.all([
        obtenerSolicitudesVendedor(),
        obtenerMisServicios(),
      ]);
      setSolicitudes(sols);
      setMisServicios(servs);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar tus solicitudes.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const manejarAceptar = async (idSolicitud) => {
    if (procesandoId) return;
    setErrorMsg('');
    setProcesandoId(idSolicitud);
    try {
      const res = await aceptarSolicitud(idSolicitud);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      router.push({
        pathname: '/impartir',
        params: { id_intercambio: res.idIntercambio },
      });
    } catch (e) {
      const msg = e?.message || 'No se pudo aceptar la solicitud.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setProcesandoId(null);
    }
  };

  const manejarRechazar = async (idSolicitud) => {
    if (procesandoId) return;
    setErrorMsg('');
    setProcesandoId(idSolicitud);
    try {
      const res = await declinarSolicitud(idSolicitud);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      cargar();
    } catch (e) {
      const msg = e?.message || 'No se pudo rechazar la solicitud.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setProcesandoId(null);
    }
  };

  const ScreenContainer = embedded ? View : SafeAreaView;

  return (
    <ScreenContainer style={styles.safe}>
      {!embedded && (
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Brindar servicio</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.container}>
        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <Text style={styles.sectionTitle}>Solicitudes recibidas</Text>

        {solicitudes.length === 0 ? (
          <Text style={styles.empty}>Aún no tienes solicitudes recibidas.</Text>
        ) : (
          solicitudes.map((sol) => {
            const ocupada = procesandoId === sol.id_solicitud;
            return (
              <View key={sol.id_solicitud} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{sol.servicio}</Text>
                  <View style={styles.badgeGray}>
                    <Text style={styles.badgeGrayText}>{sol.estado}</Text>
                  </View>
                </View>
                <Text style={styles.cardSubtitle}>
                  {sol.cliente} · {sol.fecha_programada} · {sol.horas} h
                </Text>

                {sol.estado === 'PENDIENTE' && (
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      style={[styles.btnAction, { backgroundColor: COLORS.wine }, ocupada && styles.btnDisabled]}
                      onPress={() => manejarAceptar(sol.id_solicitud)}
                      disabled={Boolean(procesandoId)}
                    >
                      <Text style={styles.btnActionWhiteText}>Aceptar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btnAction, styles.btnActionOutline, ocupada && styles.btnDisabled]}
                      onPress={() => manejarRechazar(sol.id_solicitud)}
                      disabled={Boolean(procesandoId)}
                    >
                      <Text style={styles.btnActionNavyText}>Rechazar</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {sol.estado === 'ACEPTADA' && sol.id_intercambio && (
                  <TouchableOpacity
                    style={[styles.btnAction, styles.btnActionOutline, { marginTop: 8 }]}
                    onPress={() =>
                      router.push({
                        pathname: '/impartir',
                        params: { id_intercambio: sol.id_intercambio },
                      })
                    }
                  >
                    <Text style={styles.btnActionNavyText}>
                      Ver intercambio ({sol.estado_intercambio})
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}

        <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Mis servicios</Text>

        {misServicios.map((serv) => (
          <View key={serv.id_servicio} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{serv.nombre}</Text>
              <View style={styles.badgeActive}>
                <Text style={styles.badgeActiveText}>{serv.estado}</Text>
              </View>
            </View>
            <Text style={styles.cardSubtitle}>
              {serv.horas} h · {serv.modalidad} · {serv.categoria}
            </Text>
          </View>
        ))}

        <TouchableOpacity style={styles.btnUpload} onPress={() => router.push('/subir-servicio')}>
          <Text style={styles.btnUploadText}>+ Subir servicio</Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  empty: { fontSize: 12, color: COLORS.textMuted, marginBottom: 14 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  card: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    backgroundColor: COLORS.white,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginVertical: 6 },
  badgeGray: { backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeGrayText: { fontSize: 10, color: COLORS.textDark, fontWeight: '700' },
  badgeActive: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeActiveText: { fontSize: 10, color: COLORS.badgeTextBlue, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  btnAction: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  btnActionOutline: { borderWidth: 1.5, borderColor: COLORS.navy },
  btnDisabled: { opacity: 0.6 },
  btnActionWhiteText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  btnActionNavyText: { color: COLORS.navy, fontSize: 12, fontWeight: '700' },
  btnUpload: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  btnUploadText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
});