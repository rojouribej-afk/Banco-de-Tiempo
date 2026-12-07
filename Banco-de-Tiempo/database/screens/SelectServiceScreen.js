import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import {
  explorarServicios,
  obtenerCategorias,
  toggleFavoritoServicio,
} from '../../services/serviciosService';
import { COLORS } from './theme';

export function SelectServiceScreen({ embedded = false }) {
  const [busqueda, setBusqueda] = useState('');
  const [selectedTag, setSelectedTag] = useState('Todas');
  const [categorias, setCategorias] = useState(['Todas']);
  const [services, setServices] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const cats = await obtenerCategorias();
      setCategorias(['Todas', ...cats.map((c) => c.nombre)]);
      const lista = await explorarServicios(busqueda, selectedTag);
      setServices(lista);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudieron cargar los servicios.');
    }
  }, [busqueda, selectedTag]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const manejarFavorito = async (idServicio) => {
    try {
      await toggleFavoritoServicio(idServicio);
      cargar();
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudo actualizar favoritos.');
    }
  };

  const ScreenContainer = embedded ? View : SafeAreaView;

  return (
    <ScreenContainer style={styles.safe}>
      {!embedded && (
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Solicitar servicio</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.container}>
        <TextInput
          style={styles.searchInput}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar servicios"
          placeholderTextColor="#94A3B8"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll}>
          <View style={styles.tagRow}>
            {categorias.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, selectedTag === tag && styles.tagActive]}
                onPress={() => setSelectedTag(tag)}
              >
                <Text style={[styles.tagText, selectedTag === tag && styles.tagTextActive]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {services.length === 0 ? (
          <Text style={styles.emptyText}>No hay servicios disponibles con ese filtro.</Text>
        ) : (
          services.map((item) => (
            <TouchableOpacity
              key={item.id_servicio}
              style={styles.serviceCard}
              onPress={() =>
                router.push({
                  pathname: '/pedir-servicio',
                  params: { id_servicio: item.id_servicio },
                })
              }
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.nombre}</Text>
                <TouchableOpacity onPress={() => manejarFavorito(item.id_servicio)}>
                  <Text style={{ fontSize: 16 }}>{item.es_favorito ? '💙' : '🤍'}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardSubtitle}>
                {item.ofrecido_por} · ★ {item.reputacion ?? 'Nuevo'} · {item.horas} h · {item.modalidad}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  searchInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 12,
  },
  tagScroll: { marginBottom: 14 },
  tagRow: { flexDirection: 'row', gap: 6 },
  tag: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  tagActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  tagText: { fontSize: 11, fontWeight: '600', color: COLORS.textDark },
  tagTextActive: { color: COLORS.white },
  serviceCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark, flex: 1 },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  emptyText: { textAlign: 'center', color: COLORS.textMuted, marginTop: 24, fontSize: 13 },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
});