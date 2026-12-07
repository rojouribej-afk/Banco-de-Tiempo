import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  cancelarIntercambio,
  impartirIntercambio,
  obtenerDetalleIntercambio,
} from '../../services/intercambiosService';
import { COLORS } from './theme';

export function TeachServiceScreen() {
  const { id_intercambio } = useLocalSearchParams();
  const [detalle, setDetalle] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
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

  const manejarImpartido = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await impartirIntercambio(id_intercambio);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      router.replace('/cobrar');
    } catch (e) {
      const msg = e?.message || 'No se pudo marcar como impartido.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  const confirmarCancelacion = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await cancelarIntercambio(id_intercambio);
      setModalVisible(false);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      Alert.alert('Cancelado', 'Se devolvieron los créditos al cliente.');
      router.dismissAll();
    } catch (e) {
      setModalVisible(false);
      const msg = e?.message || 'No se pudo cancelar el intercambio.';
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
        <Text style={styles.title}>{detalle.servicio_nombre}</Text>

        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{detalle.cliente_nombre?.[0] || 'C'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{detalle.cliente_nombre}</Text>
            <Text style={styles.userRole}>Cliente</Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Fecha</Text>
          <Text style={styles.detailValue}>{detalle.fecha_programada}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Créditos retenidos</Text>
          <Text style={styles.detailValue}>{detalle.horas}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Estado</Text>
          <Text style={[styles.detailValue, { fontWeight: '700' }]}>{detalle.estado}</Text>
        </View>

        <Text style={styles.helperText}>
          Cuando termines, marca el servicio como impartido para que el cliente pueda pagar.
        </Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {detalle.estado === 'PROGRAMADO' && (
          <TouchableOpacity
            style={[styles.btnPrimary, enviando && styles.btnDisabled]}
            onPress={manejarImpartido}
            disabled={enviando}
          >
            <Text style={styles.btnPrimaryText}>
              {enviando ? 'Procesando...' : 'Marcar como impartido'}
            </Text>
          </TouchableOpacity>
        )}

        {(detalle.estado === 'PROGRAMADO' || detalle.estado === 'IMPARTIDO') && (
          <TouchableOpacity
            style={styles.btnOutline}
            onPress={() => setModalVisible(true)}
            disabled={enviando}
          >
            <Text style={styles.btnOutlineText}>Cancelar intercambio</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalFondo}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>Cancelar intercambio</Text>
            <Text style={styles.modalTexto}>
              Se devolverán {detalle.horas} créditos a {detalle.cliente_nombre}.
            </Text>
            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={() => setModalVisible(false)}
                disabled={enviando}
              >
                <Text style={styles.textoCancelar}>Volver</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonConfirmar}
                onPress={confirmarCancelacion}
                disabled={enviando}
              >
                <Text style={styles.textoConfirmar}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: { fontSize: 12, color: COLORS.textMuted },
  detailValue: { fontSize: 12, color: COLORS.textDark },
  helperText: { fontSize: 12, color: COLORS.textMuted, marginVertical: 20, lineHeight: 18 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
  btnPrimary: { backgroundColor: COLORS.wine, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnOutlineText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  modalFondo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContenido: { width: '85%', backgroundColor: COLORS.white, borderRadius: 12, padding: 22 },
  modalTitulo: { fontSize: 17, fontWeight: '800', color: COLORS.wine, marginBottom: 8 },
  modalTexto: { fontSize: 13, color: COLORS.textMuted, marginBottom: 18 },
  modalBotones: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  botonCancelar: { backgroundColor: '#E2E8F0', paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8 },
  textoCancelar: { color: COLORS.textDark, fontWeight: '700', fontSize: 12 },
  botonConfirmar: { backgroundColor: COLORS.wine, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8 },
  textoConfirmar: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
});