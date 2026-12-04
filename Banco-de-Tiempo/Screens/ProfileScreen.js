import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from './theme';

export const ProfileScreen = ({ profile, receivedRatings = [] }) => {
  const [draft, setDraft] = useState(profile);
  const averageRating = receivedRatings.length
    ? (receivedRatings.reduce((total, item) => total + item.stars, 0) / receivedRatings.length).toFixed(1)
    : null;

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi perfil</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>Mantén actualizados tus datos y las habilidades que ofreces.</Text>

        <Text style={styles.sectionTitle}>Calificaciones recibidas</Text>
        {averageRating ? (
          <View style={styles.ratingSummary}>
            <Text style={styles.averageRating}>{averageRating}</Text>
            <View>
              <Text style={styles.summaryStars} accessibilityLabel={`Promedio de ${averageRating} de 5 estrellas`}>
                {'★'.repeat(Math.round(Number(averageRating)))}{'☆'.repeat(5 - Math.round(Number(averageRating)))}
              </Text>
              <Text style={styles.ratingCount}>
                {receivedRatings.length} {receivedRatings.length === 1 ? 'calificación' : 'calificaciones'}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.emptyRatings}>Aún no has recibido calificaciones.</Text>
        )}

        {receivedRatings.map((item) => (
          <View key={item.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <View>
                <Text style={styles.reviewer}>{item.reviewer}</Text>
                <Text style={styles.reviewService}>{item.service}</Text>
              </View>
              <Text style={styles.reviewDate}>{item.date}</Text>
            </View>
            <Text style={styles.reviewStars} accessibilityLabel={`${item.stars} de 5 estrellas`}>
              {'★'.repeat(item.stars)}{'☆'.repeat(5 - item.stars)}
            </Text>
            {!!item.comment && <Text style={styles.reviewComment}>{item.comment}</Text>}
          </View>
        ))}

        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          value={draft.name}
          onChangeText={(value) => updateField('name', value)}
          placeholder="Tu nombre"
          placeholderTextColor={COLORS.textMuted}
          accessibilityLabel="Nombre completo"
        />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={styles.input}
          value={draft.email}
          onChangeText={(value) => updateField('email', value)}
          placeholder="tu@correo.com"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          accessibilityLabel="Correo electrónico"
        />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput
          style={styles.input}
          value={draft.phone}
          onChangeText={(value) => updateField('phone', value)}
          placeholder="Tu teléfono"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="phone-pad"
          accessibilityLabel="Teléfono"
        />

        <Text style={styles.label}>Sobre mí</Text>
        <TextInput
          style={[styles.input, styles.bioInput]}
          value={draft.bio}
          onChangeText={(value) => updateField('bio', value)}
          placeholder="Cuéntales algo sobre ti"
          placeholderTextColor={COLORS.textMuted}
          multiline
          textAlignVertical="top"
          accessibilityLabel="Sobre mí"
        />

        <Text style={styles.label}>Mis habilidades</Text>
        <View style={styles.skills}>
          {draft.skills.map((skill) => (
            <View key={skill} style={styles.skillChip}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
          {draft.skills.length === 0 && <Text style={styles.emptySkills}>No hay habilidades registradas.</Text>}
        </View>

        <View style={styles.addSkillRow}>
          <TextInput
            style={[styles.input, styles.skillInput]}
            value=""
            placeholder="Nueva habilidad"
            placeholderTextColor={COLORS.textMuted}
            accessibilityLabel="Nueva habilidad"
          />
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>Agregar</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Guardar perfil</Text>
        </TouchableOpacity>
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
  container: { padding: 20 },
  intro: { color: COLORS.textMuted, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  sectionTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '800', marginTop: 16, marginBottom: 10 },
  ratingSummary: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.cardBg, borderRadius: 10, padding: 14, marginBottom: 10 },
  averageRating: { color: COLORS.navy, fontSize: 30, fontWeight: '800' },
  summaryStars: { color: COLORS.wine, fontSize: 17, letterSpacing: 1 },
  ratingCount: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  emptyRatings: { color: COLORS.textMuted, fontSize: 13, backgroundColor: COLORS.cardBg, borderRadius: 8, padding: 12, marginBottom: 10 },
  reviewCard: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, padding: 12, marginBottom: 8 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewer: { color: COLORS.textDark, fontSize: 13, fontWeight: '700' },
  reviewService: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  reviewDate: { color: COLORS.textMuted, fontSize: 11 },
  reviewStars: { color: COLORS.wine, fontSize: 15, letterSpacing: 1, marginTop: 7 },
  reviewComment: { color: COLORS.textDark, fontSize: 12, lineHeight: 17, marginTop: 5 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 12, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.textDark },
  bioInput: { minHeight: 88 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  skillChip: { backgroundColor: COLORS.navy, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7 },
  skillText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  emptySkills: { color: COLORS.textMuted, fontSize: 12, paddingVertical: 6 },
  addSkillRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  skillInput: { flex: 1 },
  addButton: { backgroundColor: COLORS.cardBg, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  addButtonText: { color: COLORS.navy, fontSize: 12, fontWeight: '700' },
  saveButton: { backgroundColor: COLORS.wine, borderRadius: 8, alignItems: 'center', paddingVertical: 12, marginTop: 20 },
  saveButtonText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  backButton: { borderWidth: 1, borderColor: COLORS.navy, borderRadius: 8, alignItems: 'center', paddingVertical: 11, marginTop: 12 },
  backButtonText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
});
