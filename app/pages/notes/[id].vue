<script setup lang="ts">
import { areDraftsEqual, cloneNoteDraft } from '~/utils/notes'

const notesStore = useNotesStore()
const route = useRoute()

const noteId = computed(() => String(route.params.id ?? ''))
const note = computed(() => notesStore.getNoteById(noteId.value))
const { present, reset, undo, redo, canUndo, canRedo } = useNoteDraftHistory(
  notesStore.createEmptyNoteDraft(),
)
const originalDraft = ref<ReturnType<typeof cloneNoteDraft> | null>(null)
const isCancelModalOpen = ref(false)
const isDeleteModalOpen = ref(false)

useHead(() => ({
  title: note.value ? `Редактирование: ${note.value.title}` : 'Заметка не найдена',
}))

const isDirty = computed(() => {
  if (!originalDraft.value) {
    return false
  }

  return !areDraftsEqual(present.value, originalDraft.value)
})

watch(
  note,
  (currentNote) => {
    if (!currentNote) {
      originalDraft.value = null
      reset(notesStore.createEmptyNoteDraft())
      return
    }

    const nextDraft = cloneNoteDraft(currentNote)

    reset(nextDraft)
    originalDraft.value = cloneNoteDraft(currentNote)
  },
  { immediate: true },
)

function saveChanges() {
  if (!note.value) {
    return
  }

  notesStore.updateNote(noteId.value, present.value)
  navigateTo('/')
}

function confirmCancel() {
  isCancelModalOpen.value = false
  navigateTo('/')
}

function confirmDelete() {
  notesStore.deleteNote(noteId.value)
  isDeleteModalOpen.value = false
  navigateTo('/')
}
</script>

<template>
  <div class="page">
    <NoteForm
      v-if="note"
      v-model="present"
      heading="Редактирование заметки"
      submit-label="Сохранить изменения"
      :can-undo="canUndo"
      :can-redo="canRedo"
      show-delete
      @cancel="isCancelModalOpen = true"
      @undo="undo"
      @redo="redo"
      @request-delete="isDeleteModalOpen = true"
      @submit="saveChanges"
    />

    <section v-else class="surface fallback-card">
      <BaseChip>404</BaseChip>
      <h1>Заметка не найдена</h1>
      <p>
        Запись могла быть удалена или ссылка содержит неверный идентификатор. Вернитесь к списку и
        выберите существующую заметку.
      </p>
      <BaseButton to="/">Вернуться к списку</BaseButton>
    </section>

    <BaseModal
      :open="isCancelModalOpen"
      title="Отменить изменения?"
      :description="
        isDirty
          ? 'Несохраненные изменения будут потеряны. Вернуться к списку заметок?'
          : 'Вернуться к списку заметок без дополнительных действий?'
      "
      @update:open="isCancelModalOpen = $event"
    >
      <template #footer>
        <BaseButton type="button" variant="ghost" @click="isCancelModalOpen = false">
          Продолжить редактирование
        </BaseButton>
        <BaseButton type="button" variant="danger" @click="confirmCancel">
          Отменить изменения
        </BaseButton>
      </template>
    </BaseModal>

    <BaseModal
      :open="isDeleteModalOpen"
      title="Удалить заметку?"
      :description="
        note ? `Заметка «${note.title}» и все ее задачи будут удалены.` : 'Удалить текущую заметку?'
      "
      @update:open="isDeleteModalOpen = $event"
    >
      <template #footer>
        <BaseButton type="button" variant="ghost" @click="isDeleteModalOpen = false">
          Оставить заметку
        </BaseButton>
        <BaseButton type="button" variant="danger" @click="confirmDelete">
          Удалить заметку
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
