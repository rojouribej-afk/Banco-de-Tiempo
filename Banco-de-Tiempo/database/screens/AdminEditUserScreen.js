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
import { router, useLocalSearchParams } from 'expo-router';
import {
  guardarCambiosUsuarioAdmin,
  obtenerUsuarioDetalleAdmin,
} from '../../services/adminService';
import { COLORS } from './theme';

export function AdminEditUserScreen() {
  const { id_usuario } = useLocalSearchParams();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [estado, setEstado] = useState(1);
  const [idRol, setIdRol] = useState(1);

  useEffect(() => {
    obtenerUsuarioDetalleAdmin(id_usuario).then((u) => {
      if (u) {
        setNombre(u.nombre);
        setCorreo(u.correo);
        setEstado(u.estado);
        setIdRol(u.id_rol);
      }
    });
  }, [id_usuario]);

  const manejarGuardar = async (nuevoRol = idRol) => {
    const res = await guardarCambiosUsuarioAdmin({
      idUsuario: id_usuario,
      nombre,
      contrasena,
      estado,
      idRol: nuevoRol,
    });
    if (!res.ok) {
      Alert.alert('Error', res.error);
      return;
    }
    Alert.alert('Actualizado', 'Usuario actualizado correctamente.');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.userHead}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{nombre ? nombre[0] : 'U'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{nombre}</Text>
            <Text style={styles.userEmail}>{correo}</Text>
          </View>
        </View>

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

        <Text style={styles.label}>Nueva contraseña (opcional)</Text>
        <TextInput
          style={styles.input}
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Restablecer contraseña"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Estado</Text>
        <View style={styles.statusRow}>
          {[
            { label: 'Activo', val: 1 },
            { label: 'Baja / Inactivo', val: 0 },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.statusBtn, estado === item.val && styles.statusBtnActive]}
              onPress={() => setEstado(item.val)}
            >
              <Text style={[styles.statusText, estado === item.val && styles.statusTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.btnPrimary} onPress={() => manejarGuardar(idRol)}>
          <Text style={styles.btnPrimaryText}>Guardar cambios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={() => manejarGuardar(idRol === 2 ? 1 : 2)}
        >
          <Text style={styles.btnOutlineText}>
            {idRol === 2 ? 'Cambiar a Cliente/Vendedor' : 'Hacer administrador'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  container: { padding: 22 },
  userHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: COLORS.white, fontWeight: '800', fontSize: 18 },
  userName: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  userEmail: { fontSize: 11, color: COLORS.textMuted },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  statusRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginVertical: 14,
    overflow: 'hidden',
  },
  statusBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: COLORS.white },
  statusBtnActive: { backgroundColor: COLORS.navy },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.textDark },
  statusTextActive: { color: COLORS.white },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  btnPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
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
