<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    to?: string
    href?: string
    type?: 'button' | 'submit' | 'reset'
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    block?: boolean
    loading?: boolean
  }>(),
  {
    to: undefined,
    href: undefined,
    type: 'button',
    variant: 'primary',
    size: 'md',
    disabled: false,
    block: false,
    loading: false,
  },
)

const slots = useSlots()
const hasDefaultSlot = computed(() => Boolean(slots.default))
const hasLeftIcon = computed(() => Boolean(slots.icon))
const hasRightIcon = computed(() => Boolean(slots.iconRight))

const buttonClasses = computed(() => [
  'base-button',
  `base-button--${props.variant}`,
  `base-button--${props.size}`,
  {
    'base-button--block': props.block,
    'base-button--disabled': props.disabled || props.loading,
    'base-button--icon-only':
      !hasDefaultSlot.value && (hasLeftIcon.value || hasRightIcon.value),
  },
])

function handleLinkClick(event: MouseEvent) {
  if (props.disabled || props.loading) {
    event.preventDefault()
  }
}
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="buttonClasses"
    :aria-disabled="disabled || loading"
    :tabindex="disabled || loading ? -1 : undefined"
    v-bind="$attrs"
    @click="handleLinkClick"
  >
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <span v-if="$slots.icon" class="base-button__icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <span v-if="hasDefaultSlot" class="base-button__content">
      <slot />
    </span>
    <span v-if="$slots.iconRight" class="base-button__icon" aria-hidden="true">
      <slot name="iconRight" />
    </span>
  </NuxtLink>

  <a
    v-else-if="href"
    :href="href"
    :class="buttonClasses"
    :aria-disabled="disabled || loading"
    :tabindex="disabled || loading ? -1 : undefined"
    v-bind="$attrs"
    @click="handleLinkClick"
  >
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <span v-if="$slots.icon" class="base-button__icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <span v-if="hasDefaultSlot" class="base-button__content">
      <slot />
    </span>
    <span v-if="$slots.iconRight" class="base-button__icon" aria-hidden="true">
      <slot name="iconRight" />
    </span>
  </a>

  <button
    v-else
    :type="type"
    :disabled="disabled || loading"
    :class="buttonClasses"
    v-bind="$attrs"
  >
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <span v-if="$slots.icon" class="base-button__icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <span v-if="hasDefaultSlot" class="base-button__content">
      <slot />
    </span>
    <span v-if="$slots.iconRight" class="base-button__icon" aria-hidden="true">
      <slot name="iconRight" />
    </span>
  </button>
</template>

<style scoped lang="scss">
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  width: fit-content;
  border: 0;
  border-radius: 1rem;
  padding: 0.85rem 1.2rem;
  font-weight: 700;
  line-height: 1;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;
}

.base-button:hover {
  transform: translateY(-1px);
}

.base-button--block {
  width: 100%;
}

.base-button--sm {
  padding: 0.7rem 1rem;
  border-radius: 0.9rem;
  font-size: 0.92rem;
}

.base-button--lg {
  padding: 1rem 1.35rem;
}

.base-button--primary {
  color: #fffaf5;
  background: linear-gradient(135deg, var(--color-primary) 0%, #189a75 100%);
  box-shadow: 0 1rem 1.8rem rgba(154, 70, 24, 0.18);
}

.base-button--primary:hover {
  box-shadow: 0 1.15rem 2rem rgba(154, 70, 24, 0.24);
}

.base-button--secondary {
  color: var(--color-text);
  background: rgba(57, 45, 32, 0.07);
}

.base-button--ghost {
  color: var(--color-muted);
  background: transparent;
  border: 1px solid var(--color-border);
}

.base-button--danger {
  color: var(--color-danger);
  background: var(--color-danger-soft);
}

.base-button--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.base-button--icon-only {
  gap: 0;
  aspect-ratio: 1;
  padding-inline: 0.8rem;
}

.base-button--sm.base-button--icon-only {
  padding: 0.7rem;
}

.base-button--lg.base-button--icon-only {
  padding: 0.95rem;
}

.base-button__spinner {
  width: 0.95rem;
  height: 0.95rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: button-spin 0.7s linear infinite;
}

.base-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.base-button__icon :deep(svg) {
  width: 100%;
  height: 100%;
  stroke: currentColor;
}

.base-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@keyframes button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
