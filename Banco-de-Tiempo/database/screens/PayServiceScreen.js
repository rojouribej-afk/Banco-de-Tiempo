import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  confirmarPagoServicio,
  obtenerDetalleIntercambio,
  reportarIntercambio,
} from '../../services/intercambiosService';
import { COLORS } from './theme';

export function PayServiceScreen() {
  const { id_intercambio } = useLocalSearchParams();
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setCargando(true);
    setErrorMsg('');
    obtenerDetalleIntercambio(id_intercambio)
      .then(setDetalle)
      .catch((e) => setErrorMsg(e?.message || 'No se pudo cargar el intercambio.'))
      .finally(() => setCargando(false));
  }, [id_intercambio]);

  const manejarPago = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await confirmarPagoServicio(id_intercambio);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      router.replace({
        pathname: '/calificar',
        params: { id_intercambio },
      });
    } catch (e) {
      const msg = e?.message || 'No se pudo confirmar el pago.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  const manejarReporte = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await reportarIntercambio(id_intercambio);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      Alert.alert('Reporte enviado', 'El intercambio pasó a revisión administrativa.');
      router.dismissAll();
    } catch (e) {
      const msg = e?.message || 'No se pudo reportar el problema.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.helperText}>Cargando intercambio...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!detalle) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.errorText}>{errorMsg || 'Intercambio no encontrado.'}</Text>
          <TouchableOpacity style={styles.btnOutline} onPress={() => router.back()}>
            <Text style={styles.btnOutlineText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Confirma y paga</Text>

        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{detalle.vendedor_nombre?.[0] || 'V'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{detalle.vendedor_nombre}</Text>
            <Text style={styles.userRole}>Marcó el servicio como {detalle.estado}</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Servicio</Text>
          <Text style={styles.detailValue}>{detalle.servicio_nombre}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duración</Text>
          <Text style={styles.detailValue}>{detalle.horas} horas</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Créditos retenidos</Text>
          <Text style={styles.detailValue}>{detalle.horas}</Text>
        </View>

        <Text style={styles.helperText}>
          Al pagar, los créditos pasan a {detalle.vendedor_nombre}.
        </Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={[styles.btnPrimary, enviando && styles.btnDisabled]}
          onPress={manejarPago}
          disabled={enviando}
        >
          <Text style={styles.btnPrimaryText}>
            {enviando ? 'Procesando...' : `Pagar ${detalle.horas} créditos`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={manejarReporte}
          disabled={enviando}
        >
          <Text style={styles.btnOutlineText}>Reportar un problema</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22, flex: 1 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginBottom: 14 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: COLORS.white, fontWeight: '800', fontSize: 16 },
  userName: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  userRole: { fontSize: 11, color: COLORS.textMuted },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: { fontSize: 12, color: COLORS.textMuted },
  detailValue: { fontSize: 12, fontWeight: '600', color: COLORS.textDark },
  helperText: { fontSize: 11, color: COLORS.textMuted, marginVertical: 18 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
  btnPrimary: { backgroundColor: COLORS.wine, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnOutlineText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
});