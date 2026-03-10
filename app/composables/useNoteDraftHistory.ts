import type { NoteDraft, Todo } from '~/types/note'
import { areDraftsEqual, cloneNoteDraft } from '~/utils/notes'
import type { DiffMode, DraftDiff } from '~/types/diffTypes'

const DEFAULT_HISTORY_LIMIT = 50

function trimHistory<T>(history: T[], limit: number) {
  return history.length <= limit ? history : history.slice(history.length - limit)
}

function cloneTodo(todo: Todo): Todo {
  return {
    ...todo,
  }
}

function areTodosEqual(left: Todo[], right: Todo[]) {
  if (left.length !== right.length) {
    return false
  }

  return left.every((todo, index) => {
    const nextTodo = right[index]

    return (
      Boolean(nextTodo) &&
      todo.id === nextTodo.id &&
      todo.text === nextTodo.text &&
      todo.completed === nextTodo.completed
    )
  })
}

function findTodoChangeDiff(previousTodos: Todo[], nextTodos: Todo[]): DraftDiff | null {
  if (previousTodos.length !== nextTodos.length) {
    return null
  }

  const changedTodos: Array<{ before: Todo; after: Todo }> = []

  for (let index = 0; index < previousTodos.length; index += 1) {
    const previousTodo = previousTodos[index]
    const nextTodo = nextTodos[index]

    if (
      previousTodo.id === nextTodo.id &&
      previousTodo.text === nextTodo.text &&
      previousTodo.completed === nextTodo.completed
    ) {
      continue
    }

    if (previousTodo.id !== nextTodo.id) {
      return null
    }

    changedTodos.push({
      before: previousTodo,
      after: nextTodo,
    })
  }

  if (changedTodos.length !== 1) {
    return null
  }

  const [{ before, after }] = changedTodos

  if (before.text !== after.text && before.completed === after.completed) {
    return {
      type: 'setTodoText',
      todoId: before.id,
      before: before.text,
      after: after.text,
    }
  }

  if (before.completed !== after.completed && before.text === after.text) {
    return {
      type: 'toggleTodo',
      todoId: before.id,
      before: before.completed,
      after: after.completed,
    }
  }

  return null
}

function findAddedTodo(previousTodos: Todo[], nextTodos: Todo[]) {
  if (nextTodos.length !== previousTodos.length + 1) {
    return null
  }

  let insertIndex = 0

  while (
    insertIndex < previousTodos.length &&
    previousTodos[insertIndex].id === nextTodos[insertIndex].id &&
    previousTodos[insertIndex].text === nextTodos[insertIndex].text &&
    previousTodos[insertIndex].completed === nextTodos[insertIndex].completed
  ) {
    insertIndex += 1
  }

  const addedTodo = nextTodos[insertIndex]

  if (!addedTodo) {
    return null
  }

  for (let index = insertIndex; index < previousTodos.length; index += 1) {
    const previousTodo = previousTodos[index]
    const nextTodo = nextTodos[index + 1]

    if (
      previousTodo.id !== nextTodo?.id ||
      previousTodo.text !== nextTodo.text ||
      previousTodo.completed !== nextTodo.completed
    ) {
      return null
    }
  }

  return {
    type: 'addTodo' as const,
    todo: cloneTodo(addedTodo),
    index: insertIndex,
  }
}

function findRemovedTodo(previousTodos: Todo[], nextTodos: Todo[]) {
  if (nextTodos.length !== previousTodos.length - 1) {
    return null
  }

  let removeIndex = 0

  while (
    removeIndex < nextTodos.length &&
    previousTodos[removeIndex].id === nextTodos[removeIndex].id &&
    previousTodos[removeIndex].text === nextTodos[removeIndex].text &&
    previousTodos[removeIndex].completed === nextTodos[removeIndex].completed
  ) {
    removeIndex += 1
  }

  const removedTodo = previousTodos[removeIndex]

  if (!removedTodo) {
    return null
  }

  for (let index = removeIndex; index < nextTodos.length; index += 1) {
    const previousTodo = previousTodos[index + 1]
    const nextTodo = nextTodos[index]

    if (
      previousTodo.id !== nextTodo.id ||
      previousTodo.text !== nextTodo.text ||
      previousTodo.completed !== nextTodo.completed
    ) {
      return null
    }
  }

  return {
    type: 'removeTodo' as const,
    todo: cloneTodo(removedTodo),
    index: removeIndex,
  }
}

