<script setup lang="ts">
useHead({
  title: 'Новая заметка',
})

const notesStore = useNotesStore()
const draft = ref(notesStore.createEmptyNoteDraft())
const isCancelModalOpen = ref(false)

function createNote() {
  notesStore.addNote(draft.value)
  navigateTo('/')
}

function confirmCancel() {
  isCancelModalOpen.value = false
  navigateTo('/')
}
</script>

<template>
  <div class="page">
    <NoteForm
      v-model="draft"
      heading="Создание новой заметки"
      submit-label="Создать заметку"
      @cancel="isCancelModalOpen = true"
      @submit="createNote"
    />

    <BaseModal
      :open="isCancelModalOpen"
      title="Отменить создание?"
      description="Несохраненный черновик будет потерян. Вернуться к списку заметок?"
      @update:open="isCancelModalOpen = $event"
    >
      <template #footer>
        <BaseButton type="button" variant="ghost" @click="isCancelModalOpen = false">
          Продолжить редактирование
        </BaseButton>
        <BaseButton type="button" variant="danger" @click="confirmCancel">
          Выйти без сохранения
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
