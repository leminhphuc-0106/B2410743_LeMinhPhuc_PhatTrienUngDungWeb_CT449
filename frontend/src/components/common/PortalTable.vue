<script setup>
defineProps({
  columns: {
    type: Array,
    required: true,
  },
  rows: {
    type: Array,
    default: () => [],
  },
  rowKey: {
    type: String,
    default: "id",
  },
  loading: {
    type: Boolean,
    default: false,
  },
  loadingRows: {
    type: Number,
    default: 4,
  },
  emptyText: {
    type: String,
    default: "Chưa có dữ liệu.",
  },
});

</script>

<template>
  <!-- Khoi bo cuc: .admin-table-wrap -->
  <div class="admin-table-wrap">
    <!-- Bang trinh bay du lieu theo hang va cot. -->
    <table class="admin-table">
      <!-- Dau bang -->
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            :class="{ 'is-right': column.align === 'right' }"
            :style="column.width ? { width: column.width } : null"
          >
            {{ column.label }}
          </th>
        </tr>
      </thead>

      <!-- Noi dung bang -->
      <tbody>
        <template v-if="loading">
          <tr v-for="n in loadingRows" :key="`skeleton-${n}`">
            <td v-for="column in columns" :key="column.key">
              <span class="admin-skeleton" :class="{ 'admin-skeleton--short': column.key !== columns[0].key }"></span>
            </td>
          </tr>
        </template>

        <template v-else-if="rows.length">
          <tr
            v-for="(row, index) in rows"
            :key="row[rowKey] ?? index"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              :class="{ 'is-right': column.align === 'right' }"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
              >
                {{ row[column.key] ?? "—" }}
              </slot>
            </td>
          </tr>
        </template>

        <tr v-else>
          <td :colspan="columns.length">
            <!-- Khoi bo cuc: .admin-empty -->
            <div class="admin-empty">
              <i class="bi bi-inbox" aria-hidden="true"></i>
              <strong>{{ emptyText }}</strong>
              <span>Dữ liệu sẽ xuất hiện khi hệ thống có bản ghi.</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>