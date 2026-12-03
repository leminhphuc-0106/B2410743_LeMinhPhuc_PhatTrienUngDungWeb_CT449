<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref } from "vue";
import PortalModal from "../../components/common/PortalModal.vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import { useAuth } from "../../composables/useAuth.js";
import { staffApi } from "../../services/api.service.js";
import { initials } from "../../utils/format";

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const { isAdmin } = useAuth();

const showForm = ref(false);
const editingId = ref(null);
const submitting = ref(false);
const formError = ref("");
const formSuccess = ref("");

const blankForm = {
  HoTenNV: "",
  Email: "",
  Password: "",
  ChucVu: "staff",
  SoDienThoai: "",
  Diachi: "",
};

const form = reactive({ ...blankForm });

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const columns = [
  { key: "staff", label: "Nhân viên" },
  { key: "role", label: "Chức vụ", width: "140px" },
  { key: "phone", label: "Điện thoại" },
  { key: "status", label: "Trạng thái", width: "120px" },
  { key: "actions", label: "Thao tác", align: "right", width: "260px" },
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

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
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

function openCreate() {
  formError.value = "";
  formSuccess.value = "";
  editingId.value = null;
  Object.assign(form, blankForm);
  showForm.value = true;
}

function openEdit(row) {
  formError.value = "";
  formSuccess.value = "";
  editingId.value = row.MSNV;
  Object.assign(form, blankForm, {
    HoTenNV: row.HoTenNV || "",
    Email: row.Email || "",
    ChucVu: row.ChucVu || "staff",
    SoDienThoai: row.SoDienThoai || "",
    Diachi: row.Diachi || "",
  });
  showForm.value = true;
}

function closeCreate() {
  if (submitting.value) return;

  showForm.value = false;
}

async function submitCreate() {
  formError.value = "";

  const editing = Boolean(editingId.value);

  if (!form.HoTenNV.trim() || !form.Email.trim() || (!editing && !form.Password)) {
    formError.value = "Vui lòng nhập họ tên, email và mật khẩu.";
    return;
  }

  submitting.value = true;

  try {
    const payload = {
      HoTenNV: form.HoTenNV.trim(),
      Email: form.Email.trim(),
      ChucVu: form.ChucVu,
      SoDienThoai: form.SoDienThoai.trim(),
      Diachi: form.Diachi.trim(),
    };

    if (form.Password) {
      payload.Password = form.Password;
    }

    if (editing) {
      await staffApi.update(editingId.value, payload);
    } else {
      await staffApi.create(payload);
    }

    showForm.value = false;
    formSuccess.value = editing
      ? "Cập nhật nhân viên thành công."
      : "Tạo tài khoản nhân viên thành công.";
    await loadData();
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

function isLocked(row) {
  return row.TrangThai === "BiKhoa";
}

async function toggleStatus(row) {
  const nextStatus = isLocked(row) ? "HoatDong" : "BiKhoa";
  const label = nextStatus === "BiKhoa" ? "khóa" : "mở khóa";

  if (!window.confirm(`Bạn có chắc muốn ${label} tài khoản ${row.HoTenNV}?`)) {
    return;
  }

  error.value = "";

  try {
    await staffApi.setStatus(row.MSNV, { TrangThai: nextStatus });
    formSuccess.value = `Đã ${label} tài khoản ${row.HoTenNV}.`;
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function changeRole(row) {
  const nextRole = row.ChucVu === "admin" ? "staff" : "admin";

  if (
    !window.confirm(
      `Đổi chức vụ của ${row.HoTenNV} thành ${nextRole === "admin" ? "Quản trị viên" : "Nhân viên"}?`
    )
  ) {
    return;
  }

  error.value = "";

  try {
    await staffApi.setRole(row.MSNV, { ChucVu: nextRole });
    formSuccess.value = "Cập nhật quyền nhân viên thành công.";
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
      eyebrow="Quản trị hệ thống"
      title="Nhân viên thư viện"
      description="Chỉ quản trị viên mới có quyền xem danh sách tài khoản nhân viên."
    >
      <template #actions>
        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button
          v-if="isAdmin"
          class="btn btn--primary"
          type="button"
          @click="openCreate"
        >
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Thêm nhân viên
        </button>
        <!-- Nut thao tac -->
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
    <div v-if="formSuccess" class="admin-alert admin-alert--success" role="status">
      <i class="bi bi-check-circle" aria-hidden="true"></i>
      <span>{{ formSuccess }}</span>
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
          aria-label="Tìm nhân viên"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} nhân viên
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="columns"
        :rows="filtered"
        row-key="MSNV"
        :loading="loading"
        empty-text="Chưa có nhân viên nào."
      >
        <template #cell-staff="{ row }">
          <!-- Khoi bo cuc: .admin-person -->
          <div class="admin-person">
            <span class="admin-avatar">{{ initials(row.HoTenNV) }}</span>
            <!-- Khoi bo cuc: .admin-person__text -->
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

        <template #cell-status="{ row }">
          <span
            class="admin-tag"
            :class="isLocked(row) ? 'admin-tag--danger' : 'admin-tag--ok'"
          >
            {{ isLocked(row) ? "Bị khóa" : "Hoạt động" }}
          </span>
        </template>

        <template #cell-actions="{ row }">
          <!-- Khoi bo cuc -->
          <div style="display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap;">
            <!-- Nut thao tac: .btn -->
            <button class="btn btn--ghost btn--sm" type="button" @click="openEdit(row)">
              Sửa
            </button>
            <!-- Nut thao tac: .btn -->
            <button class="btn btn--ghost btn--sm" type="button" @click="toggleStatus(row)">
              {{ isLocked(row) ? "Mở khóa" : "Khóa" }}
            </button>
            <!-- Nut thao tac: .btn -->
            <button class="btn btn--ghost btn--sm" type="button" @click="changeRole(row)">
              Đổi quyền
            </button>
          </div>
        </template>
      </PortalTable>
    </PortalPanel>

    <!-- Component: PortalModal -->
    <PortalModal
      v-if="showForm"
      :title="editingId ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'"
      :description="editingId ? 'Cập nhật thông tin tài khoản nhân viên thư viện.' : 'Tạo tài khoản nhân viên thư viện. Chỉ quản trị viên mới thực hiện được thao tác này.'"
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
              Họ tên nhân viên <span class="admin-form__required">*</span>
            </span>
            <input
              v-model="form.HoTenNV"
              class="field__input"
              type="text"
              placeholder="Nguyễn Văn A"
              required
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">
              Email <span class="admin-form__required">*</span>
            </span>
            <input
              v-model="form.Email"
              class="field__input"
              type="email"
              placeholder="nhanvien@thuvien.vn"
              required
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">
              Mật khẩu
              <span v-if="!editingId" class="admin-form__required">*</span>
            </span>
            <input
              v-model="form.Password"
              class="field__input"
              type="password"
              :placeholder="editingId ? 'Để trống nếu không đổi' : 'Tối thiểu 6 ký tự'"
              :required="!editingId"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Chức vụ</span>
            <select v-model="form.ChucVu" class="field__input">
              <option value="staff">Nhân viên</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Điện thoại</span>
            <input
              v-model="form.SoDienThoai"
              class="field__input"
              type="tel"
              placeholder="0901 234 567"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">Địa chỉ</span>
            <input
              v-model="form.Diachi"
              class="field__input"
              type="text"
              placeholder="Địa chỉ liên hệ…"
            />
          </label>
        </div>
      </form>

      <template #footer>
        <!-- Nut thao tac -->
        <button
          class="btn btn--ghost"
          type="button"
          :disabled="submitting"
          @click="closeCreate"
        >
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
          {{ submitting ? "Đang lưu..." : "Thêm nhân viên" }}
        </button>
      </template>
    </PortalModal>
  </div>
</template>