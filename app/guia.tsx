import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../src/theme';

// Recorrido real de los datos (es una secuencia, por eso va numerado).
const flow = [
  'Escribís en la pantalla y tocás Agregar.',
  'app/index.tsx valida y llama a tasksService.',
  'taskService.ts envía la petición HTTP (fetch) al backend.',
  'El backend responde JSON; el servicio lo devuelve tipado.',
  'La pantalla lo guarda en el estado de React y dibuja las tarjetas.',
];

export default function GuiaScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← Volver</Text>
        </Pressable>
        <Text style={styles.title}>Cómo viaja un dato</Text>
        <Text style={styles.intro}>
          La app no guarda tareas localmente: todo vive en el backend. Las tareas son compartidas y
          no hace falta iniciar sesión.
        </Text>
        {flow.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.number}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
        <View style={styles.callout}>
          <Text style={styles.calloutText}>
            Buscar y filtrar se hace en el servidor, con una espera de 275 ms (debounce) para no
            enviar una petición por cada tecla.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 22, paddingBottom: 35, paddingTop: 14 },
  back: { paddingVertical: 10, marginBottom: 14 },
  backText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  title: { fontSize: 32, color: colors.ink, fontWeight: '800', lineHeight: 38 },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 23, marginTop: 12, marginBottom: 22 },
  step: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 16, borderRadius: radius.md, gap: 14, marginBottom: 9, borderWidth: 1, borderColor: colors.line },
  number: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, color: '#FFFFFF', textAlign: 'center', lineHeight: 28, fontWeight: '800' },
  stepText: { flex: 1, color: colors.ink, lineHeight: 21, fontSize: 14 },
  callout: { backgroundColor: colors.ink, borderRadius: radius.md, padding: 18, marginTop: 14 },
  calloutText: { color: '#E6E3F7', lineHeight: 22, fontSize: 14 },
});
