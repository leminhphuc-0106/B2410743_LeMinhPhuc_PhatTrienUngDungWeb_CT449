<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import { borrowApi } from "../../services/api.service.js";
import {
  borrowStatus,
  formatDate,
  initials,
  readerName,
} from "../../utils/format";

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const columns = [
  { key: "code", label: "Phiếu", width: "90px" },
  { key: "reader", label: "Độc giả" },
  { key: "book", label: "Sách" },
  { key: "borrowed", label: "Ngày mượn", width: "120px" },
  { key: "returned", label: "Ngày trả", width: "120px" },
  { key: "status", label: "Trạng thái", align: "right", width: "130px" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [
      String(row.MaTheoDoi),
      readerName(row),
      row.TenSach,
      row.Email,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

const statusTone = {
  ok: "admin-tag--ok",
  warn: "admin-tag--warn",
  danger: "admin-tag--danger",
};

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await borrowApi.findAll();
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
      eyebrow="Quản lý mượn trả"
      title="Theo dõi mượn sách"
      description="Toàn bộ phiếu mượn của độc giả cùng trạng thái trả sách thực tế."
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
          placeholder="Tìm theo mã phiếu, độc giả, sách…"
          aria-label="Tìm phiếu mượn"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} phiếu
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="columns"
        :rows="filtered"
        row-key="MaTheoDoi"
        :loading="loading"
        empty-text="Chưa có phiếu mượn nào."
      >
        <template #cell-code="{ row }">
          <span class="admin-cell-strong">#{{ row.MaTheoDoi }}</span>
        </template>

        <template #cell-reader="{ row }">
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

        <template #cell-borrowed="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayMuon) }}</span>
        </template>

        <template #cell-returned="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayTra) }}</span>
        </template>

        <template #cell-status="{ row }">
          <span class="admin-tag" :class="statusTone[borrowStatus(row).tone]">
            {{ borrowStatus(row).label }}
          </span>
        </template>
      </AdminTable>
    </AdminPanel>
  </div>
</template>
