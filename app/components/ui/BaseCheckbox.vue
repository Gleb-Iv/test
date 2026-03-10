<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    id?: string
    modelValue: boolean
    label?: string
    disabled?: boolean
  }>(),
  {
    id: undefined,
    label: '',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const generatedId = useId()
const inputId = computed(() => props.id ?? generatedId)

function handleChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <label class="base-checkbox" :class="{ 'base-checkbox--disabled': disabled }">
    <input
      :id="inputId"
      :checked="modelValue"
      :disabled="disabled"
      class="base-checkbox__input"
      type="checkbox"
      v-bind="$attrs"
      @change="handleChange"
    />

    <span class="base-checkbox__box" aria-hidden="true">
      <span class="base-checkbox__mark" />
    </span>

    <span v-if="label" class="base-checkbox__label">{{ label }}</span>
  </label>
</template>

<style scoped lang="scss">
.base-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  cursor: pointer;
}

.base-checkbox--disabled {
  cursor: default;
}

.base-checkbox__input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.base-checkbox__box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.2rem;
  flex-shrink: 0;
  border: 1px solid rgba(57, 45, 32, 0.2);
  border-radius: 0.4rem;
  background: rgba(255, 255, 255, 0.82);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.base-checkbox__mark {
  width: 0.55rem;
  height: 0.3rem;
  border-bottom: 2px solid transparent;
  border-left: 2px solid transparent;
  transform: rotate(-45deg) translateY(-1px);
}

.base-checkbox__input:checked + .base-checkbox__box {
  border-color: transparent;
  background: linear-gradient(135deg, var(--color-success) 0%, #2f5d48 100%);
}

.base-checkbox__input:checked + .base-checkbox__box .base-checkbox__mark {
  border-color: #fffaf5;
}

.base-checkbox__input:focus-visible + .base-checkbox__box {
  box-shadow: 0 0 0 4px rgba(67, 130, 102, 0.14);
}

.base-checkbox__label {
  color: var(--color-text);
  line-height: 1.4;
}

.base-checkbox--disabled .base-checkbox__box,
.base-checkbox__input:disabled + .base-checkbox__box {
  opacity: 0.85;
}
</style>
