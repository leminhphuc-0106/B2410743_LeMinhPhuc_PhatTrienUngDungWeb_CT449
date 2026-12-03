<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";
import PortalModal from "../../components/common/PortalModal.vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import {
  authorApi,
  categoryApi,
  publisherApi,
} from "../../services/api.service.js";
import { useAuth } from "../../composables/useAuth.js";

const route = useRoute();
const { isAdmin } = useAuth();

const configs = {
  "admin-categories": {
    eyebrow: "Danh mục sách",
    title: "Thể loại",
    description: "Các nhóm thể loại dùng để phân loại đầu sách trong thư viện.",
    fetcher: categoryApi.findAll,
    createApi: categoryApi.create,
    updateApi: categoryApi.update,
    deleteApi: categoryApi.delete,
    createLabel: "Thêm thể loại",
    createTitle: "Thêm thể loại mới",
    createDescription: "Tạo nhóm thể loại mới để phân loại đầu sách.",
    fields: [
      {
        key: "TenTheLoai",
        label: "Tên thể loại",
        required: true,
        placeholder: "Ví dụ: Văn học",
      },
      {
        key: "MoTa",
        label: "Mô tả",
        type: "textarea",
        full: true,
        placeholder: "Mô tả ngắn về thể loại…",
      },
    ],
    rowKey: "MaTheLoai",
    nameKey: "TenTheLoai",
    placeholder: "Tìm thể loại…",
    emptyText: "Chưa có thể loại nào.",
    columns: [
      { key: "name", label: "Tên thể loại" },
      { key: "description", label: "Mô tả" },
    ],
    keys: ["TenTheLoai", "MoTa"],
  },
  "admin-publishers": {
    eyebrow: "Danh mục sách",
    title: "Nhà xuất bản",
    description: "Danh sách nhà xuất bản liên kết với các đầu sách.",
    fetcher: publisherApi.findAll,
    createApi: publisherApi.create,
    updateApi: publisherApi.update,
    deleteApi: publisherApi.delete,
    createLabel: "Thêm nhà xuất bản",
    createTitle: "Thêm nhà xuất bản mới",
    createDescription: "Bổ sung nhà xuất bản để gắn với các đầu sách.",
    fields: [
      {
        key: "TenNXB",
        label: "Tên nhà xuất bản",
        required: true,
        placeholder: "Ví dụ: NXB Trẻ",
      },
      {
        key: "DiaChi",
        label: "Địa chỉ",
        full: true,
        placeholder: "Địa chỉ nhà xuất bản…",
      },
    ],
    rowKey: "MaNXB",
    nameKey: "TenNXB",
    placeholder: "Tìm nhà xuất bản…",
    emptyText: "Chưa có nhà xuất bản nào.",
    columns: [
      { key: "name", label: "Nhà xuất bản" },
      { key: "address", label: "Địa chỉ" },
    ],
    keys: ["TenNXB", "DiaChi"],
  },
  "admin-authors": {
    eyebrow: "Danh mục sách",
    title: "Tác giả",
    description: "Thông tin tác giả gắn với kho sách của thư viện.",
    fetcher: authorApi.findAll,
    createApi: authorApi.create,
    updateApi: authorApi.update,
    deleteApi: authorApi.delete,
    createLabel: "Thêm tác giả",
    createTitle: "Thêm tác giả mới",
    createDescription: "Bổ sung tác giả để gắn với các đầu sách.",
    fields: [
      {
        key: "TenTG",
        label: "Tên tác giả",
        required: true,
        placeholder: "Ví dụ: Nam Cao",
      },
      {
        key: "QuocTich",
        label: "Quốc tịch",
        full: true,
        placeholder: "Ví dụ: Việt Nam",
      },
    ],
    rowKey: "MaTG",
    nameKey: "TenTG",
    placeholder: "Tìm tác giả…",
    emptyText: "Chưa có tác giả nào.",
    columns: [
      { key: "name", label: "Tác giả" },
      { key: "country", label: "Quốc tịch" },
    ],
    keys: ["TenTG", "QuocTich"],
  },
};

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
// Tên route của cổng nhân viên dùng tiền tố staff-, quy về cấu hình admin- tương ứng.
const config = computed(() => {
  const name = String(route.name || "");
  const key = configs[name] ? name : name.replace(/^staff-/, "admin-");
  return configs[key] || configs["admin-categories"];
});

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const showForm = ref(false);
const editingId = ref(null);
const submitting = ref(false);
const formError = ref("");
const formSuccess = ref("");
const form = reactive({});

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    config.value.keys
      .map((key) => row[key])
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

