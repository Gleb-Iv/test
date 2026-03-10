<script setup lang="ts">
import type { Todo } from '~/types/note'
import { createEmptyTodo } from '~/utils/notes'

const props = defineProps<{
  todos: Todo[]
}>()

const emit = defineEmits<{
  'update:todos': [todos: Todo[]]
}>()

function updateTodo(nextTodo: Todo) {
  emit(
    'update:todos',
    props.todos.map((todo) => (todo.id === nextTodo.id ? nextTodo : todo)),
  )
}

function removeTodo(todoId: string) {
  emit(
    'update:todos',
    props.todos.filter((todo) => todo.id !== todoId),
  )
}

function addTodo() {
  emit('update:todos', [...props.todos, createEmptyTodo()])
}
</script>

<template>
  <section class="todo-list surface">
    <div class="todo-list__header">
      <div>
        <h2 class="todo-list__title">Список задач</h2>
      </div>

      <BaseButton
        type="button"
        variant="secondary"
        size="sm"
        class="todo-list__add-button"
        aria-label="Добавить задачу"
        @click="addTodo"
      >
        <template #icon>
          <IconPlus />
        </template>
        <span class="todo-list__add-label">Добавить задачу</span>
      </BaseButton>
    </div>

    <div v-if="todos.length" class="todo-list__items">
      <TodoItemEditor
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        @remove="removeTodo"
        @update="updateTodo"
      />
    </div>

    <div v-else class="todo-list__empty">
      Пока пусто
    </div>
  </section>
</template>

<style scoped lang="scss">
.todo-list {
  display: grid;
  gap: 1.25rem;
  padding: 1.35rem;
}

.todo-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.todo-list__title {
  font-size: 1.2rem;
  letter-spacing: -0.03em;
}

.todo-list__items {
  display: grid;
  gap: 0.9rem;
}

.todo-list__empty {
  display: flex;
  justify-content: center;
  padding: 1rem;
  border-radius: 1rem;
  color: var(--color-muted);
  margin-bottom: -1px;
}

@include tablet {
  .todo-list__add-button {
    width: 2.7rem;
    padding-inline: 0.7rem;
  }

  .todo-list__add-button :deep(.base-button__content) {
    display: none;
  }
}
</style>
