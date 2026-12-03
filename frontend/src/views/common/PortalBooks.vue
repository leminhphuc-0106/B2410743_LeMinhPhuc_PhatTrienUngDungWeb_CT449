<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref } from "vue";
import PortalModal from "../../components/common/PortalModal.vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import {
  authorApi,
  bookApi,
  categoryApi,
  publisherApi,
} from "../../services/api.service.js";
import { useAuth } from "../../composables/useAuth.js";
import { formatMoney } from "../../utils/format";

const { isAdmin } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const rows = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const query = ref("");

const showForm = ref(false);
const editingId = ref(null);
const submitting = ref(false);
const formError = ref("");
const formSuccess = ref("");
const lookupsLoading = ref(false);
const lookupsLoaded = ref(false);

const blankForm = {
  TenSach: "",
  TacGia: "",
  MaTheLoai: "",
  MaNXB: "",
  DonGia: "",
  SoQuyen: "",
  SoQuyenConLai: "",
  NamXuatBan: "",
  HinhAnh: "",
  TinhTrang: "Moi",
};

const form = reactive({ ...blankForm });
const options = reactive({ authors: [], categories: [], publishers: [] });

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const columns = [
  { key: "book", label: "Sách" },
  { key: "category", label: "Thể loại" },
  { key: "publisher", label: "Nhà xuất bản" },
  { key: "price", label: "Đơn giá", align: "right", width: "130px" },
  { key: "stock", label: "Còn lại", align: "right", width: "110px" },
  { key: "actions", label: "Thao tác", align: "right", width: "210px" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [row.TenSach, row.TenTG, row.TenTheLoai, row.TenNXB]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const { data } = await bookApi.findAll();
    rows.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function loadLookups() {
  if (lookupsLoaded.value || lookupsLoading.value) return;

  lookupsLoading.value = true;

  try {
    const [authors, categories, publishers] = await Promise.all([
      authorApi.findAll(),
      categoryApi.findAll(),
      publisherApi.findAll(),
    ]);

    options.authors = Array.isArray(authors.data) ? authors.data : [];
    options.categories = Array.isArray(categories.data) ? categories.data : [];
    options.publishers = Array.isArray(publishers.data) ? publishers.data : [];
    lookupsLoaded.value = true;
  } catch (err) {
    formError.value = err.message;
  } finally {
    lookupsLoading.value = false;
  }
}

async function openCreate() {
  formError.value = "";
  formSuccess.value = "";
  editingId.value = null;
  Object.assign(form, blankForm);
  showForm.value = true;

  await loadLookups();
}

async function openEdit(row) {
  formError.value = "";
  formSuccess.value = "";
  editingId.value = row.MaSach;
  Object.assign(form, blankForm, {
    TenSach: row.TenSach || "",
    TacGia: row.TacGia ?? "",
    MaTheLoai: row.MaTheLoai ?? "",
    MaNXB: row.MaNXB ?? "",
    DonGia: row.DonGia ?? "",
    SoQuyen: row.SoQuyen ?? "",
    SoQuyenConLai: row.SoQuyenConLai ?? "",
    NamXuatBan: row.NamXuatBan ?? "",
    HinhAnh: row.HinhAnh || "",
    TinhTrang: row.TinhTrang || "Moi",
  });
  showForm.value = true;

  await loadLookups();
}

function closeCreate() {
  if (submitting.value) return;

  showForm.value = false;
}

function bookPayload() {
  return {
    TenSach: form.TenSach.trim(),
    TacGia: form.TacGia,
    MaTheLoai: form.MaTheLoai,
    MaNXB: form.MaNXB,
    DonGia: form.DonGia,
    SoQuyen: form.SoQuyen,
    SoQuyenConLai: form.SoQuyenConLai,
    NamXuatBan: form.NamXuatBan,
    HinhAnh: form.HinhAnh.trim() || null,
    TinhTrang: form.TinhTrang,
  };
}

async function submitCreate() {
  formError.value = "";

  if (!form.TenSach.trim()) {
    formError.value = "Vui lòng nhập tên sách.";
    return;
  }

  submitting.value = true;

  try {
    if (editingId.value) {
      await bookApi.update(editingId.value, bookPayload());
    } else {
      await bookApi.create(bookPayload());
    }

    showForm.value = false;
    formSuccess.value = editingId.value
      ? "Cập nhật sách thành công."
      : "Thêm sách thành công.";
    await loadData();
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

async function adjustStock(row) {
  const value = window.prompt(
    `Nhập số quyển còn lại cho "${row.TenSach}" (tổng ${row.SoQuyen ?? 0}):`,
    String(row.SoQuyenConLai ?? 0)
  );

  if (value === null) return;

  try {
    await bookApi.updateStock(row.MaSach, {
      SoQuyen: row.SoQuyen,
      SoQuyenConLai: value,
    });
    formSuccess.value = "Cập nhật số lượng sách thành công.";
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function removeBook(row) {
  if (!window.confirm(`Xóa sách "${row.TenSach}"?`)) return;

  try {
    await bookApi.delete(row.MaSach);
    formSuccess.value = "Xóa sách thành công.";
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
      eyebrow="Quản lý kho sách"
      title="Sách"
      description="Theo dõi đầu sách, giá bán và số lượng bản còn lại trong thư viện."
    >
      <template #actions>
        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button class="btn btn--primary" type="button" @click="openCreate">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Thêm sách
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
          placeholder="Tìm theo tên sách, tác giả, thể loại…"
          aria-label="Tìm sách"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} đầu sách
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="columns"
        :rows="filtered"
        row-key="MaSach"
        :loading="loading"
        empty-text="Chưa có sách nào."
      >
        <template #cell-book="{ row }">
          <!-- Khoi bo cuc: .admin-person__text -->
          <div class="admin-person__text">
            <strong>{{ row.TenSach || "—" }}</strong>
            <span>{{ row.TenTG || "Chưa rõ tác giả" }}</span>
          </div>
        </template>

        <template #cell-category="{ row }">
          <span class="admin-tag">{{ row.TenTheLoai || "—" }}</span>
        </template>

        <template #cell-publisher="{ row }">
          <span class="admin-cell-muted">{{ row.TenNXB || "—" }}</span>
        </template>

        <template #cell-price="{ row }">
          <span class="admin-cell-strong">{{ formatMoney(row.DonGia) }}</span>
        </template>

        <template #cell-stock="{ row }">
          <span class="admin-cell-strong">
            {{ row.SoQuyenConLai ?? 0 }} / {{ row.SoQuyen ?? 0 }}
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
            <button class="btn btn--ghost btn--sm" type="button" @click="adjustStock(row)">
              Số lượng
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="isAdmin"
              class="btn btn--ghost btn--sm"
              type="button"
              @click="removeBook(row)"
            >
              Xóa
            </button>
          </div>
        </template>
      </PortalTable>
    </PortalPanel>

    <!-- Component: PortalModal -->
    <PortalModal
      v-if="showForm"
      :title="editingId ? 'Cập nhật sách' : 'Thêm sách mới'"
      :description="editingId ? 'Chỉnh sửa thông tin đầu sách trong kho thư viện.' : 'Điền thông tin đầu sách cần bổ sung vào kho thư viện.'"
      size="lg"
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
              Tên sách <span class="admin-form__required">*</span>
            </span>
            <input
              v-model="form.TenSach"
              class="field__input"
              type="text"
              placeholder="Ví dụ: Những người khốn khổ"
              required
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Tác giả</span>
            <select
              v-model="form.TacGia"
              class="field__input"
              :disabled="lookupsLoading"
            >
              <option value="">Chọn tác giả</option>
              <option
                v-for="author in options.authors"
                :key="author.MaTG"
                :value="author.MaTG"
              >
                {{ author.TenTG }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Thể loại</span>
            <select
              v-model="form.MaTheLoai"
              class="field__input"
              :disabled="lookupsLoading"
            >
              <option value="">Chọn thể loại</option>
              <option
                v-for="category in options.categories"
                :key="category.MaTheLoai"
                :value="category.MaTheLoai"
              >
                {{ category.TenTheLoai }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Nhà xuất bản</span>
            <select
              v-model="form.MaNXB"
              class="field__input"
              :disabled="lookupsLoading"
            >
              <option value="">Chọn nhà xuất bản</option>
              <option
                v-for="publisher in options.publishers"
                :key="publisher.MaNXB"
                :value="publisher.MaNXB"
              >
                {{ publisher.TenNXB }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Năm xuất bản</span>
            <input
              v-model="form.NamXuatBan"
              class="field__input"
              type="number"
              min="0"
              placeholder="2024"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Đơn giá (₫)</span>
            <input
              v-model="form.DonGia"
              class="field__input"
              type="number"
              min="0"
              step="1000"
              placeholder="0"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Số quyển</span>
            <input
              v-model="form.SoQuyen"
              class="field__input"
              type="number"
              min="0"
              placeholder="1"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Số quyển còn lại</span>
            <input
              v-model="form.SoQuyenConLai"
              class="field__input"
              type="number"
              min="0"
              placeholder="Mặc định bằng số quyển"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">Hình ảnh (đường dẫn)</span>
            <input
              v-model="form.HinhAnh"
              class="field__input"
              type="text"
              placeholder="upload/sach/ten-anh.jpg hoặc https://..."
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Tình trạng sách</span>
            <select v-model="form.TinhTrang" class="field__input">
              <option value="Moi">Mới</option>
              <option value="Tot">Tốt</option>
              <option value="Cu">Đã qua sử dụng</option>
              <option value="HuHong">Hư hỏng</option>
            </select>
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
          {{ submitting ? "Đang lưu..." : "Thêm sách" }}
        </button>
      </template>
    </PortalModal>
  </div>
</template>