import React, { useCallback, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { obtenerFavoritos } from '../../services/intercambiosService';
import { toggleFavoritoServicio } from '../../services/serviciosService';
import { COLORS } from './theme';

export function FavoritesScreen({ showBackButton = true }) {
  const [favoritos, setFavoritos] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let activa = true;
      setCargando(true);
      setErrorMsg('');

      obtenerFavoritos()
        .then((lista) => {
          if (activa) setFavoritos(lista);
        })
        .catch((error) => {
          if (activa) {
            setErrorMsg(error?.message || 'No se pudieron cargar tus favoritos.');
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

  const quitarFavorito = async (idServicio) => {
    try {
      await toggleFavoritoServicio(idServicio);
      setFavoritos((actuales) => actuales.filter((item) => item.id_servicio !== idServicio));
    } catch (error) {
      const mensaje = error?.message || 'No se pudo quitar el servicio de favoritos.';
      setErrorMsg(mensaje);
      Alert.alert('Error', mensaje);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis favoritos</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>Servicios guardados para consultar más tarde.</Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        {cargando ? <Text style={styles.emptyText}>Cargando favoritos...</Text> : null}

        {!cargando && favoritos.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aún no tienes favoritos</Text>
            <Text style={styles.emptyText}>
              Explora los servicios y toca el corazón para guardar los que te interesan.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() =>
                router.push({ pathname: '/(tabs)/servicios', params: { mode: 'explorar' } })
              }
            >
              <Text style={styles.primaryButtonText}>Explorar servicios</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {favoritos.map((servicio) => (
          <View key={servicio.id_servicio} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{servicio.servicio}</Text>
                <Text style={styles.cardSubtitle}>
                  {servicio.vendedor} · {servicio.horas} h · {servicio.modalidad}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => quitarFavorito(servicio.id_servicio)}
                accessibilityRole="button"
                accessibilityLabel={`Quitar ${servicio.servicio} de favoritos`}
                style={styles.removeButton}
              >
                <Text style={styles.removeIcon}>♥</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.requestButton}
              onPress={() =>
                router.push({
                  pathname: '/pedir-servicio',
                  params: { id_servicio: servicio.id_servicio },
                })
              }
            >
              <Text style={styles.requestButtonText}>Solicitar servicio</Text>
            </TouchableOpacity>
          </View>
        ))}

        {showBackButton && (
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Volver</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20, flexGrow: 1 },
  subtitle: { color: COLORS.textMuted, fontSize: 13, marginBottom: 16 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 14, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardContent: { flex: 1, paddingRight: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  cardSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  removeButton: { padding: 6 },
  removeIcon: { fontSize: 22, color: COLORS.wine },
  requestButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.navy,
    borderRadius: 7,
  },
  requestButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  emptyState: {
    alignItems: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    marginTop: 12,
  },
  emptyTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  emptyText: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 19 },
  primaryButton: { backgroundColor: COLORS.wine, borderRadius: 8, paddingVertical: 11, paddingHorizontal: 16, marginTop: 16 },
  primaryButtonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  backButton: { borderWidth: 1, borderColor: COLORS.navy, borderRadius: 8, alignItems: 'center', paddingVertical: 11, marginTop: 4 },
  backButtonText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 12 },
});
