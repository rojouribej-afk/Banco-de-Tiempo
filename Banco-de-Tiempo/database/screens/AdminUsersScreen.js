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
import { consultarUsuariosAdmin } from '../../services/adminService';
import { COLORS } from './theme';

export function AdminUsersScreen() {
  const [busqueda, setBusqueda] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [users, setUsers] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const cargar = useCallback(async () => {
    setErrorMsg('');
    try {
      const lista = await consultarUsuariosAdmin(busqueda, filter);
      setUsers(lista);
    } catch (e) {
      setErrorMsg(e?.message || 'No se pudo cargar la lista de usuarios.');
    }
  }, [busqueda, filter]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerAdmin}>
        <Text style={styles.headerTitle}>Usuarios</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <TextInput
          style={styles.searchInput}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre o correo"
          placeholderTextColor="#94A3B8"
        />

        <View style={styles.chipRow}>
          {['Todos', 'Activos', 'Suspendidos', 'Admins'].map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[styles.chip, filter === tag && styles.chipActive]}
              onPress={() => setFilter(tag)}
            >
              <Text style={[styles.chipText, filter === tag && styles.chipTextActive]}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {users.map((user) => {
          const etiqueta =
            user.rol_nombre === 'Administrador'
              ? 'Admin'
              : user.estado === 1
                ? 'Activo'
                : 'Inactivo';
          return (
            <TouchableOpacity
              key={user.id_usuario}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: '/editar-usuario',
                  params: { id_usuario: user.id_usuario },
                })
              }
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{user.nombre}</Text>
                <View
                  style={[
                    styles.badge,
                    etiqueta === 'Inactivo' && { backgroundColor: '#E2E8F0' },
                    etiqueta === 'Admin' && { backgroundColor: '#EDE9FE' },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      etiqueta === 'Inactivo' && { color: COLORS.textMuted },
                      etiqueta === 'Admin' && { color: '#6D28D9' },
                    ]}
                  >
                    {etiqueta}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardSubtitle}>{user.correo}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  headerAdmin: { backgroundColor: COLORS.wine, paddingVertical: 18, alignItems: 'center' },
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textDark },
  chipTextActive: { color: COLORS.white },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 10 },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  cardSubtitle: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  badge: { backgroundColor: COLORS.badgeBlue, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  badgeText: { fontSize: 10, color: COLORS.badgeTextBlue, fontWeight: '700' },
});