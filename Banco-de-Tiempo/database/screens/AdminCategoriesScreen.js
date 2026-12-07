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
  crearHabilidadAdmin,
  obtenerCategoriasAdmin,
  obtenerHabilidadesAdmin,
} from '../../services/adminService';
import { COLORS } from './theme';

export function AdminCategoriesScreen() {
  const [vista, setVista] = useState('categorias');
  const [categories, setCategories] = useState([]);
  const [habilidades, setHabilidades] = useState([]);

  const [nuevoNombre, setNuevoNombre] = useState('');
  const [tipo, setTipo] = useState('Técnica');

  const [idCategoriaHab, setIdCategoriaHab] = useState(null);
  const [nombreHab, setNombreHab] = useState('');
  const [descripcionHab, setDescripcionHab] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const [listaCats, listaHabs] = await Promise.all([
        obtenerCategoriasAdmin(),
        obtenerHabilidadesAdmin(),
      ]);
      setCategories(listaCats);
      setHabilidades(listaHabs);

      const activas = listaCats.filter((c) => c.estado === 1);
      setIdCategoriaHab((prev) => {
        if (prev && activas.some((c) => c.id_categoria === prev)) return prev;
        return activas[0]?.id_categoria ?? listaCats[0]?.id_categoria ?? null;
      });
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar categorías y habilidades.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const manejarCrearCategoria = async () => {
    if (enviando) return;
    setErrorMsg('');
    setSuccessMsg('');
    setEnviando(true);
    try {
      const res = await crearCategoriaAdmin(nuevoNombre, tipo);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      setNuevoNombre('');
      setSuccessMsg('Categoría creada correctamente.');
      cargar();
    } catch (e) {
      const msg = e?.message || 'No se pudo crear la categoría.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  const manejarToggle = async (cat) => {
    if (enviando) return;
    setErrorMsg('');
    setSuccessMsg('');
    setEnviando(true);
    try {
      await cambiarEstadoCategoriaAdmin(cat.id_categoria, cat.estado);
      cargar();
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudo actualizar la categoría.');
    } finally {
      setEnviando(false);
    }
  };

  const manejarCrearHabilidad = async () => {
    if (enviando) return;
    setErrorMsg('');
    setSuccessMsg('');
    setEnviando(true);
    try {
      const res = await crearHabilidadAdmin({
        idCategoria: idCategoriaHab,
        nombre: nombreHab,
        descripcion: descripcionHab,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error', res.error);
        return;
      }
      setNombreHab('');
      setDescripcionHab('');
      setSuccessMsg('Habilidad agregada al catálogo.');
      cargar();
    } catch (e) {
      const msg = e?.message || 'No se pudo crear la habilidad.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  const categoriasActivas = categories.filter((c) => c.estado === 1);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, vista === 'categorias' && styles.tabBtnActive]}
            onPress={() => {
              setVista('categorias');
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            <Text style={[styles.tabText, vista === 'categorias' && styles.tabTextActive]}>
              Categorías ({categories.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, vista === 'habilidades' && styles.tabBtnActive]}
            onPress={() => {
              setVista('habilidades');
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            <Text style={[styles.tabText, vista === 'habilidades' && styles.tabTextActive]}>
              Habilidades ({habilidades.length})
            </Text>
          </TouchableOpacity>
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

        {vista === 'categorias' ? (
          <>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id_categoria}
                style={styles.card}
                onPress={() => manejarToggle(cat)}
                disabled={enviando}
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

            <TouchableOpacity
              style={[styles.btnPrimary, enviando && styles.btnDisabled]}
              onPress={manejarCrearCategoria}
              disabled={enviando}
            >
              <Text style={styles.btnPrimaryText}>
                {enviando ? 'Guardando...' : '+ Nueva categoría'}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {habilidades.map((hab) => (
              <View key={hab.id_habilidad} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{hab.nombre}</Text>
                  <View style={hab.categoria_estado === 1 ? styles.badgeActive : styles.badgeInactive}>
                    <Text
                      style={
                        hab.categoria_estado === 1
                          ? styles.badgeActiveText
                          : styles.badgeInactiveText
                      }
                    >
                      {hab.categoria_nombre}
                    </Text>
                  </View>
                </View>
                {hab.descripcion ? <Text style={styles.cardSubtitle}>{hab.descripcion}</Text> : null}
              </View>
            ))}

            <Text style={styles.label}>Categoría de la nueva habilidad</Text>
            {categoriasActivas.length === 0 ? (
              <Text style={styles.errorText}>
                No hay categorías activas. Activa o crea una categoría primero.
              </Text>
            ) : (
              <View style={styles.chipRow}>
                {categoriasActivas.map((cat) => {
                  const activa = idCategoriaHab === cat.id_categoria;
                  return (
                    <TouchableOpacity
                      key={cat.id_categoria}
                      style={[styles.chip, activa && styles.chipActive]}
                      onPress={() => setIdCategoriaHab(cat.id_categoria)}
                    >
                      <Text style={[styles.chipText, activa && styles.chipTextActive]}>
                        {cat.nombre}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <Text style={styles.label}>Nueva habilidad</Text>
            <TextInput
              style={styles.input}
              value={nombreHab}
              onChangeText={setNombreHab}
              placeholder="Ej. Excel avanzado, Fotografía..."
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.label}>Descripción (opcional)</Text>
            <TextInput
              style={styles.input}
              value={descripcionHab}
              onChangeText={setDescripcionHab}
              placeholder="Breve detalle de la habilidad"
              placeholderTextColor="#94A3B8"
            />

            <TouchableOpacity
              style={[
                styles.btnPrimary,
                (enviando || categoriasActivas.length === 0) && styles.btnDisabled,
              ]}
              onPress={manejarCrearHabilidad}
              disabled={enviando || categoriasActivas.length === 0}
            >
              <Text style={styles.btnPrimaryText}>
                {enviando ? 'Guardando...' : '+ Nueva habilidad'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 20 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  tabTextActive: { color: COLORS.white },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  successText: { color: '#15803D', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, flex: 1 },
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
    color: COLORS.textDark,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textDark },
  chipTextActive: { color: COLORS.white },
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
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
});