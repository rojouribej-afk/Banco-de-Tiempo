import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { getDb } from '../database/database';

export default function RootLayout() {
  useEffect(() => {
    getDb().catch(console.error);
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="favoritos" options={{ headerShown: false }} />
      <Stack.Screen name="perfil" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
      <Stack.Screen
        name="pedir-servicio"
        options={{
          title: 'Pedir servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="subir-servicio"
        options={{
          title: 'Subir servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="impartir"
        options={{
          title: 'Impartir servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="cobrar"
        options={{
          title: 'Cobrar servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="pagar"
        options={{
          title: 'Pagar servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="calificar"
        options={{
          title: 'Calificar servicio',
          headerStyle: { backgroundColor: '#0D253F' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="editar-usuario"
        options={{
          title: 'Editar usuario',
          headerStyle: { backgroundColor: '#A81329' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen
        name="admin-categorias"
        options={{
          title: 'Gestión de categorías',
          headerStyle: { backgroundColor: '#A81329' },
          headerTintColor: '#FFFFFF',
        }}
      />
    </Stack>
  );
}
