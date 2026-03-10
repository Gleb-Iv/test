<script setup lang="ts">
import type { NoteDraft } from '~/types/note'

const props = withDefaults(
  defineProps<{
    heading: string
    submitLabel: string
    modelValue: NoteDraft
    showDelete?: boolean
    deleteLabel?: string
  }>(),
  {
    showDelete: false,
    deleteLabel: 'Удалить заметку',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: NoteDraft]
  submit: []
  cancel: []
  requestDelete: []
}>()

const canSubmit = computed(() => props.modelValue.title.trim().length > 0)
const totalTodos = computed(() => props.modelValue.todos.length)
const completedTodos = computed(
  () => props.modelValue.todos.filter((todo) => todo.completed).length,
)

function handleTitleChange(value: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    title: value,
  })
}

function handleTodosChange(todos: NoteDraft['todos']) {
  emit('update:modelValue', {
    ...props.modelValue,
    todos,
  })
}
</script>

<template>
  <form class="note-form" @submit.prevent="emit('submit')">
    <header class="note-form__headline">
      <h1 class="page__title">{{ heading }}</h1>
    </header>

    <section class="surface note-form__meta">
      <BaseButton type="button" variant="ghost" class="note-form__back" @click="emit('cancel')">
        <template #icon>
          <IconArrowLeft />
        </template>
        На главную
      </BaseButton>

      <div class="note-form__summary">
        <span>Задач: {{ totalTodos }}</span>
        <span>Выполнено: {{ completedTodos }}</span>
      </div>
    </section>

    <section class="surface note-form__section">
      <BaseInput
        :model-value="modelValue.title"
        label="Название заметки"
        maxlength="120"
        placeholder="Например, Подготовить демо для команды"
        hint="Название обязательно для сохранения заметки."
        @update:model-value="handleTitleChange"
      />
    </section>

    <TodoListEditor :todos="modelValue.todos" @update:todos="handleTodosChange" />

    <footer class="note-form__footer">
      <p v-if="!canSubmit" class="note-form__hint">Добавьте название, чтобы сохранить заметку.</p>

      <div class="note-form__actions">
        <BaseButton v-if="showDelete" type="button" variant="danger" @click="emit('requestDelete')">
          {{ deleteLabel }}
        </BaseButton>
        <BaseButton type="submit" :disabled="!canSubmit">
          {{ submitLabel }}
        </BaseButton>
      </div>
    </footer>
  </form>
</template>

<style scoped lang="scss">
.note-form {
  display: grid;
  gap: 1rem;
}

.note-form__headline {
  display: block;
}

.note-form__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.1rem;
}

.note-form__back {
  flex-shrink: 0;
}

.note-form__summary {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 1rem;
  flex-wrap: wrap;
  font-weight: 700;
}

.note-form__summary span {
  white-space: nowrap;
}

.note-form__section {
  padding: 1.35rem;
}

.note-form__footer {
  display: grid;
  gap: 0.85rem;
}

.note-form__hint {
  color: var(--color-muted);
}

.note-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
}

@include tablet {
  .note-form__actions {
    display: grid;
    grid-template-columns: 1fr;
  }

  .note-form__actions :deep(.base-button) {
    width: 100%;
  }

  .note-form__back :deep(.base-button__content) {
    display: none;
  }
}

</style>
