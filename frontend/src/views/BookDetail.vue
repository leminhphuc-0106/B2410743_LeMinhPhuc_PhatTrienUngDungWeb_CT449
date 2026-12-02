<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import BookCover from "../components/BookCover.vue";
import StatusPill from "../components/StatusPill.vue";
import { useAuth } from "../composables/useAuth";
import { bookApi, reviewApi } from "../services/api.service.js";

const route = useRoute();
const { isAuthenticated } = useAuth();

const book = ref(null);
const reviews = ref([]);
const loading = ref(true);
const error = ref("");

const currency = new Intl.NumberFormat("vi-VN");

const available = computed(() => Number(book.value?.SoQuyenConLai) || 0);

const description = computed(() => {
  if (!book.value) return "";

  const parts = [];
  if (book.value.TenTheLoai) parts.push(`thuộc thể loại ${book.value.TenTheLoai}`);
  if (book.value.TenNXB) parts.push(`do ${book.value.TenNXB} xuất bản`);
  if (book.value.NamXuatBan) parts.push(`năm ${book.value.NamXuatBan}`);

  return `Ấn phẩm ${parts.join(", ")}. Liên hệ quầy thủ thư để hoàn tất phiếu mượn và nhận sách.`;
});

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0
    ? `${currency.format(price)}₫`
    : "Miễn phí";
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("vi-VN") : "—";
}

function reviewerName(review) {
  return (
    [review.HoLot, review.Ten].filter(Boolean).join(" ") ||
    review.Email ||
    "Ẩn danh"
  );
}

function stars(value) {
  const count = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const [bookResponse, reviewResponse] = await Promise.allSettled([
      bookApi.findOne(route.params.id),
      reviewApi.findByBook(route.params.id),
    ]);

    if (bookResponse.status === "rejected") {
      throw bookResponse.reason;
    }

    book.value = bookResponse.value.data;
    reviews.value =
      reviewResponse.status === "fulfilled" &&
      Array.isArray(reviewResponse.value.data)
        ? reviewResponse.value.data
        : [];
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
        <nav class="breadcrumb" aria-label="Đường dẫn">
          <RouterLink to="/">Trang chủ</RouterLink>
          <span>/</span>
          <RouterLink to="/books">Kho sách</RouterLink>
          <template v-if="book">
            <span>/</span>
            <span>{{ book.TenSach }}</span>
          </template>
        </nav>

        <div v-if="loading" class="loading-grid">
          <div class="loading-card__cover" style="width: 260px"></div>
        </div>

        <div v-else-if="error" class="state">
          <h3>Không tìm thấy cuốn sách này</h3>
          <p>{{ error }}</p>
          <RouterLink class="btn btn--ghost state__btn" to="/books">
            Về kho sách
          </RouterLink>
        </div>

        <template v-else-if="book">
          <section class="book-detail">
            <div class="book-detail__cover">
              <BookCover :book="book" />
            </div>

            <div>
              <span class="kicker">{{ book.TenTheLoai || "Sách" }}</span>
              <h1 class="book-detail__title">{{ book.TenSach }}</h1>
              <p class="book-detail__author">
                {{ book.TenTG || "Đang cập nhật tác giả" }}
              </p>

              <div>
                <StatusPill
                  :label="available > 0 ? `Còn ${available} quyển` : 'Tạm hết sách'"
                  :tone="available > 0 ? 'success' : 'danger'"
                />
              </div>

              <p class="book-detail__desc">{{ description }}</p>
              <p class="book-detail__price">{{ formatPrice(book.DonGia) }}</p>

              <dl class="book-detail__meta">
                <div>
                  <dt>Thể loại</dt>
                  <dd>{{ book.TenTheLoai || "—" }}</dd>
                </div>
                <div>
                  <dt>Nhà xuất bản</dt>
                  <dd>{{ book.TenNXB || "—" }}</dd>
                </div>
                <div>
                  <dt>Năm xuất bản</dt>
                  <dd>{{ book.NamXuatBan || "—" }}</dd>
                </div>
                <div>
                  <dt>Số quyển còn lại</dt>
                  <dd>{{ available }}</dd>
                </div>
              </dl>

              <div class="book-detail__actions">
                <RouterLink
                  v-if="!isAuthenticated"
                  class="btn btn--primary"
                  :to="{ path: '/login', query: { redirect: route.fullPath } }"
                >
                  Đăng nhập để mượn
                </RouterLink>
                <RouterLink v-else class="btn btn--primary" to="/borrowed">
                  Xem tủ sách của tôi
                </RouterLink>
                <RouterLink class="btn btn--ghost" to="/books">
                  Tiếp tục khám phá
                </RouterLink>
              </div>
            </div>
          </section>

          <section class="reviews">
            <div class="reviews__head">
              <h2>Đánh giá của bạn đọc</h2>
              <span>{{ reviews.length }} đánh giá</span>
            </div>

            <div v-if="reviews.length" class="review-list">
              <article v-for="review in reviews" :key="review.MaDanhGia" class="review">
                <span class="review__avatar">
                  {{ reviewerName(review).charAt(0).toUpperCase() }}
                </span>
                <div>
                  <div class="review__top">
                    <span class="review__name">{{ reviewerName(review) }}</span>
                    <span class="stars">{{ stars(review.SoSao) }}</span>
                    <span class="review__date">
                      {{ formatDate(review.NgayDanhGia) }}
                    </span>
                  </div>
                  <p class="review__text">
                    {{ review.NhanXet || "Bạn đọc chưa để lại nhận xét." }}
                  </p>
                </div>
              </article>
            </div>

            <div v-else class="state">
              <h3>Chưa có đánh giá nào</h3>
              <p>Hãy quay lại sau khi cuốn sách này có thêm cảm nhận từ bạn đọc.</p>
            </div>
          </section>
        </template>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
