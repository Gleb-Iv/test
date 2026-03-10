import type { Note, NoteDraft, Todo } from '~/types/note'

export function createUniqueId(prefix = 'id'): string {
  const generatedId =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`

  return `${prefix}_${generatedId}`
}

export function createEmptyTodo(): Todo {
  return {
    id: createUniqueId('todo'),
    text: '',
    completed: false,
  }
}

export function createEmptyNoteDraft(): NoteDraft {
  return {
    title: '',
    todos: [createEmptyTodo()],
  }
}

export function cloneTodos(todos: Todo[]): Todo[] {
  return todos.map((todo) => ({ ...todo }))
}

export function cloneNoteDraft(note: Pick<Note, 'title' | 'todos'>): NoteDraft {
  return {
    title: note.title,
    todos: cloneTodos(note.todos),
  }
}

export function sanitizeNoteDraft(draft: NoteDraft): NoteDraft {
  return {
    title: draft.title.trim(),
    todos: draft.todos
      .map((todo) => ({
        id: todo.id || createUniqueId('todo'),
        text: todo.text.trim(),
        completed: Boolean(todo.completed),
      }))
      .filter((todo) => todo.text.length > 0),
  }
}

export function areDraftsEqual(left: NoteDraft, right: NoteDraft): boolean {
  if (left.title !== right.title || left.todos.length !== right.todos.length) {
    return false
  }

  return left.todos.every((todo, index) => {
    const nextTodo = right.todos[index]

    return (
      Boolean(nextTodo) &&
      todo.id === nextTodo.id &&
      todo.text === nextTodo.text &&
      todo.completed === nextTodo.completed
    )
  })
}
