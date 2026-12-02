<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import { staffApi } from "../../services/api.service.js";
import { initials } from "../../utils/format";

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const columns = [
  { key: "staff", label: "Nhân viên" },
  { key: "role", label: "Chức vụ", width: "140px" },
  { key: "phone", label: "Điện thoại" },
  { key: "address", label: "Địa chỉ" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [row.HoTenNV, row.Email, row.SoDienThoai, row.Diachi]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

function roleLabel(role) {
  return role === "admin" ? "Quản trị viên" : "Nhân viên";
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await staffApi.findAll();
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
      eyebrow="Quản trị hệ thống"
      title="Nhân viên thư viện"
      description="Chỉ quản trị viên mới có quyền xem danh sách tài khoản nhân viên."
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
          aria-label="Tìm nhân viên"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} nhân viên
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="columns"
        :rows="filtered"
        row-key="MSNV"
        :loading="loading"
        empty-text="Chưa có nhân viên nào."
      >
        <template #cell-staff="{ row }">
          <div class="admin-person">
            <span class="admin-avatar">{{ initials(row.HoTenNV) }}</span>
            <div class="admin-person__text">
              <strong>{{ row.HoTenNV || "—" }}</strong>
              <span>{{ row.Email || "—" }}</span>
            </div>
          </div>
        </template>

        <template #cell-role="{ row }">
          <span
            class="admin-tag"
            :class="{ 'admin-tag--solid': row.ChucVu === 'admin' }"
          >
            {{ roleLabel(row.ChucVu) }}
          </span>
        </template>

        <template #cell-phone="{ row }">
          <span class="admin-cell-muted">{{ row.SoDienThoai || "—" }}</span>
        </template>

        <template #cell-address="{ row }">
          <span class="admin-cell-muted">{{ row.Diachi || "—" }}</span>
        </template>
      </AdminTable>
    </AdminPanel>
  </div>
</template>
