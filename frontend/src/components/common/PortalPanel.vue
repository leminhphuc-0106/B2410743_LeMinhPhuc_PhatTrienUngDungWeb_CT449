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
  <!-- Khoi noi dung chinh hoac nhom thong tin chuc nang cua trang. -->
  <section class="admin-panel">
    <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
    <header v-if="title || $slots.actions" class="admin-panel__head">
      <!-- Khoi bo cuc -->
      <div>
        <h2 v-if="title">{{ title }}</h2>
        <p v-if="description">{{ description }}</p>
      </div>
      <!-- Khoi bo cuc: .admin-panel__actions -->
      <div v-if="$slots.actions" class="admin-panel__actions">
        <slot name="actions" />
      </div>
    </header>

    <!-- Khoi bo cuc: .admin-panel__body -->
    <div class="admin-panel__body" :class="{ 'admin-panel__body--flush': flush }">
      <slot />
    </div>
  </section>
</template>