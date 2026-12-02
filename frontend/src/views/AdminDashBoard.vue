<script setup>
import { computed, onMounted, ref } from "vue";
import AdminPageHeader from "../components/admin/AdminPageHeader.vue";
import AdminStatCard from "../components/admin/AdminStatCard.vue";
import AdminPanel from "../components/admin/AdminPanel.vue";
import AdminBarChart from "../components/admin/AdminBarChart.vue";
import AdminDonutChart from "../components/admin/AdminDonutChart.vue";
import AdminTable from "../components/admin/AdminTable.vue";
import { borrowApi, dashboardApi } from "../services/api.service.js";
import {
  borrowStatus,
  formatDate,
  formatMoney,
  initials,
  readerName,
} from "../utils/format";

const loading = ref(true);
const error = ref("");

const overview = ref({
  totalReaders: 0,
  totalBooks: 0,
  totalBorrows: 0,
  totalFines: 0,
  recentUsers: [],
  topBooks: [],
  borrowStatsLast7Days: [],
});

const borrows = ref([]);

const today = new Date().toLocaleDateString("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const activeBorrows = computed(
  () => borrows.value.filter((item) => !item.NgayTra).length
);

const statusColors = {
  returned: "#0b0b0c",
  borrowing: "#6b6b72",
  overdue: "#c2c2c7",
};

const statusLabels = {
  returned: "Đã trả",
  borrowing: "Đang mượn",
  overdue: "Quá hạn",
};

const statusData = computed(() => {
  const counts = { returned: 0, borrowing: 0, overdue: 0 };

  borrows.value.forEach((borrow) => {
    const { label } = borrowStatus(borrow);
    const key = Object.keys(statusLabels).find(
      (item) => statusLabels[item] === label
    );

    if (key) counts[key] += 1;
  });

  return Object.keys(statusLabels).map((key) => ({
    label: statusLabels[key],
    value: counts[key],
    color: statusColors[key],
  }));
});

const trendData = computed(() => {
  const stats = overview.value.borrowStatsLast7Days || [];
  const countMap = Object.fromEntries(
    stats.map((item) => [item._id, item.count])
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return {
      label: `${day}/${month}`,
      value: countMap[`${year}-${month}-${day}`] || 0,
    };
  });
});

const readerColumns = [
  { key: "reader", label: "Độc giả" },
  { key: "email", label: "Email" },
  { key: "tag", label: "Trạng thái", align: "right", width: "110px" },
];

const bookColumns = [
  { key: "book", label: "Sách" },
  { key: "author", label: "Tác giả" },
  { key: "rating", label: "Đánh giá", align: "right", width: "120px" },
];

async function loadData() {
  loading.value = true;
  error.value = "";

  const [overviewResult, borrowsResult] = await Promise.allSettled([
    dashboardApi.overview(),
    borrowApi.findAll(),
  ]);

  if (overviewResult.status === "fulfilled") {
    overview.value = {
      ...overview.value,
      ...overviewResult.value.data,
    };
  }

  if (borrowsResult.status === "fulfilled") {
    borrows.value = Array.isArray(borrowsResult.value.data)
      ? borrowsResult.value.data
      : [];
  }

  if (
    overviewResult.status === "rejected" &&
    borrowsResult.status === "rejected"
  ) {
    error.value =
      overviewResult.reason?.message ||
      "Không tải được dữ liệu tổng quan.";
  }

  loading.value = false;
}

onMounted(loadData);
</script>

<template>
  <div class="admin-dashboard">
    <AdminPageHeader
      eyebrow="Bảng điều khiển"
      title="Tổng quan thư viện"
      :description="`Số liệu hoạt động thư viện ngày ${today}`"
    >
      <template #actions>
        <button
          class="btn btn--ghost"
          type="button"
          :disabled="loading"
          @click="loadData"
        >
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          {{ loading ? "Đang tải…" : "Làm mới dữ liệu" }}
        </button>
      </template>
    </AdminPageHeader>

    <div v-if="error" class="admin-alert" role="alert">
      <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
      <span>{{ error }}</span>
    </div>

    <div class="admin-stats">
      <AdminStatCard
        label="Tổng độc giả"
        :value="overview.totalReaders"
        note="Tài khoản độc giả"
        note-icon="bi-person-check"
        icon="bi-people"
        :loading="loading"
      />
      <AdminStatCard
        label="Kho sách"
        :value="overview.totalBooks"
        note="Đầu sách trong hệ thống"
        note-icon="bi-bookshelf"
        icon="bi-book"
        :loading="loading"
      />
      <AdminStatCard
        label="Đang mượn"
        :value="activeBorrows"
        note="Phiếu mượn chưa trả"
        note-icon="bi-clock-history"
        icon="bi-arrow-left-right"
        :loading="loading"
      />
      <AdminStatCard
        label="Tổng tiền phạt"
        :value="formatMoney(overview.totalFines)"
        note="Đã ghi nhận trên hệ thống"
        note-icon="bi-receipt"
        icon="bi-cash-coin"
        :loading="loading"
      />
    </div>

    <div class="admin-dashboard__charts">
      <AdminPanel
        title="Xu hướng mượn sách"
        description="Số lượng phiếu mượn trong 7 ngày gần nhất"
      >
        <AdminBarChart :data="trendData" />
      </AdminPanel>

      <AdminPanel
        title="Tỷ lệ trạng thái"
        description="Phân bố phiếu mượn theo tình trạng"
      >
        <AdminDonutChart :data="statusData" />
      </AdminPanel>
    </div>

    <div class="admin-dashboard__lists">
      <AdminPanel
        title="Độc giả mới đăng ký"
        description="Năm tài khoản độc giả gần nhất"
        flush
      >
        <AdminTable
          :columns="readerColumns"
          :rows="overview.recentUsers"
          row-key="MaDocGia"
          :loading="loading"
          empty-text="Chưa có độc giả mới."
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
            <span class="admin-cell-muted">{{ row.Email || "—" }}</span>
          </template>

          <template #cell-tag>
            <span class="admin-tag admin-tag--solid">Mới</span>
          </template>
        </AdminTable>
      </AdminPanel>

      <AdminPanel
        title="Top sách được yêu thích"
        description="Xếp hạng theo điểm đánh giá trung bình"
        flush
      >
        <AdminTable
          :columns="bookColumns"
          :rows="overview.topBooks"
          row-key="MaSach"
          :loading="loading"
          empty-text="Chưa có đánh giá nào."
        >
          <template #cell-book="{ row }">
            <span class="admin-cell-strong">{{ row.TenSach || "—" }}</span>
          </template>

          <template #cell-author="{ row }">
            <span class="admin-cell-muted">{{ row.TenTG || "—" }}</span>
          </template>

          <template #cell-rating="{ row }">
            <span class="admin-rating">
              <i class="bi bi-star-fill" aria-hidden="true"></i>
              {{ Number(row.avgRating || 0).toFixed(1) }}
            </span>
            <span class="admin-cell-muted">
              {{ row.totalReviews || 0 }} đánh giá
            </span>
          </template>
        </AdminTable>
      </AdminPanel>
    </div>
  </div>
</template>
