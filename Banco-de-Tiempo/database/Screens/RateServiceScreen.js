import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  calificarIntercambio,
  obtenerDetalleIntercambio,
} from '../../services/intercambiosService';
import { COLORS } from './theme';

export function RateServiceScreen() {
  const { id_intercambio } = useLocalSearchParams();
  const [detalle, setDetalle] = useState(null);
  const [rating, setRating] = useState(5);
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    obtenerDetalleIntercambio(id_intercambio).then(setDetalle);
  }, [id_intercambio]);

  const manejarCalificar = async () => {
    const res = await calificarIntercambio({
      idIntercambio: id_intercambio,
      estrellas: rating,
      comentario,
    });

    if (!res.ok) {
      Alert.alert('Aviso', res.error);
      return;
    }

    Alert.alert('Gracias', 'Tu calificación quedó registrada.');
    router.dismissAll();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>{detalle?.servicio_nombre || 'Servicio completado'}</Text>

        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {detalle?.vendedor_nombre ? detalle.vendedor_nombre[0] : 'V'}
            </Text>
          </View>
          <View>
            <Text style={styles.userName}>{detalle?.vendedor_nombre || 'Prestador'}</Text>
            <Text style={styles.userRole}>¿Cómo fue tu experiencia?</Text>
          </View>
        </View>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={styles.starIcon}>{star <= rating ? '★' : '☆'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Comentario (opcional)</Text>
        <TextInput
          style={styles.input}
          value={comentario}
          onChangeText={setComentario}
          placeholder="Excelente explicación, muy paciente."
          placeholderTextColor="#94A3B8"
        />

        <TouchableOpacity style={styles.btnPrimary} onPress={manejarCalificar}>
          <Text style={styles.btnPrimaryText}>Enviar calificación</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnOutline} onPress={() => router.dismissAll()}>
          <Text style={styles.btnOutlineText}>Ahora no</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22, flex: 1 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginBottom: 14 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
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
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 14 },
  starIcon: { fontSize: 32, color: '#F59E0B' },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 18,
  },
  btnPrimary: { backgroundColor: COLORS.wine, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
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
