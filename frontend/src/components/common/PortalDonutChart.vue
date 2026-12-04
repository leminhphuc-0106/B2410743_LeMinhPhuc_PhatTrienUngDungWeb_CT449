<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
  },
});

const SIZE = 140;
const RADIUS = 54;
const STROKE = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const total = computed(() =>
  props.data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
);

const segments = computed(() => {
  if (!total.value) return [];

  let offset = 0;

  return props.data
    .filter((item) => Number(item.value) > 0)
    .map((item) => {
      const value = Number(item.value);
      const length = (value / total.value) * CIRCUMFERENCE;
      const segment = {
        ...item,
        length,
        offset,
      };
      offset += length;
      return segment;
    });
});
</script>

<template>
  <!-- Khoi bo cuc: .admin-donut -->
  <div class="admin-donut">
    <!-- Khoi bo cuc: .admin-donut__figure -->
    <div class="admin-donut__figure">
      <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" aria-hidden="true">
        <circle
          :cx="SIZE / 2"
          :cy="SIZE / 2"
          :r="RADIUS"
          fill="none"
          stroke="var(--paper-mute)"
          :stroke-width="STROKE"
        />
        <circle
          v-for="segment in segments"
          :key="segment.label"
          :cx="SIZE / 2"
          :cy="SIZE / 2"
          :r="RADIUS"
          fill="none"
          :stroke="segment.color"
          :stroke-width="STROKE"
          stroke-linecap="butt"
          :stroke-dasharray="`${segment.length} ${CIRCUMFERENCE}`"
          :stroke-dashoffset="-segment.offset"
        />
      </svg>

      <!-- Khoi bo cuc: .admin-donut__center -->
      <div class="admin-donut__center">
        <strong>{{ total }}</strong>
        <span>Phiếu mượn</span>
      </div>
    </div>

    <!-- Khoi bo cuc: .admin-legend -->
    <div class="admin-legend">
      <!-- Khoi bo cuc -->
      <div
        v-for="item in data"
        :key="item.label"
        class="admin-legend__item"
      >
        <span
          class="admin-legend__dot"
          :style="{ background: item.color }"
        ></span>
        {{ item.label }}
        <strong>{{ item.value }}</strong>
      </div>
    </div>
  </div>
</template>