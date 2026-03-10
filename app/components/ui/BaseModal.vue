<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    description?: string
    closeOnOverlay?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    title: '',
    description: '',
    closeOnOverlay: true,
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  close: []
}>()

const titleId = useId()

function closeModal() {
  emit('update:open', false)
  emit('close')
}

function handleOverlayClick(event: MouseEvent) {
  if (!props.closeOnOverlay) {
    return
  }

  if (event.target === event.currentTarget) {
    closeModal()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    closeModal()
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (!import.meta.client) {
      return
    }

    document.body.classList.toggle('is-modal-open', isOpen)
  },
  { immediate: true },
)

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.body.classList.remove('is-modal-open')
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="open" class="base-modal" @click="handleOverlayClick">
        <div
          class="base-modal__dialog surface"
          :class="`base-modal__dialog--${size}`"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title ? titleId : undefined"
        >
          <button class="base-modal__close" type="button" aria-label="Закрыть" @click="closeModal">
            ×
          </button>

          <div class="base-modal__body">
            <header v-if="title || description" class="base-modal__header">
              <h2 v-if="title" :id="titleId" class="base-modal__title">
                {{ title }}
              </h2>
              <p v-if="description" class="base-modal__description">
                {{ description }}
              </p>
            </header>

            <div class="base-modal__content">
              <slot />
            </div>

            <footer v-if="$slots.footer" class="base-modal__footer">
              <slot name="footer" />
            </footer>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.base-modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(22, 18, 14, 0.38);
  backdrop-filter: blur(8px);
}

.base-modal__dialog {
  position: relative;
  width: min(100%, 32rem);
  padding: 1.4rem;
}

.base-modal__dialog--sm {
  width: min(100%, 28rem);
}

.base-modal__header,
.base-modal__body {
  display: grid;
  gap: 0.75rem;
}

.base-modal__title {
  font-size: 1.45rem;
  letter-spacing: -0.04em;
}

.base-modal__description {
  color: var(--color-muted);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.base-modal__content {
  margin-top: 0.25rem;
}

.base-modal__footer {
  margin-top: 1.3rem;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
}

@include tablet {
  .base-modal__footer {
    flex-direction: column;
  }

  .base-modal__footer :deep(.base-button) {
    width: 100%;
  }
}

.base-modal__close {
  position: absolute;
  top: 0.85rem;
  right: 0.85rem;
  width: 2.2rem;
  height: 2.2rem;
  border: 0;
  border-radius: 999px;
  color: var(--color-muted);
  background: rgba(57, 45, 32, 0.06);
  font-size: 1.3rem;
  line-height: 1;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .base-modal__dialog,
.modal-fade-leave-active .base-modal__dialog {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .base-modal__dialog,
.modal-fade-leave-to .base-modal__dialog {
  transform: translateY(10px) scale(0.98);
  opacity: 0;
}
</style>
