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
import { router } from 'expo-router';
import { obtenerCategorias, publicarServicio } from '../../services/serviciosService';
import { COLORS } from './theme';

export function UploadServiceScreen() {
  const [nombre, setNombre] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [idCategoria, setIdCategoria] = useState(null);
  const [descripcion, setDescripcion] = useState('');
  const [horas, setHoras] = useState('1');
  const [modalidad, setModalidad] = useState('Presencial');
  const [disponibilidad, setDisponibilidad] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    obtenerCategorias()
      .then((cats) => {
        setCategorias(cats);
        if (cats.length > 0) setIdCategoria(cats[0].id_categoria);
      })
      .catch((e) => setErrorMsg(e?.message || 'No se pudieron cargar las categorías.'));
  }, []);

  const manejarPublicar = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await publicarServicio({
        idCategoria,
        nombre,
        descripcion,
        horas,
        modalidad,
        disponibilidad,
      });

      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }

      Alert.alert('Servicio publicado', 'Tu servicio ya está activo en el catálogo.');
      router.back();
    } catch (e) {
      const msg = e?.message || 'Error al publicar el servicio.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Clases de guitarra básica"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.catRow}>
          {categorias.map((cat) => (
            <TouchableOpacity
              key={cat.id_categoria}
              style={[styles.catChip, idCategoria === cat.id_categoria && styles.catChipActive]}
              onPress={() => setIdCategoria(cat.id_categoria)}
            >
              <Text
                style={[
                  styles.catChipText,
                  idCategoria === cat.id_categoria && styles.catChipTextActive,
                ]}
              >
                {cat.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={descripcion}
          onChangeText={setDescripcion}
          multiline
          numberOfLines={3}
          placeholder="Acordes y ritmos para empezar..."
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Duración (horas = créditos enteros)</Text>
        <TextInput
          style={styles.input}
          value={horas}
          onChangeText={setHoras}
          keyboardType="numeric"
        />

        <View style={styles.toggleRow}>
          {['Presencial', 'Virtual', 'Mixta'].map((mod) => (
            <TouchableOpacity
              key={mod}
              style={[styles.toggleBtn, modalidad === mod && styles.toggleBtnActive]}
              onPress={() => setModalidad(mod)}
            >
              <Text style={[styles.toggleText, modalidad === mod && styles.toggleTextActive]}>
                {mod}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Disponibilidad</Text>
        <TextInput
          style={styles.input}
          value={disponibilidad}
          onChangeText={setDisponibilidad}
          placeholder="Sábados 10:00-14:00"
          placeholderTextColor="#94A3B8"
        />

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={[styles.btnPrimary, enviando && styles.btnDisabled]}
          onPress={manejarPublicar}
          disabled={enviando}
        >
          <Text style={styles.btnPrimaryText}>{enviando ? 'Publicando...' : 'Subir servicio'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  textArea: { height: 65, textAlignVertical: 'top' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 4 },
  catChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  catChipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  catChipText: { fontSize: 11, color: COLORS.textDark, fontWeight: '600' },
  catChipTextActive: { color: COLORS.white },
  toggleRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 8,
    marginVertical: 12,
    overflow: 'hidden',
  },
  toggleBtn: { flex: 1, paddingVertical: 9, alignItems: 'center', backgroundColor: COLORS.white },
  toggleBtnActive: { backgroundColor: COLORS.navy },
  toggleText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  toggleTextActive: { color: COLORS.white },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginTop: 10 },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14,
  },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
});