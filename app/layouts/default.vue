<template>
  <div class="app-shell">
    <main class="app-shell__main">
      <div class="container">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
.app-shell {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
}

.app-shell__main {
  position: relative;
  z-index: 1;
}

.app-shell__main {
  padding-bottom: 1rem;
}
</style>