function buildDiff(previousDraft: NoteDraft, nextDraft: NoteDraft): DraftDiff {
  if (
    previousDraft.title !== nextDraft.title &&
    areTodosEqual(previousDraft.todos, nextDraft.todos)
  ) {
    return {
      type: 'setTitle',
      before: previousDraft.title,
      after: nextDraft.title,
    }
  }

  if (previousDraft.title === nextDraft.title) {
    const todoChangeDiff = findTodoChangeDiff(previousDraft.todos, nextDraft.todos)

    if (todoChangeDiff) {
      return todoChangeDiff
    }

    const addTodoDiff = findAddedTodo(previousDraft.todos, nextDraft.todos)

    if (addTodoDiff) {
      return addTodoDiff
    }

    const removeTodoDiff = findRemovedTodo(previousDraft.todos, nextDraft.todos)

    if (removeTodoDiff) {
      return removeTodoDiff
    }
  }

  return {
    type: 'replaceDraft',
    before: cloneNoteDraft(previousDraft),
    after: cloneNoteDraft(nextDraft),
  }
}

function updateTodo(draft: NoteDraft, todoId: string, updater: (todo: Todo) => Todo) {
  const nextDraft = cloneNoteDraft(draft)
  const todoIndex = nextDraft.todos.findIndex((todo) => todo.id === todoId)

  if (todoIndex === -1) {
    return nextDraft
  }

  nextDraft.todos.splice(todoIndex, 1, updater(nextDraft.todos[todoIndex]))

  return nextDraft
}

function insertTodo(draft: NoteDraft, todo: Todo, index: number) {
  const nextDraft = cloneNoteDraft(draft)

  if (nextDraft.todos.some((draftTodo) => draftTodo.id === todo.id)) {
    return nextDraft
  }

  const nextTodos = [...nextDraft.todos]
  const insertIndex = Math.min(Math.max(index, 0), nextTodos.length)

  nextTodos.splice(insertIndex, 0, cloneTodo(todo))
  nextDraft.todos = nextTodos

  return nextDraft
}

function removeTodoById(draft: NoteDraft, todoId: string) {
  const nextDraft = cloneNoteDraft(draft)

  nextDraft.todos = nextDraft.todos.filter((todo) => todo.id !== todoId)

  return nextDraft
}

function applyDiff(draft: NoteDraft, diff: DraftDiff, mode: DiffMode): NoteDraft {
  switch (diff.type) {
    case 'setTitle':
      return {
        ...cloneNoteDraft(draft),
        title: mode === 'undo' ? diff.before : diff.after,
      }

    case 'setTodoText':
      return updateTodo(draft, diff.todoId, (todo) => ({
        ...todo,
        text: mode === 'undo' ? diff.before : diff.after,
      }))

    case 'toggleTodo':
      return updateTodo(draft, diff.todoId, (todo) => ({
        ...todo,
        completed: mode === 'undo' ? diff.before : diff.after,
      }))

    case 'addTodo':
      return mode === 'undo'
        ? removeTodoById(draft, diff.todo.id)
        : insertTodo(draft, diff.todo, diff.index)

    case 'removeTodo':
      return mode === 'undo'
        ? insertTodo(draft, diff.todo, diff.index)
        : removeTodoById(draft, diff.todo.id)

    case 'replaceDraft':
      return cloneNoteDraft(mode === 'undo' ? diff.before : diff.after)
  }
}

export function useNoteDraftHistory(
  initialDraft: NoteDraft,
  historyLimit = DEFAULT_HISTORY_LIMIT,
) {
  const past = ref<DraftDiff[]>([])
  const presentState = ref(cloneNoteDraft(initialDraft))
  const future = ref<DraftDiff[]>([])

  const present = computed<NoteDraft>({
    get: () => presentState.value,
    set: (value) => {
      const nextDraft = cloneNoteDraft(value)

      if (areDraftsEqual(presentState.value, nextDraft)) {
        return
      }

      const diff = buildDiff(presentState.value, nextDraft)

      past.value = trimHistory([...past.value, diff], historyLimit)
      presentState.value = applyDiff(presentState.value, diff, 'redo')
      future.value = []
    },
  })

  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)

  function undo() {
    const previousDiff = past.value.at(-1)

    if (!previousDiff) {
      return
    }

    past.value = past.value.slice(0, -1)
    future.value = [...future.value, previousDiff]
    presentState.value = applyDiff(presentState.value, previousDiff, 'undo')
  }

  function redo() {
    const nextDiff = future.value.at(-1)

    if (!nextDiff) {
      return
    }

    future.value = future.value.slice(0, -1)
    past.value = trimHistory([...past.value, nextDiff], historyLimit)
    presentState.value = applyDiff(presentState.value, nextDiff, 'redo')
  }

  function reset(nextDraft: NoteDraft) {
    past.value = []
    future.value = []
    presentState.value = cloneNoteDraft(nextDraft)
  }

  return {
    past,
    present,
    future,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  }
}
