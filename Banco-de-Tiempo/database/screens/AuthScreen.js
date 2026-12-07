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
import {
  iniciarSesion,
  obtenerCatalogoHabilidades,
  registrarUsuario,
} from '../../services/authService';
import { COLORS } from './theme';

export function LoginScreen() {
  const [correo, setCorreo] = useState('mariana@correo.mx');
  const [contrasena, setContrasena] = useState('Mariana2026');
  const [errorMsg, setErrorMsg] = useState('');
  const [enviando, setEnviando] = useState(false);

  const manejarLogin = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await iniciarSesion(correo, contrasena);
      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Acceso denegado', res.error);
        return;
      }
      if (res.usuario.rol_nombre === 'Administrador') {
        router.replace('/(admin)');
      } else {
        router.replace('/(tabs)');
      }
    } catch (e) {
      const msg = e?.message || 'Error al abrir la base de datos SQLite.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Banco de Tiempo y Talento</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.container, { flexGrow: 1, justifyContent: 'center' }]}>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.subtitle}>Intercambia tu tiempo, no tu dinero.</Text>

        <Text style={styles.label}>Usuario (correo)</Text>
        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="mariana@correo.mx"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="••••••••"
          secureTextEntry
          placeholderTextColor="#94A3B8"
        />

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={[styles.btnPrimary, enviando && styles.btnDisabled]}
          onPress={manejarLogin}
          disabled={enviando}
        >
          <Text style={styles.btnPrimaryText}>{enviando ? 'Entrando...' : 'Entrar'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={() => router.push('/register')}
          disabled={enviando}
        >
          <Text style={styles.btnOutlineText}>Crear cuenta</Text>
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          Demo: mariana@correo.mx / Mariana2026 · admin@bancotiempo.mx / Admin2026!
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export function RegisterScreen() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [habilidades, setHabilidades] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    obtenerCatalogoHabilidades()
      .then(setHabilidades)
      .catch((e) => {
        const msg = e?.message || 'No se pudo cargar el catálogo de habilidades.';
        setErrorMsg(msg);
        Alert.alert('Error', msg);
      });
  }, []);

  const toggleHabilidad = (id) => {
    setSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const manejarRegistro = async () => {
    if (enviando) return;
    setErrorMsg('');
    setEnviando(true);
    try {
      const res = await registrarUsuario({
        nombre,
        correo,
        telefono,
        contrasena,
        habilidadesIds: seleccionadas,
      });

      if (!res.ok) {
        setErrorMsg(res.error);
        Alert.alert('Error de registro', res.error);
        return;
      }

      Alert.alert('Cuenta creada', 'Recibiste 2 créditos de bienvenida.');
      router.replace('/(tabs)');
    } catch (e) {
      const msg = e?.message || 'Error al registrar en SQLite.';
      setErrorMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Registro</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Crea tu cuenta</Text>

        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ana López"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Correo</Text>
        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="ana@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput
          style={styles.input}
          value={telefono}
          onChangeText={setTelefono}
          placeholder="442 123 4567"
          keyboardType="phone-pad"
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Contraseña (mínimo 8 caracteres)</Text>
        <TextInput
          style={styles.input}
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="••••••••"
          secureTextEntry
          placeholderTextColor="#94A3B8"
        />

        <Text style={styles.label}>Tus habilidades</Text>
        <View style={styles.chipRow}>
          {habilidades.map((hab) => {
            const activa = seleccionadas.includes(hab.id_habilidad);
            return (
              <TouchableOpacity
                key={hab.id_habilidad}
                style={[styles.chip, activa && styles.chipActive]}
                onPress={() => toggleHabilidad(hab.id_habilidad)}
              >
                <Text style={[styles.chipText, activa && styles.chipTextActive]}>
                  {hab.nombre}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity
          style={[styles.btnPrimary, enviando && styles.btnDisabled]}
          onPress={manejarRegistro}
          disabled={enviando}
        >
          <Text style={styles.btnPrimaryText}>{enviando ? 'Registrando...' : 'Registrarme'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnOutline} onPress={() => router.back()} disabled={enviando}>
          <Text style={styles.btnOutlineText}>Ya tengo cuenta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 24 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  subtitle: { fontSize: 13, color: COLORS.textMuted, marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textDark,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, marginBottom: 16 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textDark },
  chipTextActive: { color: COLORS.white },
  btnPrimary: {
    backgroundColor: COLORS.wine,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  btnDisabled: { opacity: 0.6 },
  btnPrimaryText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  btnOutlineText: { color: COLORS.navy, fontSize: 14, fontWeight: '700' },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginTop: 10 },
  footerNote: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: 18 },
});