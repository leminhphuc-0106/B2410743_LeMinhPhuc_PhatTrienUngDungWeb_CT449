<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import { reviewApi } from "../../services/api.service.js";
import { formatDate, initials, readerName } from "../../utils/format";

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const columns = [
  { key: "reviewer", label: "Độc giả" },
  { key: "book", label: "Sách" },
  { key: "stars", label: "Số sao", align: "right", width: "100px" },
  { key: "content", label: "Nhận xét" },
  { key: "date", label: "Ngày", align: "right", width: "120px" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [readerName(row), row.TenSach, row.NhanXet]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await reviewApi.findAll();
    rows.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="Quản lý đánh giá"
      title="Đánh giá sách"
      description="Tổng hợp nhận xét và số sao của độc giả dành cho các đầu sách."
    >
      <template #actions>
        <button
          class="btn btn--ghost"
          type="button"
          :disabled="loading"
          @click="loadData"
        >
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Làm mới
        </button>
      </template>
    </AdminPageHeader>

    <div v-if="error" class="admin-alert" role="alert">
      <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
      <span>{{ error }}</span>
    </div>

    <div class="admin-toolbar">
      <label class="admin-search">
        <i class="bi bi-search" aria-hidden="true"></i>
        <input
          v-model="query"
          type="search"
          placeholder="Tìm theo độc giả, sách, nhận xét…"
          aria-label="Tìm đánh giá"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} đánh giá
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="columns"
        :rows="filtered"
        row-key="MaDanhGia"
        :loading="loading"
        empty-text="Chưa có đánh giá nào."
      >
        <template #cell-reviewer="{ row }">
          <div class="admin-person">
            <span class="admin-avatar admin-avatar--soft">
              {{ initials(readerName(row)) }}
            </span>
            <div class="admin-person__text">
              <strong>{{ readerName(row) }}</strong>
              <span>{{ row.Email || "—" }}</span>
            </div>
          </div>
        </template>

        <template #cell-book="{ row }">
          <span class="admin-cell-strong">{{ row.TenSach || "—" }}</span>
        </template>

        <template #cell-stars="{ row }">
          <span class="admin-rating">
            <i class="bi bi-star-fill" aria-hidden="true"></i>
            {{ row.SoSao ?? 0 }}
          </span>
        </template>

        <template #cell-content="{ row }">
          <span class="admin-cell-muted">{{ row.NhanXet || "Không có nhận xét" }}</span>
        </template>

        <template #cell-date="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayDanhGia) }}</span>
        </template>
      </AdminTable>
    </AdminPanel>
  </div>
</template>
