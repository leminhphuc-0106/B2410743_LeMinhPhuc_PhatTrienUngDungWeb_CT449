<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, ref } from "vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import { useAuth } from "../../composables/useAuth";
import { reviewApi } from "../../services/api.service.js";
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
  { key: "reviewer", label: "Độc giả" },
  { key: "book", label: "Sách" },
  { key: "stars", label: "Số sao", align: "right", width: "100px" },
  { key: "content", label: "Nhận xét" },
  { key: "date", label: "Ngày", align: "right", width: "120px" },
  ...(isAdmin.value
    ? [{ key: "actions", label: "Thao tác", align: "right", width: "110px" }]
    : []),
]);

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [readerName(row), row.TenSach, row.NhanXet]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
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

async function removeReview(row) {
  if (!isAdmin.value) return;

  if (!window.confirm("Xóa đánh giá này?")) return;

  error.value = "";
  notice.value = "";

  try {
    await reviewApi.delete(row.MaDanhGia);
    notice.value = "Xóa đánh giá thành công.";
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
      eyebrow="Quản lý đánh giá"
      title="Đánh giá sách"
      description="Tổng hợp nhận xét và số sao của độc giả dành cho các đầu sách."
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
          placeholder="Tìm theo độc giả, sách, nhận xét…"
          aria-label="Tìm đánh giá"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} đánh giá
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="columns"
        :rows="filtered"
        row-key="MaDanhGia"
        :loading="loading"
        empty-text="Chưa có đánh giá nào."
      >
        <template #cell-reviewer="{ row }">
          <!-- Khoi bo cuc: .admin-person -->
          <div class="admin-person">
            <span class="admin-avatar admin-avatar--soft">
              {{ initials(readerName(row)) }}
            </span>
            <!-- Khoi bo cuc: .admin-person__text -->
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

        <template #cell-actions="{ row }">
          <!-- Nut thao tac: .btn -->
          <button class="btn btn--ghost btn--sm" type="button" @click="removeReview(row)">
            Xóa
          </button>
        </template>
      </PortalTable>
    </PortalPanel>
  </div>
</template>