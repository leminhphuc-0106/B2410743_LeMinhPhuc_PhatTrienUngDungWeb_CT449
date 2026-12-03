<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, ref } from "vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalStatCard from "../../components/common/PortalStatCard.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalBarChart from "../../components/common/PortalBarChart.vue";
import PortalDonutChart from "../../components/common/PortalDonutChart.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import { borrowApi, dashboardApi } from "../../services/api.service.js";
import {
  borrowStatus,
  formatDate,
  formatMoney,
  initials,
  readerName,
} from "../../utils/format";

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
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
const topBorrowed = ref([]);
const activity = ref({
  total: 0,
  returned: 0,
  borrowing: 0,
  pending: 0,
  rejected: 0,
  overdue: 0,
  renewPending: 0,
});

const today = new Date().toLocaleDateString("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const activeBorrows = computed(
  () => borrows.value.filter((item) => !item.NgayTra).length
);

const statusColors = {
  returned: "#4a4d33",
  borrowing: "#8b9a7d",
  overdue: "#9c6b4f",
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

const topBorrowedMax = computed(() =>
  topBorrowed.value.reduce(
    (max, item) => Math.max(max, Number(item.total) || 0),
    0
  )
);

function borrowedHeat(total) {
  const ratio = topBorrowedMax.value
    ? (Number(total) || 0) / topBorrowedMax.value
    : 0;
  if (ratio >= 0.66) return "high";
  if (ratio >= 0.33) return "mid";
  return "low";
}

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

const topBorrowedColumns = [
  { key: "rank", label: "#", width: "50px" },
  { key: "book", label: "Sách" },
  { key: "total", label: "Lượt mượn", align: "right", width: "110px" },
];

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
async function loadData() {
  loading.value = true;
  error.value = "";

  const [overviewResult, borrowsResult, topResult, activityResult] =
    await Promise.allSettled([
      dashboardApi.overview(),
      borrowApi.findAll(),
      dashboardApi.topBorrowed({ days: 7, limit: 5 }),
      dashboardApi.activity(),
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

  if (topResult.status === "fulfilled") {
    topBorrowed.value = Array.isArray(topResult.value.data)
      ? topResult.value.data
      : [];
  }

  if (activityResult.status === "fulfilled") {
    activity.value = { ...activity.value, ...activityResult.value.data };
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

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onMounted(loadData);
</script>

<template>
  <!-- Khoi bo cuc: .admin-dashboard -->
  <div class="admin-dashboard">
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <PortalPageHeader
      eyebrow="Bảng điều khiển"
      title="Tổng quan thư viện"
      :description="`Số liệu hoạt động thư viện ngày ${today}`"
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
          {{ loading ? "Đang tải…" : "Làm mới dữ liệu" }}
        </button>
      </template>
    </PortalPageHeader>

    <!-- Khoi bo cuc: .admin-alert -->
    <div v-if="error" class="admin-alert" role="alert">
      <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
      <span>{{ error }}</span>
    </div>

    <!-- Khoi bo cuc: .admin-stats -->
    <div class="admin-stats">
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Tổng độc giả"
        :value="overview.totalReaders"
        note="Tài khoản độc giả"
        note-icon="bi-person-check"
        icon="bi-people"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Kho sách"
        :value="overview.totalBooks"
        note="Đầu sách trong hệ thống"
        note-icon="bi-bookshelf"
        icon="bi-book"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Đang mượn"
        :value="activeBorrows"
        note="Phiếu mượn chưa trả"
        note-icon="bi-clock-history"
        icon="bi-arrow-left-right"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Tổng tiền phạt"
        :value="formatMoney(overview.totalFines)"
        note="Đã ghi nhận trên hệ thống"
        note-icon="bi-receipt"
        icon="bi-cash-coin"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Yêu cầu chờ duyệt"
        :value="activity.pending + activity.renewPending"
        note="Mượn mới và gia hạn"
        note-icon="bi-hourglass-split"
        icon="bi-inbox"
        :loading="loading"
      />
    </div>

    <!-- Khoi bo cuc: .admin-dashboard__charts -->
    <div class="admin-dashboard__charts">
      <!-- Component: PortalPanel -->
      <PortalPanel
        title="Xu hướng mượn sách"
        description="Số lượng phiếu mượn trong 7 ngày gần nhất"
      >
        <!-- Component: PortalBarChart -->
        <PortalBarChart :data="trendData" />
      </PortalPanel>

      <!-- Component: PortalPanel -->
      <PortalPanel
        title="Tỷ lệ trạng thái"
        description="Phân bố phiếu mượn theo tình trạng"
      >
        <!-- Component: PortalDonutChart -->
        <PortalDonutChart :data="statusData" />
      </PortalPanel>
    </div>

    <!-- Khoi bo cuc: .admin-dashboard__lists -->
    <div class="admin-dashboard__lists">
      <!-- Component: PortalPanel -->
      <PortalPanel
        title="Độc giả mới đăng ký"
        description="Năm tài khoản độc giả gần nhất"
        flush
      >
        <!-- Component: PortalTable -->
        <PortalTable
          :columns="readerColumns"
          :rows="overview.recentUsers"
          row-key="MaDocGia"
          :loading="loading"
          empty-text="Chưa có độc giả mới."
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
            <span class="admin-cell-muted">{{ row.Email || "—" }}</span>
          </template>

          <template #cell-tag>
            <span class="admin-tag admin-tag--solid">Mới</span>
          </template>
        </PortalTable>
      </PortalPanel>

      <!-- Component: PortalPanel -->
      <PortalPanel
        title="Top sách được yêu thích"
        description="Xếp hạng theo điểm đánh giá trung bình"
        flush
      >
        <!-- Component: PortalTable -->
        <PortalTable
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
        </PortalTable>
      </PortalPanel>

      <!-- Component: PortalPanel -->
      <PortalPanel
        title="Sách mượn nhiều trong 7 ngày"
        description="Xếp hạng theo số lượt mượn gần đây"
        flush
      >
        <!-- Component: PortalTable -->
        <PortalTable
          :columns="topBorrowedColumns"
          :rows="topBorrowed"
          row-key="MaSach"
          :loading="loading"
          empty-text="Chưa có lượt mượn trong 7 ngày."
        >
          <template #cell-rank="{ row }">
            <span class="admin-cell-strong">
              {{ topBorrowed.indexOf(row) + 1 }}
            </span>
          </template>

          <template #cell-book="{ row }">
            <span class="admin-cell-strong">{{ row.TenSach || "—" }}</span>
          </template>

          <template #cell-total="{ row }">
            <span
              class="admin-tag admin-tag--heat"
              :class="`admin-tag--heat-${borrowedHeat(row.total)}`"
            >
              {{ row.total }} lượt
            </span>
          </template>
        </PortalTable>
      </PortalPanel>
    </div>
  </div>
</template>