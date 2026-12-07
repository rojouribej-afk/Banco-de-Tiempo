import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { obtenerDetalleServicio } from '../../services/serviciosService';
import { enviarSolicitudServicio, obtenerSaldoActual } from '../../services/intercambiosService';
import { COLORS } from './theme';

const getDefaultFutureDate = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} 10:00:00`;
};

export function RequestServiceScreen() {
  const { id_servicio } = useLocalSearchParams();
  const [servicio, setServicio] = useState(null);
  const [saldo, setSaldo] = useState(0);
  const [fecha, setFecha] = useState(getDefaultFutureDate);
  const [horas, setHoras] = useState('1');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setErrorMsg('');
      try {
        const [det, sal] = await Promise.all([
          obtenerDetalleServicio(id_servicio),
          obtenerSaldoActual(),
        ]);
        setServicio(det);
        setSaldo(sal);
        if (det?.horas) setHoras(String(det.horas));
      } catch (e) {
        setErrorMsg(e?.message || 'No se pudo cargar el servicio.');
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id_servicio]);

  const manejarEnvio = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await enviarSolicitudServicio({
        idServicio: id_servicio,
        fechaProgramada: fecha,
        horas,
        mensaje,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('No se pudo enviar', res.error);
        return;
      }
      Alert.alert('Solicitud enviada', 'El prestador revisará tu solicitud.');
      if (router.canDismiss()) {
        router.dismissAll();
      } else {
        router.back();
      }
    } catch (e) {
      const msg = e?.message || 'Error al enviar la solicitud.';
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
          <Text style={styles.author}>Cargando servicio...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!servicio) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.errorText}>{errorMsg || 'Servicio no encontrado.'}</Text>
          <TouchableOpacity style={styles.btnBack} onPress={() => router.back()}>
            <Text style={styles.btnBackText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const resenas = servicio.resenas || [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{servicio.nombre}</Text>
        <Text style={styles.author}>
          {servicio.ofrecido_por} · ★ {servicio.reputacion ?? 'Nuevo'} · {servicio.intercambios_totales} intercambios
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoMeta}>
            {servicio.categoria} · {servicio.modalidad}
            {servicio.disponibilidad ? ` · ${servicio.disponibilidad}` : ''}
          </Text>
          {servicio.descripcion ? (
            <Text style={styles.infoDesc}>{servicio.descripcion}</Text>
          ) : null}
        </View>

        <Text style={styles.label}>Fecha y hora programada (YYYY-MM-DD HH:MM:SS)</Text>
        <TextInput style={styles.input} value={fecha} onChangeText={setFecha} />

        <Text style={styles.label}>Horas (enteros)</Text>
        <TextInput
          style={styles.input}
          value={horas}
          onChangeText={setHoras}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Mensaje</Text>
        <TextInput
          style={styles.input}
          value={mensaje}
          onChangeText={setMensaje}
          placeholder="Hola, me interesa aprender..."
          placeholderTextColor="#94A3B8"
        />

        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Costo</Text>
          <Text style={styles.costValue}>{horas || 0} créditos</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>Tu saldo disponible</Text>
          <Text style={styles.costValue}>{saldo} créditos</Text>
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={[styles.btnSubmit, enviando && styles.btnDisabled]}
          onPress={manejarEnvio}
          disabled={enviando}
        >
          <Text style={styles.btnSubmitText}>{enviando ? 'Enviando...' : 'Enviar solicitud'}</Text>
        </TouchableOpacity>

        <Text style={styles.reviewsTitle}>
          Reseñas de {servicio.ofrecido_por} ({resenas.length})
        </Text>
        {resenas.length === 0 ? (
          <Text style={styles.emptyReviews}>Este prestador aún no tiene reseñas escritas.</Text>
        ) : (
          resenas.map((item) => (
            <View key={item.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewHeading}>
                  <Text style={styles.reviewer}>{item.reviewer}</Text>
                  <Text style={styles.reviewService}>{item.servicio}</Text>
                </View>
                <Text style={styles.reviewDate}>{item.fecha?.slice(0, 10)}</Text>
              </View>
              <Text style={styles.reviewStars}>
                {'★'.repeat(item.estrellas)}
                {'☆'.repeat(5 - item.estrellas)}
              </Text>
              {item.comentario ? <Text style={styles.reviewComment}>{item.comentario}</Text> : null}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  author: { fontSize: 12, color: COLORS.textMuted, marginBottom: 12, marginTop: 2 },
  infoBox: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  infoMeta: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  infoDesc: { fontSize: 12, color: COLORS.textDark, marginTop: 4, lineHeight: 17 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  costRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  costLabel: { fontSize: 13, color: COLORS.textMuted },
  costValue: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginTop: 10 },
  btnSubmit: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14,
  },
  btnDisabled: { opacity: 0.6 },
  btnSubmitText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  btnBack: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14,
  },
  btnBackText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },
  reviewsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.navy,
    marginTop: 22,
    marginBottom: 10,
  },
  emptyReviews: {
    fontSize: 12,
    color: COLORS.textMuted,
    backgroundColor: COLORS.cardBg,
    borderRadius: 8,
    padding: 12,
  },
  reviewCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 12,
    marginBottom: 8,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewHeading: { flex: 1, paddingRight: 8 },
  reviewer: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  reviewService: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  reviewDate: { fontSize: 11, color: COLORS.textMuted },
  reviewStars: { color: COLORS.wine, fontSize: 14, letterSpacing: 1, marginTop: 6 },
  reviewComment: { fontSize: 12, color: COLORS.textDark, lineHeight: 17, marginTop: 4 },
});