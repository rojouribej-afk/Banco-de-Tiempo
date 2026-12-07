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
      router.dismissAll();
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

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{servicio.nombre}</Text>
        <Text style={styles.author}>
          {servicio.ofrecido_por} · ★ {servicio.reputacion ?? 'Nuevo'} · {servicio.intercambios_totales} intercambios
        </Text>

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  author: { fontSize: 12, color: COLORS.textMuted, marginBottom: 14, marginTop: 2 },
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
    marginTop: 16,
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
});