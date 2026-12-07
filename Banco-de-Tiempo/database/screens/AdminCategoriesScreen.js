import React, { useCallback, useState } from 'react';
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
import { useFocusEffect } from 'expo-router';
import {
  cambiarEstadoCategoriaAdmin,
  crearCategoriaAdmin,
  obtenerCategoriasAdmin,
} from '../../services/adminService';
import { COLORS } from './theme';

export function AdminCategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [tipo, setTipo] = useState('Técnica');

  const cargar = useCallback(async () => {
    const lista = await obtenerCategoriasAdmin();
    setCategories(lista);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const manejarCrear = async () => {
    const res = await crearCategoriaAdmin(nuevoNombre, tipo);
    if (!res.ok) {
      Alert.alert('Error', res.error);
      return;
    }
    setNuevoNombre('');
    cargar();
  };

  const manejarToggle = async (cat) => {
    await cambiarEstadoCategoriaAdmin(cat.id_categoria, cat.estado);
    cargar();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id_categoria}
            style={styles.card}
            onPress={() => manejarToggle(cat)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                {cat.nombre} · {cat.tipo}
              </Text>
              <View style={cat.estado === 1 ? styles.badgeActive : styles.badgeInactive}>
                <Text style={cat.estado === 1 ? styles.badgeActiveText : styles.badgeInactiveText}>
                  {cat.estado === 1 ? 'Activa' : 'Inactiva'}
                </Text>
              </View>
            </View>
            <Text style={styles.cardSubtitle}>
              {cat.servicios_asociados} servicios activos · Toca para activar/desactivar
            </Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Nueva categoría</Text>
        <TextInput
          style={styles.input}
          value={nuevoNombre}
          onChangeText={setNuevoNombre}
          placeholder="Nombre de categoría"
          placeholderTextColor="#94A3B8"
        />

        <View style={styles.tipoRow}>
          {['Técnica', 'Blanda'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tipoBtn, tipo === t && styles.tipoBtnActive]}
              onPress={() => setTipo(t)}
            >
              <Text style={[styles.tipoText, tipo === t && styles.tipoTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.btnPrimary} onPress={manejarCrear}>
          <Text style={styles.btnPrimaryText}>+ Nueva categoría</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 20 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  badgeActive: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeActiveText: { fontSize: 10, color: COLORS.badgeTextBlue, fontWeight: '700' },
  badgeInactive: { backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeInactiveText: { fontSize: 10, color: COLORS.textMuted, fontWeight: '700' },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  tipoRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  tipoBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.navy,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tipoBtnActive: { backgroundColor: COLORS.navy },
  tipoText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  tipoTextActive: { color: COLORS.white },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  btnPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
});
