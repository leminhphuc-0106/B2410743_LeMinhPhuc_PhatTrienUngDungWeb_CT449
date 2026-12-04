<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, ref } from "vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import { useAuth } from "../../composables/useAuth";
import { readerApi } from "../../services/api.service.js";
import { formatDate, initials, readerName } from "../../utils/format";

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const { isAdmin } = useAuth();
const rows = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const query = ref("");

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const columns = computed(() => [
  { key: "reader", label: "Độc giả" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Điện thoại" },
  { key: "gender", label: "Giới tính", width: "110px" },
  { key: "status", label: "Trạng thái", width: "120px" },
  ...(isAdmin.value
    ? [{ key: "actions", label: "Thao tác", align: "right", width: "140px" }]
    : []),
]);

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [readerName(row), row.Email, row.DienThoai, row.DiaChi]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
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

function isLocked(row) {
  return row.TrangThai === "BiKhoa";
}

async function toggleStatus(row) {
  if (!isAdmin.value) return;

  const nextStatus = isLocked(row) ? "HoatDong" : "BiKhoa";
  const label = nextStatus === "BiKhoa" ? "khóa" : "mở khóa";

  if (!window.confirm(`Bạn có chắc muốn ${label} tài khoản ${readerName(row)}?`)) {
    return;
  }

  error.value = "";
  notice.value = "";

  try {
    await readerApi.setStatus(row.MaDocGia, { TrangThai: nextStatus });
    notice.value = `Đã ${label} tài khoản ${readerName(row)}.`;
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onMounted(loadData);
</script>

<template>
  <!-- Khoi bo cuc -->
  <div>
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <PortalPageHeader
      eyebrow="Quản lý người dùng"
      title="Độc giả"
      description="Danh sách tài khoản độc giả đang được lưu trên hệ thống thư viện."
    >
      <template #actions>
        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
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
    </PortalPageHeader>

    <!-- Khoi bo cuc: .admin-alert -->
    <div v-if="error" class="admin-alert" role="alert">
      <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
      <span>{{ error }}</span>
    </div>

    <!-- Khoi bo cuc: .admin-alert -->
    <div v-if="notice" class="admin-alert admin-alert--success" role="status">
      <i class="bi bi-check-circle" aria-hidden="true"></i>
      <span>{{ notice }}</span>
    </div>

    <!-- Khoi bo cuc: .admin-toolbar -->
    <div class="admin-toolbar">
      <!-- Truong du lieu: .admin-search -->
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

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="columns"
        :rows="filtered"
        row-key="MaDocGia"
        :loading="loading"
        empty-text="Chưa có độc giả nào."
      >
        <template #cell-reader="{ row }">
          <!-- Khoi bo cuc: .admin-person -->
          <div class="admin-person">
            <span class="admin-avatar">{{ initials(readerName(row)) }}</span>
            <!-- Khoi bo cuc: .admin-person__text -->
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

        <template #cell-status="{ row }">
          <span
            class="admin-tag"
            :class="isLocked(row) ? 'admin-tag--danger' : 'admin-tag--ok'"
          >
            {{ isLocked(row) ? "Bị khóa" : "Hoạt động" }}
          </span>
        </template>

        <template #cell-actions="{ row }">
          <!-- Nut thao tac -->
          <button
            class="btn btn--ghost btn--sm"
            type="button"
            @click="toggleStatus(row)"
          >
            {{ isLocked(row) ? "Mở khóa" : "Khóa" }}
          </button>
        </template>
      </PortalTable>
    </PortalPanel>
  </div>
</template>