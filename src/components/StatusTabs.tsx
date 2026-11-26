import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TaskStatus } from '../types/task';
import { colors, radius } from '../theme';

const options: { key: TaskStatus; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'pendientes', label: 'Pendientes' },
  { key: 'completadas', label: 'Completadas' },
];

type Props = { current: TaskStatus; onChange: (status: TaskStatus) => void };

export function StatusTabs({ current, onChange }: Props) {
  return (
    <View style={styles.container}>
      {options.map((item) => {
        const active = current === item.key;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={[styles.button, active && styles.active]}
          >
            <Text style={[styles.text, active && styles.textActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: colors.primarySoft, padding: 4, borderRadius: radius.md, gap: 4, marginBottom: 14 },
  button: { flex: 1, borderRadius: radius.sm, paddingVertical: 10, alignItems: 'center' },
  active: { backgroundColor: colors.primary },
  text: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  textActive: { color: '#FFFFFF', fontWeight: '800' },
});
