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
  <header class="page-header">
    <!-- Khoi bo cuc -->
    <div>
      <h1>{{ title }}</h1>
    </div>
    <!-- Khoi bo cuc: .page-header__actions -->
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>