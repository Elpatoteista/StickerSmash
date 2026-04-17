// Acá configuramos el layout principal, usamos Stack para manejar la navegación entre pantallas
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      {/* Acá pusimos el Stack y le ocultamos el header de las tabs para que se vea más limpio */}
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      {/* Agregamos el StatusBar en modo "light" para que el texto se vea blanco sobre el fondo oscuro */}
      <StatusBar style="light" />
    </>
  );
}
