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

export function RequestServiceScreen() {
  const { id_servicio } = useLocalSearchParams();
  const [servicio, setServicio] = useState(null);
  const [saldo, setSaldo] = useState(0);
  const [fecha, setFecha] = useState('2026-11-18 10:00:00');
  const [horas, setHoras] = useState('1');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const cargar = async () => {
      const det = await obtenerDetalleServicio(id_servicio);
      const sal = await obtenerSaldoActual();
      setServicio(det);
      setSaldo(sal);
      if (det?.horas) setHoras(String(det.horas));
    };
    cargar();
  }, [id_servicio]);

  const manejarEnvio = async () => {
    const res = await enviarSolicitudServicio({
      idServicio: id_servicio,
      fechaProgramada: fecha,
      horas,
      mensaje,
    });

    if (!res.ok) {
      Alert.alert('No se pudo enviar', res.error);
      return;
    }

    Alert.alert('Solicitud enviada', 'El prestador revisará tu solicitud.');
    router.dismissAll();
  };

  if (!servicio) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.author}>Cargando servicio...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{servicio.nombre}</Text>
        <Text style={styles.author}>
          {servicio.ofrecido_por} · ★ {servicio.reputacion} · {servicio.intercambios_totales} intercambios
        </Text>

        <Text style={styles.label}>Fecha y hora programada</Text>
        <TextInput style={styles.input} value={fecha} onChangeText={setFecha} />

        <Text style={styles.label}>Horas</Text>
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

        <TouchableOpacity style={styles.btnSubmit} onPress={manejarEnvio}>
          <Text style={styles.btnSubmitText}>Enviar solicitud</Text>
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
  btnSubmit: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  btnSubmitText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
