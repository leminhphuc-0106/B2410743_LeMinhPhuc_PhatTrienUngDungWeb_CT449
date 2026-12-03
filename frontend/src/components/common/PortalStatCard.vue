<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    default: "0",
  },
  note: {
    type: String,
    default: "",
  },
  noteIcon: {
    type: String,
    default: "",
  },
  icon: {
    type: String,
    default: "bi-graph-up",
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
  <article class="admin-stat">
    <!-- Khoi bo cuc: .admin-stat__top -->
    <div class="admin-stat__top">
      <!-- Khoi bo cuc -->
      <div>
        <span class="admin-stat__label">{{ label }}</span>
        <strong class="admin-stat__value">{{ loading ? "—" : value }}</strong>
      </div>
      <span class="admin-stat__icon">
        <i class="bi" :class="icon" aria-hidden="true"></i>
      </span>
    </div>

    <!-- Khoi bo cuc: .admin-stat__foot -->
    <div v-if="note" class="admin-stat__foot">
      <i v-if="noteIcon" class="bi" :class="noteIcon" aria-hidden="true"></i>
      <span>{{ note }}</span>
    </div>
  </article>
</template>