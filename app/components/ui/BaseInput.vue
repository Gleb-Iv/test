<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<{
    id?: string
    modelValue: string
    label?: string
    placeholder?: string
    type?: string
    as?: 'input' | 'textarea'
    rows?: number
    disabled?: boolean
    hint?: string
  }>(),
  {
    id: undefined,
    label: '',
    placeholder: '',
    type: 'text',
    as: 'input',
    rows: 4,
    disabled: false,
    hint: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const bufferedValue = ref(props.modelValue)
const lastCommittedValue = ref(props.modelValue)
const generatedId = useId()
const inputId = computed(() => props.id ?? generatedId)

watch(
  () => props.modelValue,
  (value) => {
    bufferedValue.value = value
    lastCommittedValue.value = value
  },
)

function getEventValue(event: Event) {
  return (event.target as HTMLInputElement | HTMLTextAreaElement).value
}

function handleInput(event: Event) {
  bufferedValue.value = getEventValue(event)
}

function commitBufferedValue() {
  if (
    bufferedValue.value === props.modelValue ||
    bufferedValue.value === lastCommittedValue.value
  ) {
    return
  }

  lastCommittedValue.value = bufferedValue.value
  emit('update:modelValue', bufferedValue.value)
}
</script>

<template>
  <label class="base-input">
    <span v-if="label" class="base-input__label">{{ label }}</span>

    <textarea
      v-if="as === 'textarea'"
      :id="inputId"
      :rows="rows"
      :value="bufferedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      class="base-input__control base-input__control--textarea"
      v-bind="$attrs"
      @blur="commitBufferedValue"
      @change="commitBufferedValue"
      @input="handleInput"
    />

    <input
      v-else
      :id="inputId"
      :type="type"
      :value="bufferedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      class="base-input__control"
      v-bind="$attrs"
      @blur="commitBufferedValue"
      @change="commitBufferedValue"
      @input="handleInput"
    />

    <span v-if="hint" class="base-input__hint">{{ hint }}</span>
  </label>
</template>

<style scoped lang="scss">
.base-input {
  display: grid;
  gap: 0.55rem;
}

.base-input__label {
  color: var(--color-text);
  font-size: 0.96rem;
  font-weight: 700;
}

.base-input__control {
  width: 100%;
  padding: 0.95rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  color: var(--color-text);
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

.base-input__control::placeholder {
  color: rgba(111, 101, 93, 0.72);
}

.base-input__control:focus {
  border-color: rgba(203, 109, 46, 0.45);
  box-shadow: 0 0 0 4px rgba(203, 109, 46, 0.12);
  outline: none;
}

.base-input__control:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.base-input__control--textarea {
  min-height: 7rem;
  resize: vertical;
}

.base-input__hint {
  color: var(--color-muted);
  font-size: 0.88rem;
}
</style>
