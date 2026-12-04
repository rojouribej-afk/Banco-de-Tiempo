import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from './theme';
import { SERVICES } from './SelectServiceScreen';

export const FavoritesScreen = ({ favoritedServiceIds }) => {
  const favorites = SERVICES.filter((service) => favoritedServiceIds.includes(service.id));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis favoritos</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.subtitle}>Servicios que guardaste para consultar más tarde.</Text>

        {favorites.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aún no tienes favoritos</Text>
            <Text style={styles.emptyText}>Explora los servicios y toca el corazón para guardarlos.</Text>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Explorar servicios</Text>
            </TouchableOpacity>
          </View>
        ) : (
          favorites.map((service) => (
            <View key={service.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{service.title}</Text>
                  <Text style={styles.cardSubtitle}>
                    {service.author} · ★ {service.rating} · {service.duration}
                  </Text>
                </View>
                <TouchableOpacity style={styles.removeButton}>
                  <Text style={styles.removeIcon}>♥</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.requestButton}>
                <Text style={styles.requestButtonText}>Solicitar servicio</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <TouchableOpacity style={styles.backButton}>
          <Text style={styles.backButtonText}>Volver al inicio</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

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
  removeButton: { padding: 4 },
  removeIcon: { fontSize: 22, color: COLORS.wine },
  requestButton: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: COLORS.navy, borderRadius: 7 },
  requestButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  emptyState: { alignItems: 'center', padding: 24, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, marginTop: 12 },
  emptyTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '700' },
  emptyText: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 19 },
  primaryButton: { backgroundColor: COLORS.wine, borderRadius: 8, paddingVertical: 11, paddingHorizontal: 16, marginTop: 16 },
  primaryButtonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  backButton: { borderWidth: 1, borderColor: COLORS.navy, borderRadius: 8, alignItems: 'center', paddingVertical: 11, marginTop: 4 },
  backButtonText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
});
