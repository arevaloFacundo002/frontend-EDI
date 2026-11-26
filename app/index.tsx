import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ActivityIndicator, FlatList, Keyboard, Pressable,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { TaskCard } from '../src/components/TaskCard';
import { StatusTabs } from '../src/components/StatusTabs';
import { ApiError, isAbortError, tasksService } from '../src/services/taskService';
import type { Task, TaskFilters, TaskStatus } from '../src/types/task';
import { getDescriptionError, getTitleError } from '../src/utils/taskValidation';
import { colors, radius } from '../src/theme';

const DEBOUNCE_MS = 275;

function messageFor(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Ocurrió un error inesperado.';
}

export default function TaskManagerScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todas');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<Set<number>>(new Set());

  // Refs: valores que cambian sin provocar un nuevo render.
  const creating = useRef(false); // bloquea un 2.º envío inmediato (antes del siguiente render)
  const busyIds = useRef(new Set<number>());
  const sequence = useRef(0); // identifica cuál es la última consulta
  const controller = useRef<AbortController | null>(null);
  const filters = useRef<TaskFilters>({ search: '', status: 'todas' });
  filters.current = { search: query, status };

  const loadTasks = useCallback(async () => {
    controller.current?.abort(); // cancela la consulta anterior
    const current = new AbortController();
    controller.current = current;
    const mine = ++sequence.current;
    setLoading(true);
    setError(null);
    try {
      const records = await tasksService.list(filters.current, current.signal);
      if (mine === sequence.current) setTasks(records); // ignora respuestas viejas
    } catch (caught) {
      if (isAbortError(caught) || mine !== sequence.current) return;
      console.error('[tasksService] No se cargaron las tareas', caught);
      setError(messageFor(caught));
    } finally {
      if (mine === sequence.current) setLoading(false); // siempre apaga el spinner
    }
  }, []);

  // Debounce: espera 275 ms sin cambios antes de consultar. La limpieza cancela todo.
  useEffect(() => {
    const timer = setTimeout(() => void loadTasks(), DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.current?.abort();
    };
  }, [query, status, loadTasks]);

  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const progress = total === 0 ? 0 : completed / total;

  // Bloquea la tarea mientras dura la operación y recarga la lista al terminar.
  async function mutate(id: number, action: () => Promise<void>) {
    if (busyIds.current.has(id)) return;
    busyIds.current.add(id);
    setBusy(new Set(busyIds.current));
    setFeedback('');
    try {
      await action();
    } catch (caught) {
      setFeedback(messageFor(caught));
      if (!(caught instanceof ApiError && caught.status === 404)) return;
    } finally {
      busyIds.current.delete(id);
      setBusy(new Set(busyIds.current));
    }
    await loadTasks();
  }

  function toggleTask(id: number) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    void mutate(id, async () => {
      const updated = await tasksService.setCompleted(id, !task.completed);
      // Estado inmutable: se crea un array nuevo, no se modifica el objeto anterior.
      setTasks((previous) => previous.map((item) => (item.id === id ? updated : item)));
    });
  }

  function deleteTask(id: number) {
    void mutate(id, async () => {
      await tasksService.remove(id);
      setFeedback('Tarea eliminada.');
    });
  }

  async function addTask() {
    if (creating.current) return;
    const problem = getTitleError(newTitle) ?? getDescriptionError(newDescription);
    if (problem) {
      setFeedback(problem);
      return;
    }
    creating.current = true;
    setSaving(true);
    setFeedback('');
    try {
      await tasksService.create({ title: newTitle.trim(), description: newDescription.trim() });
      setNewTitle('');
      setNewDescription('');
      setFeedback(
        status === 'completadas'
          ? 'Tarea agregada. Está en Pendientes.'
          : 'Tarea agregada.',
      );
      Keyboard.dismiss();
    } catch (caught) {
      setFeedback(messageFor(caught)); // se conserva el texto escrito
      return;
    } finally {
      creating.current = false;
      setSaving(false);
    }
    await loadTasks();
  }

  const hasFilters = query.trim() !== '' || status !== 'todas';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TaskCard
            busy={busy.has(item.id)}
            task={item}
            onToggle={() => toggleTask(item.id)}
            onDelete={() => deleteTask(item.id)}
          />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          <>
            <View style={styles.topRow}>
              <Text style={styles.heading}>Mis tareas</Text>
              <Pressable accessibilityRole="button" onPress={() => router.push('/guia')} style={styles.helpButton}>
                <Text style={styles.helpText}>Guía</Text>
              </Pressable>
            </View>

            <View style={styles.hero}>
              <Text style={styles.heroText}>
                {total === 0 ? 'Sin tareas por ahora' : `${completed} de ${total} completadas`}
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
              <Text style={styles.heroNote}>
                {hasFilters ? 'Según los resultados filtrados' : 'Sincronizado con el servidor'}
              </Text>
            </View>

            <View style={styles.form}>
              <TextInput
                testID="new-task-input"
                accessibilityLabel="Nombre de la nueva tarea"
                placeholder="¿Qué hay que hacer?"
                placeholderTextColor={colors.faint}
                value={newTitle}
                onChangeText={setNewTitle}
                editable={!saving}
                returnKeyType="next"
                style={styles.input}
              />
              <TextInput
                accessibilityLabel="Descripción de la nueva tarea"
                placeholder="Detalle opcional"
                placeholderTextColor={colors.faint}
                value={newDescription}
                onChangeText={setNewDescription}
                editable={!saving}
                multiline
                style={[styles.input, styles.multiline]}
              />
              <Pressable
                accessibilityRole="button"
                testID="add-task-button"
                disabled={saving}
                style={[styles.addButton, saving && styles.addDisabled]}
                onPress={() => void addTask()}
              >
                <Text style={styles.addButtonText}>{saving ? 'Guardando…' : 'Agregar tarea'}</Text>
              </Pressable>
            </View>
            {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}

            <TextInput
              testID="search-input"
              accessibilityLabel="Buscar tareas"
              placeholder="Buscar en título y descripción"
              placeholderTextColor={colors.faint}
              value={query}
              onChangeText={setQuery}
              style={[styles.input, styles.search]}
            />
            <StatusTabs current={status} onChange={setStatus} />

            <Pressable accessibilityRole="button" style={styles.reload} onPress={() => void loadTasks()}>
              <Text style={styles.reloadText}>↻ Recargar datos</Text>
            </Pressable>

            {error ? (
              <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
            ) : null}
            {loading ? (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text style={styles.loadingLabel}>Consultando tareas…</Text>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.empty}>
              {hasFilters
                ? 'Ninguna tarea coincide con la búsqueda o el filtro.'
                : 'Todavía no hay tareas. Agregá la primera.'}
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  listContainer: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 60, flexGrow: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  heading: { fontSize: 34, fontWeight: '800', color: colors.ink },
  helpButton: { backgroundColor: colors.primarySoft, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  helpText: { fontWeight: '700', color: colors.primary, fontSize: 13 },
  hero: { backgroundColor: colors.ink, borderRadius: radius.lg, padding: 20, marginBottom: 18 },
  heroText: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, backgroundColor: '#3A3562', marginTop: 16, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.highlight },
  heroNote: { color: '#B8B3DD', fontSize: 12, marginTop: 10 },
  form: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14, gap: 10, borderWidth: 1, borderColor: colors.line },
  input: { backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, color: colors.ink, fontSize: 15 },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  addButton: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' },
  addDisabled: { opacity: 0.55 },
  addButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  feedback: { color: colors.primary, fontSize: 13, fontWeight: '600', marginTop: 10 },
  search: { marginTop: 18, marginBottom: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  reload: { alignSelf: 'flex-end', paddingVertical: 6, paddingHorizontal: 4, marginBottom: 8 },
  reloadText: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 12, borderRadius: radius.sm, fontWeight: '600', marginBottom: 10, fontSize: 13 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  loadingLabel: { color: colors.muted, fontSize: 13 },
  empty: { marginTop: 30, textAlign: 'center', color: colors.muted, lineHeight: 21, fontSize: 14 },
});
