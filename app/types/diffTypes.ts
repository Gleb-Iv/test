import type { NoteDraft, Todo } from "./note"

export type DiffMode = 'undo' | 'redo'

export type DraftDiff =
  | {
      type: 'setTitle'
      before: string
      after: string
    }
  | {
      type: 'setTodoText'
      todoId: string
      before: string
      after: string
    }
  | {
      type: 'toggleTodo'
      todoId: string
      before: boolean
      after: boolean
    }
  | {
      type: 'addTodo'
      todo: Todo
      index: number
    }
  | {
      type: 'removeTodo'
      todo: Todo
      index: number
    }
  | {
      type: 'replaceDraft'
      before: NoteDraft
      after: NoteDraft
    }