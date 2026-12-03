<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: "",
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
  <header class="admin-page-head">
    <!-- Khoi bo cuc: .admin-page-head__text -->
    <div class="admin-page-head__text">
      <span v-if="eyebrow" class="kicker">{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
    </div>
    <!-- Khoi bo cuc: .admin-page-head__actions -->
    <div v-if="$slots.actions" class="admin-page-head__actions">
      <slot name="actions" />
    </div>
  </header>
</template>