<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref } from "vue";
import PortalModal from "../../components/common/PortalModal.vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import {
  bookApi,
  borrowApi,
  readerApi,
} from "../../services/api.service.js";
import {
  borrowStatus,
  borrowStatusLabel,
  formatDate,
  initials,
  readerName,
} from "../../utils/format";

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const rows = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const query = ref("");
const actionLoading = ref(null);

const showForm = ref(false);
const submitting = ref(false);
const formError = ref("");
const readers = ref([]);
const books = ref([]);
const form = reactive({ MaDocGia: "", MaSach: "", NgayHenTra: "" });

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const columns = [
  { key: "code", label: "Phiếu", width: "90px" },
  { key: "reader", label: "Độc giả" },
  { key: "book", label: "Sách" },
  { key: "borrowed", label: "Ngày mượn", width: "110px" },
  { key: "due", label: "Hạn trả", width: "110px" },
  { key: "returned", label: "Ngày trả", width: "110px" },
  { key: "status", label: "Trạng thái", align: "right", width: "130px" },
  { key: "actions", label: "Thao tác", align: "right", width: "230px" },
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

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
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

function canApprove(row) {
  return row.TrangThai === "ChoDuyet";
}

function canRenewApprove(row) {
  return row.TrangThaiGiaHan === "ChoDuyet";
}

function canReturn(row) {
  return (
    !row.NgayTra &&
    row.TrangThai !== "TuChoi" &&
    row.TrangThai !== "ChoDuyet"
  );
}

async function runAction(row, action) {
  actionLoading.value = row.MaTheoDoi;
  error.value = "";
  notice.value = "";

  try {
    await action();
    await loadData();
  } catch (err) {
    error.value = err.message;
  } finally {
    actionLoading.value = null;
  }
}

function approve(row) {
  runAction(row, () => borrowApi.approve(row.MaTheoDoi));
}

function reject(row) {
  const reason = window.prompt("Nhập lý do từ chối (không bắt buộc):", "");

  if (reason === null) return;

  runAction(row, () => borrowApi.reject(row.MaTheoDoi, { LyDoTuChoi: reason }));
}

function approveRenew(row) {
  runAction(row, () => borrowApi.approveRenew(row.MaTheoDoi, {}));
}

function returnBook(row) {
  if (!window.confirm(`Xác nhận đã thu hồi sách cho phiếu #${row.MaTheoDoi}?`)) {
    return;
  }

  runAction(row, () => borrowApi.returnBook(row.MaTheoDoi));
}

async function openCreate() {
  formError.value = "";
  form.MaDocGia = "";
  form.MaSach = "";
  form.NgayHenTra = "";
  showForm.value = true;

  try {
    const [readerList, bookList] = await Promise.all([
      readerApi.findAll(),
      bookApi.findAll(),
    ]);
    readers.value = Array.isArray(readerList.data) ? readerList.data : [];
    books.value = Array.isArray(bookList.data) ? bookList.data : [];
  } catch (err) {
    formError.value = err.message;
  }
}

function closeCreate() {
  if (submitting.value) return;
  showForm.value = false;
}

async function submitCreate() {
  formError.value = "";

  if (!form.MaDocGia || !form.MaSach) {
    formError.value = "Vui lòng chọn độc giả và sách.";
    return;
  }

  submitting.value = true;

  try {
    await borrowApi.create({
      MaDocGia: form.MaDocGia,
      MaSach: form.MaSach,
      NgayHenTra: form.NgayHenTra || undefined,
    });

    showForm.value = false;
    notice.value = "Lập phiếu mượn thành công.";
    await loadData();
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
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
      eyebrow="Quản lý mượn trả"
      title="Theo dõi mượn sách"
      description="Toàn bộ phiếu mượn của độc giả cùng trạng thái trả sách thực tế."
    >
      <template #actions>
        <!-- Nut thao tac: .btn -->
        <button class="btn btn--primary" type="button" @click="openCreate">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Lập phiếu mượn
        </button>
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
          placeholder="Tìm theo mã phiếu, độc giả, sách…"
          aria-label="Tìm phiếu mượn"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} phiếu
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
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

        <template #cell-borrowed="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayMuon) }}</span>
        </template>

        <template #cell-due="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayHenTra) }}</span>
        </template>

        <template #cell-returned="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayTra) }}</span>
        </template>

        <template #cell-status="{ row }">
          <span class="admin-tag" :class="statusTone[borrowStatus(row).tone]">
            {{ borrowStatusLabel(row.TrangThai) !== "Đang mượn" ? borrowStatusLabel(row.TrangThai) : borrowStatus(row).label }}
          </span>
          <span v-if="row.TrangThaiGiaHan === 'ChoDuyet'" class="admin-cell-muted" style="display: block; font-size: 11px;">
            Yêu cầu gia hạn
          </span>
        </template>

        <template #cell-actions="{ row }">
          <!-- Khoi bo cuc: .admin-actions -->
          <div class="admin-actions" style="display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap;">
            <!-- Nut thao tac -->
            <button
              v-if="canApprove(row)"
              class="btn btn--primary btn--sm"
              type="button"
              :disabled="actionLoading === row.MaTheoDoi"
              @click="approve(row)"
            >
              Duyệt
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="canApprove(row)"
              class="btn btn--ghost btn--sm"
              type="button"
              :disabled="actionLoading === row.MaTheoDoi"
              @click="reject(row)"
            >
              Từ chối
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="canRenewApprove(row)"
              class="btn btn--ghost btn--sm"
              type="button"
              :disabled="actionLoading === row.MaTheoDoi"
              @click="approveRenew(row)"
            >
              Duyệt gia hạn
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="canReturn(row)"
              class="btn btn--primary btn--sm"
              type="button"
              :disabled="actionLoading === row.MaTheoDoi"
              @click="returnBook(row)"
            >
              Trả sách
            </button>
          </div>
        </template>
      </PortalTable>
    </PortalPanel>

    <!-- Component: PortalModal -->
    <PortalModal
      v-if="showForm"
      title="Lập phiếu mượn"
      description="Tạo phiếu mượn trực tiếp cho độc giả tại quầy thư viện."
      @close="closeCreate"
    >
      <!-- Bieu mau nhap lieu: .admin-form -->
      <form class="admin-form" @submit.prevent="submitCreate">
        <!-- Khoi bo cuc: .admin-alert -->
        <div v-if="formError" class="admin-alert" role="alert">
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
          <span>{{ formError }}</span>
        </div>

        <!-- Khoi bo cuc: .admin-form__grid -->
        <div class="admin-form__grid">
          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">
              Độc giả <span class="admin-form__required">*</span>
            </span>
            <select v-model="form.MaDocGia" class="field__input" required>
              <option value="">Chọn độc giả</option>
              <option v-for="r in readers" :key="r.MaDocGia" :value="r.MaDocGia">
                {{ readerName(r) }} — {{ r.Email }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">
              Sách <span class="admin-form__required">*</span>
            </span>
            <select v-model="form.MaSach" class="field__input" required>
              <option value="">Chọn sách</option>
              <option v-for="b in books" :key="b.MaSach" :value="b.MaSach">
                {{ b.TenSach }} (còn {{ b.SoQuyenConLai ?? 0 }})
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Hạn trả</span>
            <input v-model="form.NgayHenTra" class="field__input" type="date" />
          </label>
        </div>
      </form>

      <template #footer>
        <!-- Nut thao tac: .btn -->
        <button class="btn btn--ghost" type="button" :disabled="submitting" @click="closeCreate">
          Hủy
        </button>
        <!-- Nut thao tac -->
        <button
          class="btn btn--primary"
          type="button"
          :disabled="submitting"
          @click="submitCreate"
        >
          <span v-if="submitting" class="btn__spinner" aria-hidden="true"></span>
          {{ submitting ? "Đang lưu..." : "Lập phiếu" }}
        </button>
      </template>
    </PortalModal>
  </div>
</template>