const pageTitle = computed(() => config.value.title);

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
async function loadData() {
  loading.value = true;
  error.value = "";
  query.value = "";

  try {
    const { data } = await config.value.fetcher();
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

  config.value.fields.forEach((field) => {
    form[field.key] = "";
  });

  showForm.value = true;
}

function openEdit(row) {
  formError.value = "";
  formSuccess.value = "";
  editingId.value = row[config.value.rowKey];

  config.value.fields.forEach((field) => {
    form[field.key] = row[field.key] ?? "";
  });

  showForm.value = true;
}

function closeCreate() {
  if (submitting.value) return;

  showForm.value = false;
}

async function submitCreate() {
  formError.value = "";

  const missing = config.value.fields.find(
    (field) => field.required && !String(form[field.key] || "").trim()
  );

  if (missing) {
    formError.value = `Vui lòng nhập ${missing.label.toLowerCase()}.`;
    return;
  }

  const payload = {};

  config.value.fields.forEach((field) => {
    const value = form[field.key];

    payload[field.key] =
      typeof value === "string" ? value.trim() : value;
  });

  submitting.value = true;

  try {
    if (editingId.value) {
      await config.value.updateApi(editingId.value, payload);
    } else {
      await config.value.createApi(payload);
    }

    showForm.value = false;
    await loadData();
    formSuccess.value = editingId.value
      ? `${config.value.title} đã được cập nhật thành công.`
      : `${config.value.title} đã được thêm thành công.`;
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

async function removeRow(row) {
  if (
    !window.confirm(
      `Xóa "${row[config.value.nameKey]}" khỏi danh mục ${config.value.title.toLowerCase()}?`
    )
  ) {
    return;
  }

  error.value = "";
  formSuccess.value = "";

  try {
    await config.value.deleteApi(row[config.value.rowKey]);
    formSuccess.value = "Xóa bản ghi thành công.";
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onMounted(loadData);
watch(
  () => route.name,
  () => {
    showForm.value = false;
    editingId.value = null;
    formSuccess.value = "";
    loadData();
  }
);
</script>

<template>
  <!-- Khoi bo cuc -->
  <div>
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <PortalPageHeader
      :eyebrow="config.eyebrow"
      :title="pageTitle"
      :description="config.description"
    >
      <template #actions>
        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button class="btn btn--primary" type="button" @click="openCreate">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          {{ config.createLabel }}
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
          :placeholder="config.placeholder"
          :aria-label="config.placeholder"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} bản ghi
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="[...config.columns, { key: 'actions', label: 'Thao tác', align: 'right', width: '150px' }]"
        :rows="filtered"
        :row-key="config.rowKey"
        :loading="loading"
        :empty-text="config.emptyText"
      >
        <template #cell-name="{ row }">
          <span class="admin-cell-strong">{{ row[config.nameKey] || "—" }}</span>
        </template>

        <template #cell-description="{ row }">
          <span class="admin-cell-muted">{{ row.MoTa || "—" }}</span>
        </template>

        <template #cell-address="{ row }">
          <span class="admin-cell-muted">{{ row.DiaChi || "—" }}</span>
        </template>

        <template #cell-country="{ row }">
          <span class="admin-tag">{{ row.QuocTich || "—" }}</span>
        </template>

        <template #cell-actions="{ row }">
          <!-- Khoi bo cuc -->
          <div style="display: flex; gap: 6px; justify-content: flex-end;">
            <!-- Nut thao tac: .btn -->
            <button class="btn btn--ghost btn--sm" type="button" @click="openEdit(row)">
              Sửa
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="isAdmin"
              class="btn btn--ghost btn--sm"
              type="button"
              @click="removeRow(row)"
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
      :title="editingId ? `Cập nhật ${config.title.toLowerCase()}` : config.createTitle"
      :description="editingId ? 'Chỉnh sửa thông tin bản ghi danh mục.' : config.createDescription"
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
          <!-- Truong du lieu -->
          <label
            v-for="field in config.fields"
            :key="field.key"
            class="field"
            :class="{ 'admin-form__full': field.full }"
          >
            <span class="field__label">
              {{ field.label }}
              <span v-if="field.required" class="admin-form__required">*</span>
            </span>
            <textarea
              v-if="field.type === 'textarea'"
              v-model="form[field.key]"
              class="field__input"
              :placeholder="field.placeholder"
            ></textarea>
            <input
              v-else
              v-model="form[field.key]"
              class="field__input"
              type="text"
              :placeholder="field.placeholder"
              :required="field.required"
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
          {{ submitting ? "Đang lưu..." : config.createLabel }}
        </button>
      </template>
    </PortalModal>
  </div>
</template>