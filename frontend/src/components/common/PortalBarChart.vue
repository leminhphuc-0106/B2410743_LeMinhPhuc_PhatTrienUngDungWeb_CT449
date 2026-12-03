<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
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

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const maxValue = computed(() =>
  props.data.reduce((max, item) => Math.max(max, Number(item.value) || 0), 0)
);

const total = computed(() =>
  props.data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
);

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function barHeight(value) {
  if (!maxValue.value) return "2px";
  const ratio = (Number(value) || 0) / maxValue.value;
  return `${Math.max(ratio * 100, 2)}%`;
}

// Phan loai nhiet do muon sach de tach biet truc quan giua muc nhieu va it.
function heatLevel(value) {
  const ratio = maxValue.value ? (Number(value) || 0) / maxValue.value : 0;
  if (ratio >= 0.66) return "high";
  if (ratio >= 0.33) return "mid";
  return "low";
}
</script>

<template>
  <!-- Khoi bo cuc: .admin-chart--empty -->
  <div v-if="!data.length || total === 0" class="admin-chart--empty">
    <span><i class="bi bi-bar-chart"></i> {{ emptyText }}</span>
  </div>

  <!-- Khoi bo cuc: .admin-chart -->
  <div v-else class="admin-chart-wrap">
    <div class="admin-chart" role="img" aria-label="Biểu đồ cột">
      <!-- Khoi bo cuc: .admin-chart__col -->
      <div v-for="item in data" :key="item.label" class="admin-chart__col">
        <span
          class="admin-chart__value"
          :class="`admin-chart__value--${heatLevel(item.value)}`"
        >
          {{ item.value }}
        </span>
        <!-- Khoi bo cuc: .admin-chart__track -->
        <div class="admin-chart__track">
          <!-- Khoi bo cuc -->
          <div
            class="admin-chart__bar"
            :class="`admin-chart__bar--${heatLevel(item.value)}`"
            :style="{ height: barHeight(item.value) }"
            :title="`${item.label}: ${item.value} lượt mượn`"
          ></div>
        </div>
        <span class="admin-chart__label">{{ item.label }}</span>
      </div>
    </div>

    <!-- Chu giai thang nhiet muon sach -->
    <div class="admin-chart__legend">
      <span><i class="is-high"></i>Mượn nhiều</span>
      <span><i class="is-mid"></i>Trung bình</span>
      <span><i class="is-low"></i>Mượn ít</span>
    </div>
  </div>
</template>
