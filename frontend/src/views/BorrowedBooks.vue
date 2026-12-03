<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, ref } from "vue";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import PageHeader from "../components/PageHeader.vue";
import StatusPill from "../components/StatusPill.vue";
import { useAuth } from "../composables/useAuth";
import { borrowApi } from "../services/api.service.js";

const { user, isStaff } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const borrows = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const actionId = ref(null);

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const borrowedCount = computed(
  () => borrows.value.filter((item) => !item.NgayTra).length
);
const returnedCount = computed(
  () => borrows.value.filter((item) => item.NgayTra).length
);

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("vi-VN") : "—";
}

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0
    ? `${new Intl.NumberFormat("vi-VN").format(price)}₫`
    : "—";
}

function status(item) {
  if (item.NgayTra || item.TrangThai === "DaTra") {
    return { label: "Đã trả", tone: "success" };
  }

  if (item.TrangThai === "ChoDuyet") {
    return { label: "Chờ duyệt", tone: "warning" };
  }

  if (item.TrangThai === "TuChoi") {
    return { label: "Từ chối", tone: "danger" };
  }

  const dueDate = item.NgayHenTra ? new Date(item.NgayHenTra) : null;
  if (dueDate && dueDate < new Date()) {
    return { label: "Quá hạn", tone: "danger" };
  }

  const borrowDate = item.NgayMuon ? new Date(item.NgayMuon) : null;
  if (borrowDate) {
    const days = Math.floor((Date.now() - borrowDate.getTime()) / 86400000);
    if (days > 30) {
      return { label: "Đang mượn · lâu ngày", tone: "warning" };
    }
  }

  return { label: "Đang mượn", tone: "neutral" };
}

function canRenew(item) {
  return (
    !item.NgayTra &&
    item.TrangThai !== "TuChoi" &&
    item.TrangThai !== "ChoDuyet" &&
    item.TrangThaiGiaHan !== "ChoDuyet"
  );
}

async function requestRenew(item) {
  actionId.value = item.MaTheoDoi;
  error.value = "";
  notice.value = "";

  try {
    await borrowApi.requestRenew(item.MaTheoDoi);
    notice.value = `Đã gửi yêu cầu gia hạn cho phiếu #${item.MaTheoDoi}.`;
    await loadData();
  } catch (err) {
    error.value = err.message;
  } finally {
    actionId.value = null;
  }
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const response = isStaff.value
      ? await borrowApi.findAll()
      : await borrowApi.findByReader(user.value?.id);

    borrows.value = Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onMounted(loadData);
</script>

<template>
  <!-- Khoi bo cuc: .site -->
  <div class="site">
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <SiteHeader />

    <!-- Vung noi dung chinh cua trang. -->
    <main class="main page__main">
      <!-- Khoi bo cuc: .shell -->
      <div class="shell">
        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <PageHeader
          eyebrow="Tủ sách cá nhân"
          :title="isStaff ? 'Phiếu mượn của thư viện' : 'Sách đã mượn'"
          description="Theo dõi các phiếu mượn, ngày nhận sách và trạng thái trả sách của bạn."
        >
          <template #actions>
            <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
            <button
              class="btn btn--primary"
              type="button"
              :disabled="loading"
              @click="loadData"
            >
              Làm mới
            </button>
            <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
            <RouterLink class="btn btn--ghost" to="/books">
              Tìm sách mới
            </RouterLink>
          </template>
        </PageHeader>

        <!-- Khoi bo cuc: .profile-notice -->
        <div v-if="notice" class="profile-notice" role="status">
          {{ notice }}
        </div>

        <!-- Khoi bo cuc: .borrow-summary -->
        <div class="borrow-summary">
          <!-- Khoi thong tin: .stat-card -->
          <article class="stat-card">
            <span>Tổng phiếu</span>
            <strong>{{ borrows.length }}</strong>
          </article>
          <!-- Khoi thong tin: .stat-card -->
          <article class="stat-card">
            <span>Đang mượn</span>
            <strong>{{ borrowedCount }}</strong>
          </article>
          <!-- Khoi thong tin: .stat-card -->
          <article class="stat-card">
            <span>Đã trả</span>
            <strong>{{ returnedCount }}</strong>
          </article>
        </div>

        <!-- Khoi bo cuc: .loading-grid -->
        <div v-if="loading" class="loading-grid">
          <!-- Khoi bo cuc: .loading-card -->
          <div v-for="n in 3" :key="n" class="loading-card">
            <!-- Khoi bo cuc: .loading-card__cover -->
            <div class="loading-card__cover" style="aspect-ratio: 4 / 0.8"></div>
            <!-- Khoi bo cuc: .loading-card__line -->
            <div class="loading-card__line"></div>
          </div>
        </div>

        <!-- Khoi bo cuc: .state -->
        <div v-else-if="error" class="state">
          <h3>Không tải được danh sách mượn sách</h3>
          <p>{{ error }}</p>
          <!-- Nut thao tac: .btn -->
          <button class="btn btn--ghost state__btn" type="button" @click="loadData">
            Thử lại
          </button>
        </div>

        <!-- Khoi bo cuc: .state -->
        <div v-else-if="!borrows.length" class="state">
          <h3>Bạn chưa mượn cuốn sách nào</h3>
          <p>Khám phá kho sách và liên hệ thủ thư để bắt đầu mượn sách.</p>
          <RouterLink class="btn btn--primary state__btn" to="/books">
            Khám phá kho sách
          </RouterLink>
        </div>

        <!-- Khoi bo cuc: .borrow-list -->
        <div v-else class="borrow-list">
          <!-- Khoi thong tin -->
          <article
            v-for="item in borrows"
            :key="item.MaTheoDoi"
            class="borrow-card"
          >
            <!-- Khoi bo cuc: .borrow-card__main -->
            <div class="borrow-card__main">
              <span class="borrow-card__code">
                Phiếu #{{ item.MaTheoDoi }}
              </span>
              <span class="borrow-card__title">{{ item.TenSach }}</span>
            </div>

            <!-- Khoi bo cuc: .borrow-card__meta -->
            <div class="borrow-card__meta">
              <span>Ngày mượn</span>
              <strong>{{ formatDate(item.NgayMuon) }}</strong>
            </div>

            <!-- Khoi bo cuc: .borrow-card__meta -->
            <div class="borrow-card__meta">
              <span>Hạn trả</span>
              <strong>{{ formatDate(item.NgayHenTra) }}</strong>
            </div>

            <!-- Khoi bo cuc: .borrow-card__meta -->
            <div class="borrow-card__meta">
              <span>Ngày trả</span>
              <strong>{{ formatDate(item.NgayTra) }}</strong>
            </div>

            <!-- <div class="borrow-card__meta">
              <span>Giá sách</span>
              <strong>{{ formatPrice(item.DonGia) }}</strong>
            </div> -->

            <!-- Component: StatusPill -->
            <StatusPill :label="status(item).label" :tone="status(item).tone" />

            <!-- Nut thao tac -->
            <button
              v-if="!isStaff && canRenew(item)"
              class="btn btn--ghost"
              type="button"
              :disabled="actionId === item.MaTheoDoi"
              @click="requestRenew(item)"
            >
              {{ actionId === item.MaTheoDoi ? "Đang gửi..." : "Gia hạn" }}
            </button>
          </article>
        </div>

        <!-- Khu vuc noi dung: .page-section -->
        <section class="page-section"></section>
      </div>
    </main>

    <!-- Component: SiteFooter -->
    <SiteFooter />
  </div>
</template>