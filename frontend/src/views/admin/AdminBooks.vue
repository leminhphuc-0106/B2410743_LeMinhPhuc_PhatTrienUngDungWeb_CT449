<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../../components/admin/AdminPageHeader.vue";
import AdminPanel from "../../components/admin/AdminPanel.vue";
import AdminTable from "../../components/admin/AdminTable.vue";
import { bookApi } from "../../services/api.service.js";
import { formatMoney } from "../../utils/format";

const rows = ref([]);
const loading = ref(true);
const error = ref("");
const query = ref("");

const columns = [
  { key: "book", label: "Sách" },
  { key: "category", label: "Thể loại" },
  { key: "publisher", label: "Nhà xuất bản" },
  { key: "price", label: "Đơn giá", align: "right", width: "130px" },
  { key: "stock", label: "Còn lại", align: "right", width: "110px" },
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

onMounted(loadData);
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="Quản lý kho sách"
      title="Sách"
      description="Theo dõi đầu sách, giá bán và số lượng bản còn lại trong thư viện."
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
          placeholder="Tìm theo tên sách, tác giả, thể loại…"
          aria-label="Tìm sách"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} đầu sách
      </span>
    </div>

    <AdminPanel flush>
      <AdminTable
        :columns="columns"
        :rows="filtered"
        row-key="MaSach"
        :loading="loading"
        empty-text="Chưa có sách nào."
      >
        <template #cell-book="{ row }">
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
      </AdminTable>
    </AdminPanel>
  </div>
</template>
