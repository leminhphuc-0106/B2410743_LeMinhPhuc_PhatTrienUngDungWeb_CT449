<script setup>
import { computed, onMounted, ref } from "vue";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import PageHeader from "../components/PageHeader.vue";
import StatusPill from "../components/StatusPill.vue";
import { useAuth } from "../composables/useAuth";
import { borrowApi } from "../services/api.service.js";

const { user, isStaff } = useAuth();

const borrows = ref([]);
const loading = ref(true);
const error = ref("");

const borrowedCount = computed(
  () => borrows.value.filter((item) => !item.NgayTra).length
);
const returnedCount = computed(
  () => borrows.value.filter((item) => item.NgayTra).length
);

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
  if (item.NgayTra) {
    return { label: "Đã trả", tone: "success" };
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

onMounted(loadData);
</script>

<template>
  <div class="site">
    <SiteHeader />

    <main class="main page__main">
      <div class="shell">
        <PageHeader
          eyebrow="Tủ sách cá nhân"
          :title="isStaff ? 'Phiếu mượn của thư viện' : 'Sách đã mượn'"
          description="Theo dõi các phiếu mượn, ngày nhận sách và trạng thái trả sách của bạn."
        >
          <template #actions>
            <button
              class="btn btn--primary"
              type="button"
              :disabled="loading"
              @click="loadData"
            >
              Làm mới
            </button>
            <RouterLink class="btn btn--ghost" to="/books">
              Tìm sách mới
            </RouterLink>
          </template>
        </PageHeader>

        <div class="borrow-summary">
          <article class="stat-card">
            <span>Tổng phiếu</span>
            <strong>{{ borrows.length }}</strong>
          </article>
          <article class="stat-card">
            <span>Đang mượn</span>
            <strong>{{ borrowedCount }}</strong>
          </article>
          <article class="stat-card">
            <span>Đã trả</span>
            <strong>{{ returnedCount }}</strong>
          </article>
        </div>

        <div v-if="loading" class="loading-grid">
          <div v-for="n in 3" :key="n" class="loading-card">
            <div class="loading-card__cover" style="aspect-ratio: 4 / 0.8"></div>
            <div class="loading-card__line"></div>
          </div>
        </div>

        <div v-else-if="error" class="state">
          <h3>Không tải được danh sách mượn sách</h3>
          <p>{{ error }}</p>
          <button class="btn btn--ghost state__btn" type="button" @click="loadData">
            Thử lại
          </button>
        </div>

        <div v-else-if="!borrows.length" class="state">
          <h3>Bạn chưa mượn cuốn sách nào</h3>
          <p>Khám phá kho sách và liên hệ thủ thư để bắt đầu mượn sách.</p>
          <RouterLink class="btn btn--primary state__btn" to="/books">
            Khám phá kho sách
          </RouterLink>
        </div>

        <div v-else class="borrow-list">
          <article
            v-for="item in borrows"
            :key="item.MaTheoDoi"
            class="borrow-card"
          >
            <div class="borrow-card__main">
              <span class="borrow-card__code">
                Phiếu #{{ item.MaTheoDoi }}
              </span>
              <span class="borrow-card__title">{{ item.TenSach }}</span>
            </div>

            <div class="borrow-card__meta">
              <span>Ngày mượn</span>
              <strong>{{ formatDate(item.NgayMuon) }}</strong>
            </div>

            <div class="borrow-card__meta">
              <span>Ngày trả</span>
              <strong>{{ formatDate(item.NgayTra) }}</strong>
            </div>

            <div class="borrow-card__meta">
              <span>Giá sách</span>
              <strong>{{ formatPrice(item.DonGia) }}</strong>
            </div>

            <StatusPill :label="status(item).label" :tone="status(item).tone" />
          </article>
        </div>

        <section class="page-section"></section>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
