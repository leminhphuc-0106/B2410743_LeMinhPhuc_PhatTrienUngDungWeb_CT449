<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import {
  authorApi,
  categoryApi,
  publisherApi,
} from "../../services/api.service.js";

const route = useRoute();

const configs = {
  "admin-categories": {
    eyebrow: "Danh mục sách",
    title: "Thể loại",
    description: "Các nhóm thể loại dùng để phân loại đầu sách trong thư viện.",
    fetcher: categoryApi.findAll,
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

const config = computed(
  () => configs[route.name] || configs["admin-categories"]
);

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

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

onMounted(loadData);
watch(() => route.name, loadData);
</script>

<template>
  <div>
    <AdminPageHeader
      :eyebrow="config.eyebrow"
      :title="pageTitle"
      :description="config.description"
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
          :placeholder="config.placeholder"
          :aria-label="config.placeholder"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} bản ghi
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="config.columns"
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
      </AdminTable>
    </AdminPanel>
  </div>
</template>
