<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
  emptyText: {
    type: String,
    default: "Chưa có dữ liệu thống kê.",
  },
});

const maxValue = computed(() =>
  props.data.reduce((max, item) => Math.max(max, Number(item.value) || 0), 0)
);

const total = computed(() =>
  props.data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
);

function barHeight(value) {
  if (!maxValue.value) return "2px";
  const ratio = (Number(value) || 0) / maxValue.value;
  return `${Math.max(ratio * 100, 2)}%`;
}
</script>

<template>
  <div v-if="!data.length || total === 0" class="admin-chart--empty">
    <span><i class="bi bi-bar-chart"></i> {{ emptyText }}</span>
  </div>

  <div v-else class="admin-chart" role="img" aria-label="Biểu đồ cột">
    <div v-for="item in data" :key="item.label" class="admin-chart__col">
      <span class="admin-chart__value">{{ item.value }}</span>
      <div class="admin-chart__track">
        <div
          class="admin-chart__bar"
          :style="{ height: barHeight(item.value) }"
          :title="`${item.label}: ${item.value}`"
        ></div>
      </div>
      <span class="admin-chart__label">{{ item.label }}</span>
    </div>
  </div>
</template>
