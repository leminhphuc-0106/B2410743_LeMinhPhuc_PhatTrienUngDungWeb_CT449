<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import { readerApi } from "../../services/api.service.js";
import { formatDate, initials, readerName } from "../../utils/format";

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const columns = [
  { key: "reader", label: "Độc giả" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Điện thoại" },
  { key: "gender", label: "Giới tính", width: "110px" },
  { key: "address", label: "Địa chỉ" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [readerName(row), row.Email, row.DienThoai, row.DiaChi]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await readerApi.findAll();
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
      eyebrow="Quản lý người dùng"
      title="Độc giả"
      description="Danh sách tài khoản độc giả đang được lưu trên hệ thống thư viện."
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
          placeholder="Tìm theo tên, email, điện thoại…"
          aria-label="Tìm độc giả"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} độc giả
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="columns"
        :rows="filtered"
        row-key="MaDocGia"
        :loading="loading"
        empty-text="Chưa có độc giả nào."
      >
        <template #cell-reader="{ row }">
          <div class="admin-person">
            <span class="admin-avatar">{{ initials(readerName(row)) }}</span>
            <div class="admin-person__text">
              <strong>{{ readerName(row) }}</strong>
              <span>Sinh ngày {{ formatDate(row.NgaySinh) }}</span>
            </div>
          </div>
        </template>

        <template #cell-email="{ row }">
          <span class="admin-cell-strong">{{ row.Email || "—" }}</span>
        </template>

        <template #cell-phone="{ row }">
          <span class="admin-cell-muted">{{ row.DienThoai || "—" }}</span>
        </template>

        <template #cell-gender="{ row }">
          <span class="admin-tag">{{ row.Phai || "—" }}</span>
        </template>

        <template #cell-address="{ row }">
          <span class="admin-cell-muted">{{ row.DiaChi || "—" }}</span>
        </template>
      </AdminTable>
    </AdminPanel>
  </div>
</template>
