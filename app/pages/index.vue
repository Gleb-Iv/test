<script setup lang="ts">
import type { Note } from '~/types/note'

useHead({
  title: 'Все заметки',
})

const notesStore = useNotesStore()
const noteToDelete = ref<Note | null>(null)

const notes = computed(() => notesStore.sortedNotes)

function openDeleteModal(note: Note) {
  noteToDelete.value = note
}

function closeDeleteModal() {
  noteToDelete.value = null
}

function confirmDelete() {
  if (noteToDelete.value) {
    notesStore.deleteNote(noteToDelete.value.id)
  }

  closeDeleteModal()
}
</script>

<template>
  <div class="page">
    <section class="page__header">
      <div>
        <h1 class="page__title">Список заметок</h1>
      </div>

      <div class="page__toolbar">
        <BaseButton
          to="/notes/new"
          size="lg"
          class="notes-index__create-button"
          aria-label="Создать заметку"
        >
          <template #icon>
            <IconPlus />
          </template>
          <span class="notes-index__create-label">Создать заметку</span>
        </BaseButton>
      </div>
    </section>

    <section v-if="notes.length" class="notes-index__list">
      <NoteCard v-for="note in notes" :key="note.id" :note="note" @delete="openDeleteModal" />
    </section>

    <section v-else class="surface empty-state">
      <h2>Список заметок еще не заполнен</h2>
      <p>Создайте первую заметку</p>
      <BaseButton to="/notes/new" size="lg">
        <template #icon>
          <IconPlus />
        </template>
        Создать первую заметку
      </BaseButton>
    </section>

    <BaseModal
      :open="Boolean(noteToDelete)"
      title="Удалить заметку?"
      :description="
        noteToDelete
          ? `Заметка «${noteToDelete.title}» будет удалена без возможности восстановления.`
          : ''
      "
      @update:open="(value) => !value && closeDeleteModal()"
    >
      <template #footer>
        <BaseButton type="button" variant="ghost" @click="closeDeleteModal">Оставить</BaseButton>
        <BaseButton type="button" variant="danger" @click="confirmDelete">Удалить</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped lang="scss">
.notes-index__list {
  display: grid;
  gap: 1rem;
}

@include tablet {
  .notes-index__create-button {
    width: 3.3rem;
    padding-inline: 0.95rem;
  }

  .notes-index__create-button :deep(.base-button__content) {
    display: none;
  }
}
</style>
