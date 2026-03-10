<template>
  <span class="base-chip">
    <slot />
  </span>
</template>

<style scoped lang="scss">
.base-chip {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 0.45rem 0.8rem;
  border-radius: 999px;
  color: var(--color-muted);
  background: rgba(57, 45, 32, 0.05);
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
