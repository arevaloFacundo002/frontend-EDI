import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../types/task';
import { colors, radius } from '../theme';

type TaskCardProps = {
  task: Task;
  busy?: boolean; // true mientras hay una operación en curso sobre esta tarea
  onToggle: () => void;
  onDelete: () => void;
};

export function TaskCard({ task, busy = false, onToggle, onDelete }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const created = new Date(task.createdAt).toLocaleString();

  return (
    <View style={[styles.card, busy && styles.busy]}>
      <View style={[styles.stripe, task.completed && styles.stripeDone]} />
      <View style={styles.body}>
        <View style={styles.topLine}>
          <Pressable
            testID={`toggle-${task.id}`}
            accessibilityRole="button"
            accessibilityLabel={`Cambiar estado de ${task.title}`}
            disabled={busy}
            style={[styles.check, task.completed && styles.checked]}
            onPress={onToggle}
          >
            <Text style={styles.checkText}>{task.completed ? '✓' : ''}</Text>
          </Pressable>
          <View style={styles.content}>
            <Text style={[styles.title, task.completed && styles.completed]}>{task.title}</Text>
            <Text style={[styles.state, task.completed && styles.stateDone]}>
              {busy ? 'Guardando…' : task.completed ? 'Completada' : 'Pendiente'}
            </Text>
          </View>
          <Pressable
            testID={`expand-${task.id}`}
            accessibilityRole="button"
            accessibilityLabel={`Ver detalle de ${task.title}`}
            onPress={() => setExpanded((current) => !current)}
            style={styles.expandButton}
          >
            <Text style={styles.expandText}>{expanded ? '−' : '+'}</Text>
          </Pressable>
        </View>
        {expanded ? (
          <View style={styles.details} testID={`details-${task.id}`}>
            <Text style={styles.description}>
              {task.description ? task.description : 'Sin descripción.'}
            </Text>
            <Text style={styles.date}>Creada: {created}</Text>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onDelete}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteText}>Eliminar tarea</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, marginBottom: 10, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  busy: { opacity: 0.6 },
  stripe: { width: 5, backgroundColor: colors.primary },
  stripeDone: { backgroundColor: colors.done },
  body: { flex: 1, padding: 14 },
  topLine: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: { height: 26, width: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.faint, justifyContent: 'center', alignItems: 'center' },
  checked: { backgroundColor: colors.done, borderColor: colors.done },
  checkText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
  content: { flex: 1 },
  title: { color: colors.ink, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  completed: { color: colors.faint, textDecorationLine: 'line-through' },
  state: { color: colors.primary, fontSize: 12, marginTop: 3, fontWeight: '600' },
  stateDone: { color: colors.done },
  expandButton: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center' },
  expandText: { color: colors.primary, fontWeight: '800', fontSize: 20 },
  details: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  description: { fontSize: 14, color: colors.muted, lineHeight: 21 },
  date: { fontSize: 12, color: colors.faint, marginTop: 8 },
  deleteButton: { alignSelf: 'flex-start', marginTop: 12, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.dangerSoft, borderRadius: radius.sm },
  deleteText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});
