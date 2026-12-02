<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  flush: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <section class="admin-panel">
    <header v-if="title || $slots.actions" class="admin-panel__head">
      <div>
        <h2 v-if="title">{{ title }}</h2>
        <p v-if="description">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="admin-panel__actions">
        <slot name="actions" />
      </div>
    </header>

    <div class="admin-panel__body" :class="{ 'admin-panel__body--flush': flush }">
      <slot />
    </div>
  </section>
</template>
