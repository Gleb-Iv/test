<script setup lang="ts">
import type { Todo } from '~/types/note'

const props = defineProps<{
  todo: Todo
}>()

const emit = defineEmits<{
  update: [todo: Todo]
  remove: [todoId: string]
}>()

function handleCompletedChange(value: boolean) {
  emit('update', { ...props.todo, completed: value })
}

function handleTextChange(value: string) {
  emit('update', { ...props.todo, text: value })
}
</script>

<template>
  <div class="todo-item" :class="{ 'todo-item--completed': todo.completed }">
    <BaseCheckbox
      :model-value="todo.completed"
      aria-label="Переключить выполнение задачи"
      @update:model-value="handleCompletedChange"
    />

    <BaseInput
      :model-value="todo.text"
      placeholder="Что нужно сделать?"
      class="todo-item__input"
      @update:model-value="handleTextChange"
    />

    <BaseButton
      aria-label="Удалить задачу"
      type="button"
      variant="danger"
      size="sm"
      @click="emit('remove', todo.id)"
    >
      <template #icon>
        <IconTrash />
      </template>
    </BaseButton>
  </div>
</template>

<style scoped lang="scss">
.todo-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.75rem;
  align-items: center;
}

.todo-item--completed :deep(.base-input__control) {
  color: var(--color-muted);
  text-decoration: line-through;
  background: rgba(67, 130, 102, 0.05);
}
</style>
