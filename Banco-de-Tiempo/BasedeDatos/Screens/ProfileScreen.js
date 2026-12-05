import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerCatalogoHabilidades } from '../../services/authService';
import { actualizarPerfilActual, obtenerPerfilActual } from '../../services/profileService';
import { COLORS } from './theme';

const createDraft = (usuario) => ({
  nombre: usuario.nombre || '',
  correo: usuario.correo || '',
  telefono: usuario.telefono || '',
  biografia: usuario.biografia || '',
});

export function ProfileScreen({ showBackButton = true }) {
  const [draft, setDraft] = useState(null);
  const [catalogo, setCatalogo] = useState([]);
  const [habilidadesIds, setHabilidadesIds] = useState([]);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(false);
  const [calificaciones, setCalificaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useFocusEffect(
    useCallback(() => {
      let activa = true;
      setCargando(true);
      setErrorMsg('');
      setSuccessMsg('');

      Promise.all([obtenerPerfilActual(), obtenerCatalogoHabilidades()])
        .then(([perfil, habilidades]) => {
          if (!activa) return;
          setDraft(createDraft(perfil.usuario));
          setCatalogo(habilidades);
          setHabilidadesIds(perfil.habilidades.map((item) => item.id_habilidad));
          setCalificaciones(perfil.calificaciones);
        })
        .catch((error) => {
          if (activa) {
            setErrorMsg(error?.message || 'No se pudo cargar tu perfil.');
          }
        })
        .finally(() => {
          if (activa) setCargando(false);
        });

      return () => {
        activa = false;
      };
    }, [])
  );

  const cambiarCampo = (campo, valor) => {
    setErrorMsg('');
    setSuccessMsg('');
    setDraft((actual) => ({ ...actual, [campo]: valor }));
  };

  const agregarHabilidad = (idHabilidad) => {
    setSuccessMsg('');
    setHabilidadesIds((actuales) =>
      actuales.includes(idHabilidad) ? actuales : [...actuales, idHabilidad]
    );
  };

  const quitarHabilidad = (idHabilidad) => {
    setSuccessMsg('');
    setHabilidadesIds((actuales) => actuales.filter((id) => id !== idHabilidad));
  };

  const guardar = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setGuardando(true);
    try {
      const resultado = await actualizarPerfilActual({ ...draft, habilidadesIds });
      if (!resultado.ok) {
        setErrorMsg(resultado.error);
        Alert.alert('No se pudo guardar', resultado.error);
        return;
      }

      setDraft(createDraft(resultado.perfil.usuario));
      setHabilidadesIds(resultado.perfil.habilidades.map((item) => item.id_habilidad));
      setCalificaciones(resultado.perfil.calificaciones);
      setSuccessMsg('Tus datos y habilidades se guardaron correctamente.');
    } catch (error) {
      const mensaje = error?.message || 'Ocurrió un error al guardar tu perfil.';
      setErrorMsg(mensaje);
      Alert.alert('Error', mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const promedio = calificaciones.length
    ? (
        calificaciones.reduce((total, item) => total + item.estrellas, 0) /
        calificaciones.length
      ).toFixed(1)
    : null;
  const habilidadesSeleccionadas = catalogo.filter((item) =>
    habilidadesIds.includes(item.id_habilidad)
  );
  const habilidadesDisponibles = catalogo.filter(
    (item) => !habilidadesIds.includes(item.id_habilidad)
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi perfil</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Mantén actualizados tus datos y las habilidades que ofreces.
        </Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}
        {cargando ? <ActivityIndicator color={COLORS.navy} style={styles.loader} /> : null}

        {!cargando && draft ? (
          <>
            <Text style={styles.sectionTitle}>Calificaciones recibidas</Text>
            {promedio ? (
              <View style={styles.ratingSummary}>
                <Text style={styles.averageRating}>{promedio}</Text>
                <View>
                  <Text style={styles.summaryStars} accessibilityLabel={`Promedio de ${promedio} de 5 estrellas`}>
                    {'★'.repeat(Math.round(Number(promedio)))}
                    {'☆'.repeat(5 - Math.round(Number(promedio)))}
                  </Text>
                  <Text style={styles.ratingCount}>
                    {calificaciones.length}{' '}
                    {calificaciones.length === 1 ? 'calificación' : 'calificaciones'}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.emptyRatings}>Aún no has recibido calificaciones.</Text>
            )}

            {calificaciones.map((item) => (
              <View key={item.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewHeading}>
                    <Text style={styles.reviewer}>{item.reviewer}</Text>
                    <Text style={styles.reviewService}>{item.servicio}</Text>
                  </View>
                  <Text style={styles.reviewDate}>{item.fecha?.slice(0, 10)}</Text>
                </View>
                <Text style={styles.reviewStars} accessibilityLabel={`${item.estrellas} de 5 estrellas`}>
                  {'★'.repeat(item.estrellas)}
                  {'☆'.repeat(5 - item.estrellas)}
                </Text>
                {!!item.comentario && <Text style={styles.reviewComment}>{item.comentario}</Text>}
              </View>
            ))}

            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
              style={styles.input}
              value={draft.nombre}
              onChangeText={(valor) => cambiarCampo('nombre', valor)}
              placeholder="Tu nombre"
              placeholderTextColor={COLORS.textMuted}
              accessibilityLabel="Nombre completo"
            />

            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              value={draft.correo}
              onChangeText={(valor) => cambiarCampo('correo', valor)}
              placeholder="tu@correo.com"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              accessibilityLabel="Correo electrónico"
            />

            <Text style={styles.label}>Teléfono</Text>
            <TextInput
              style={styles.input}
              value={draft.telefono}
              onChangeText={(valor) => cambiarCampo('telefono', valor)}
              placeholder="Tu teléfono"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              accessibilityLabel="Teléfono"
            />

            <Text style={styles.label}>Sobre mí</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={draft.biografia}
              onChangeText={(valor) => cambiarCampo('biografia', valor)}
              placeholder="Cuéntales algo sobre ti"
              placeholderTextColor={COLORS.textMuted}
              multiline
              textAlignVertical="top"
              accessibilityLabel="Sobre mí"
            />

            <View style={styles.skillsHeader}>
              <Text style={[styles.sectionTitle, styles.skillsTitle]}>Mis habilidades</Text>
              <TouchableOpacity
                style={styles.addSkillButton}
                onPress={() => setMostrarCatalogo(true)}
                accessibilityRole="button"
              >
                <Text style={styles.addSkillButtonText}>Agregar habilidad</Text>
              </TouchableOpacity>
            </View>
            {habilidadesSeleccionadas.length > 0 ? (
              <View style={styles.skills}>
                {habilidadesSeleccionadas.map((habilidad) => (
                  <View key={habilidad.id_habilidad} style={styles.skillRow}>
                    <Text style={styles.skillText}>{habilidad.nombre}</Text>
                    <TouchableOpacity
                      onPress={() => quitarHabilidad(habilidad.id_habilidad)}
                      accessibilityRole="button"
                      accessibilityLabel={`Quitar ${habilidad.nombre}`}
                      style={styles.removeSkillButton}
                    >
                      <Text style={styles.removeSkillButtonText}>Quitar</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptySkills}>Aún no has agregado habilidades.</Text>
            )}

            <TouchableOpacity
              style={[styles.saveButton, guardando && styles.disabledButton]}
              onPress={guardar}
              disabled={guardando}
            >
              <Text style={styles.saveButtonText}>
                {guardando ? 'Guardando...' : 'Guardar perfil'}
              </Text>
            </TouchableOpacity>
          </>
        ) : null}

        {showBackButton && (
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Volver</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <Modal
        visible={mostrarCatalogo}
        transparent
        animationType="fade"
        onRequestClose={() => setMostrarCatalogo(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Agregar habilidad</Text>
            <Text style={styles.modalHint}>Elige una habilidad del catálogo disponible.</Text>
            <ScrollView style={styles.availableSkills}>
              {habilidadesDisponibles.map((habilidad) => (
                <View key={habilidad.id_habilidad} style={styles.availableSkillRow}>
                  <Text style={styles.skillText}>{habilidad.nombre}</Text>
                  <TouchableOpacity
                    onPress={() => agregarHabilidad(habilidad.id_habilidad)}
                    accessibilityRole="button"
                    accessibilityLabel={`Agregar ${habilidad.nombre}`}
                    style={styles.addAvailableSkillButton}
                  >
                    <Text style={styles.addAvailableSkillButtonText}>Agregar</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {habilidadesDisponibles.length === 0 ? (
                <Text style={styles.emptySkills}>
                  {catalogo.length === 0
                    ? 'No hay habilidades disponibles.'
                    : 'Ya agregaste todas las habilidades disponibles.'}
                </Text>
              ) : null}
            </ScrollView>
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setMostrarCatalogo(false)}
              accessibilityRole="button"
            >
              <Text style={styles.closeModalButtonText}>Listo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  intro: { color: COLORS.textMuted, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  loader: { marginVertical: 24 },
  sectionTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '800', marginTop: 16, marginBottom: 10 },
  ratingSummary: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.cardBg, borderRadius: 10, padding: 14, marginBottom: 10 },
  averageRating: { color: COLORS.navy, fontSize: 30, fontWeight: '800' },
  summaryStars: { color: COLORS.wine, fontSize: 17, letterSpacing: 1 },
  ratingCount: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  emptyRatings: { color: COLORS.textMuted, fontSize: 13, backgroundColor: COLORS.cardBg, borderRadius: 8, padding: 12, marginBottom: 10 },
  reviewCard: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, padding: 12, marginBottom: 8 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewHeading: { flex: 1, paddingRight: 8 },
  reviewer: { color: COLORS.textDark, fontSize: 13, fontWeight: '700' },
  reviewService: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  reviewDate: { color: COLORS.textMuted, fontSize: 11 },
  reviewStars: { color: COLORS.wine, fontSize: 15, letterSpacing: 1, marginTop: 7 },
  reviewComment: { color: COLORS.textDark, fontSize: 12, lineHeight: 17, marginTop: 5 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 12, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.textDark },
  bioInput: { minHeight: 88 },
  skillsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 16, marginBottom: 10 },
  skillsTitle: { flex: 1, marginTop: 0, marginBottom: 0 },
  addSkillButton: { backgroundColor: COLORS.wine, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9 },
  addSkillButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  skills: { gap: 8 },
  skillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9 },
  skillText: { color: COLORS.textDark, fontSize: 12, fontWeight: '600' },
  removeSkillButton: { paddingHorizontal: 8, paddingVertical: 4 },
  removeSkillButtonText: { color: COLORS.wine, fontSize: 11, fontWeight: '700' },
  emptySkills: { color: COLORS.textMuted, fontSize: 13, backgroundColor: COLORS.cardBg, borderRadius: 8, padding: 12 },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(15, 23, 42, 0.55)', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: 12, padding: 18, maxHeight: '80%' },
  modalTitle: { color: COLORS.navy, fontSize: 17, fontWeight: '800' },
  modalHint: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, marginTop: 5, marginBottom: 10 },
  availableSkills: { flexGrow: 0, maxHeight: 320 },
  availableSkillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 10 },
  addAvailableSkillButton: { backgroundColor: COLORS.navy, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  addAvailableSkillButtonText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  closeModalButton: { backgroundColor: COLORS.wine, borderRadius: 8, alignItems: 'center', paddingVertical: 10, marginTop: 12 },
  closeModalButtonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  saveButton: { backgroundColor: COLORS.wine, borderRadius: 8, alignItems: 'center', paddingVertical: 12, marginTop: 20 },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  backButton: { borderWidth: 1, borderColor: COLORS.navy, borderRadius: 8, alignItems: 'center', paddingVertical: 11, marginTop: 12 },
  backButtonText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
  successText: { color: '#15803D', fontSize: 12, fontWeight: '600', marginBottom: 12 },
});
