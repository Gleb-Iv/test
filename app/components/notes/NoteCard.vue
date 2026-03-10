<script setup lang="ts">
import type { Note } from '~/types/note'

const props = defineProps<{
  note: Note
}>()

const emit = defineEmits<{
  delete: [note: Note]
}>()

const previewTodos = computed(() => props.note.todos.slice(0, 3))
const hiddenTodosCount = computed(() =>
  Math.max(props.note.todos.length - previewTodos.value.length, 0),
)
const completedTodos = computed(() => props.note.todos.filter((todo) => todo.completed).length)
const updatedAtLabel = computed(() =>
  new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(props.note.updatedAt)),
)
</script>

<template>
  <article class="note-card surface">
    <header class="note-card__header">
      <div class="note-card__meta">
        <div class="note-card__meta-left">
          <BaseChip>Обновлено {{ updatedAtLabel }}</BaseChip>
        </div>
        <div class="note-card__actions">
          <BaseButton
            :to="`/notes/${note.id}`"
            aria-label="Редактировать заметку"
            variant="ghost"
            size="sm"
          >
            <template #icon>
              <IconEdit />
            </template>
          </BaseButton>
          <BaseButton
            aria-label="Удалить заметку"
            type="button"
            variant="danger"
            size="sm"
            @click="emit('delete', note)"
          >
            <template #icon>
              <IconTrash />
            </template>
          </BaseButton>
        </div>
      </div>

      <div class="note-card__title-block">
        <h2 class="note-card__title">{{ note.title }}</h2>
        <div v-if="note.todos.length" class="note-card__count">
          {{ completedTodos }}/{{ note.todos.length }} выполнено
        </div>
      </div>
    </header>

    <div class="note-card__body">
      <ul v-if="previewTodos.length" class="note-card__list">
        <li
          v-for="todo in previewTodos"
          :key="todo.id"
          class="note-card__item"
          :class="{ 'note-card__item--completed': todo.completed }"
        >
          <BaseCheckbox :model-value="todo.completed" :disabled="true" />
          <span class="note-card__item-text">{{ todo.text }}</span>
        </li>
      </ul>

      <p v-else class="note-card__placeholder">В заметке пока нет задач.</p>

      <p v-if="hiddenTodosCount > 0" class="note-card__more">
        + ещё {{ hiddenTodosCount }}
      </p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.note-card {
  display: grid;
  gap: 1.25rem;
  padding: 1.4rem;
  display: grid;
  gap: 1rem;
}

.note-card__header {
  display: grid;
  gap: 0.9rem;
}

.note-card__meta {
  display: flex;
  justify-content: space-between;
  align-items: start;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.note-card__meta-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  flex-wrap: wrap;
}

.note-card__title {
  font-size: 1.45rem;
  line-height: 1.15;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}

.note-card__title-block {
  display: grid;
  gap: 0.45rem;
}

.note-card__count {
  color: var(--color-success);
  font-size: 0.92rem;
  font-weight: 700;
}

.note-card__actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.55rem;
}

.note-card__body {
  display: grid;
  gap: 0.8rem;
}

.note-card__list {
  display: grid;
  gap: 0.7rem;
}

.note-card__item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
  min-width: 0;
  color: var(--color-text);
}

.note-card__item-text {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.note-card__item--completed span {
  color: var(--color-muted);
  text-decoration: line-through;
}

.note-card__placeholder,
.note-card__more {
  color: var(--color-muted);
  line-height: 1.55;
}

@include mobile {
  .note-card__meta {
    grid-template-columns: 1fr auto;
  }
}
</style>
