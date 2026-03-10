import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

import type { Note, NoteDraft, Todo } from '~/types/note'
import {
  areDraftsEqual,
  createEmptyNoteDraft,
  createEmptyTodo,
  createUniqueId,
  sanitizeNoteDraft,
} from '~/utils/notes'

const STORAGE_KEY = 'notes-flow:notes'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeStoredNotes(payload: unknown): Note[] {
  if (!Array.isArray(payload)) {
    return []
  }

  const seenIds = new Set<string>()

  return payload.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.title !== 'string' || !Array.isArray(entry.todos)) {
      return []
    }

    const nextNoteId =
      typeof entry.id === 'string' && entry.id.length > 0 && !seenIds.has(entry.id)
        ? entry.id
        : createUniqueId('note')

    seenIds.add(nextNoteId)

    const nextTodos: Todo[] = entry.todos.flatMap((todoEntry) => {
      if (!isRecord(todoEntry) || typeof todoEntry.text !== 'string') {
        return []
      }

      const rawTodoId = typeof todoEntry.id === 'string' ? todoEntry.id : ''
      const nextTodoId =
        rawTodoId.length > 0 && !seenIds.has(rawTodoId) ? rawTodoId : createUniqueId('todo')

      seenIds.add(nextTodoId)

      return [
        {
          id: nextTodoId,
          text: todoEntry.text,
          completed: Boolean(todoEntry.completed),
        },
      ]
    })

    const createdAt =
      typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString()
    const updatedAt = typeof entry.updatedAt === 'string' ? entry.updatedAt : createdAt

    return [
      {
        id: nextNoteId,
        title: entry.title,
        todos: nextTodos,
        createdAt,
        updatedAt,
      },
    ]
  })
}

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])

  const sortedNotes = computed(() =>
    [...notes.value].sort(
      (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
    ),
  )

  function loadNotes() {
    if (!import.meta.client) {
      return
    }

    try {
      const rawValue = localStorage.getItem(STORAGE_KEY)

      if (rawValue) {
        notes.value = normalizeStoredNotes(JSON.parse(rawValue))
      }
    } catch (error) {
      console.error('Failed to load notes from localStorage.', error)
    }
  }

  function persistNotes() {
    if (!import.meta.client) {
      return
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.value))
    } catch (error) {
      console.error('Failed to persist notes to localStorage.', error)
    }
  }

  function getNoteById(noteId: string): Note | null {
    return notes.value.find((note) => note.id === noteId) ?? null
  }

  function addNote(draft: NoteDraft): Note {
    const nextDraft = sanitizeNoteDraft(draft)
    const timestamp = new Date().toISOString()

    const note: Note = {
      id: createUniqueId('note'),
      title: nextDraft.title,
      todos: nextDraft.todos,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    notes.value = [note, ...notes.value]

    return note
  }

  function updateNote(noteId: string, draft: NoteDraft): Note | null {
    const noteIndex = notes.value.findIndex((note) => note.id === noteId)

    if (noteIndex === -1) {
      return null
    }

    const currentNote = notes.value[noteIndex]
    const nextDraft = sanitizeNoteDraft(draft)

    if (areDraftsEqual({ title: currentNote.title, todos: currentNote.todos }, nextDraft)) {
      return currentNote
    }

    const updatedNote: Note = {
      ...currentNote,
      title: nextDraft.title,
      todos: nextDraft.todos,
      updatedAt: new Date().toISOString(),
    }

    notes.value.splice(noteIndex, 1, updatedNote)

    return updatedNote
  }

  function deleteNote(noteId: string) {
    notes.value = notes.value.filter((note) => note.id !== noteId)
  }

  if (import.meta.client) {
    loadNotes()
    watch(notes, persistNotes, { deep: true })
  }

  return {
    notes,
    sortedNotes,
    getNoteById,
    addNote,
    updateNote,
    deleteNote,
    createEmptyNoteDraft,
    createEmptyTodo,
  }
})
