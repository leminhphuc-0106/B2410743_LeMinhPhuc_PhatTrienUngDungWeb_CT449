<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import BookCover from "../components/BookCover.vue";
import StatusPill from "../components/StatusPill.vue";
import { useAuth } from "../composables/useAuth";
import { bookApi, borrowApi, readerBookApi, reviewApi } from "../services/api.service.js";

const route = useRoute();
const { isAuthenticated, isStaff, user } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const book = ref(null);
const reviews = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const submittingBorrow = ref(false);
const submittingReview = ref(false);
const reviewForm = reactive({ SoSao: 5, NhanXet: "" });

const currency = new Intl.NumberFormat("vi-VN");

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const available = computed(() => Number(book.value?.SoQuyenConLai) || 0);

const description = computed(() => {
  if (!book.value) return "";

  const parts = [];
  if (book.value.TenTheLoai) parts.push(`thuộc thể loại ${book.value.TenTheLoai}`);
  if (book.value.TenNXB) parts.push(`do ${book.value.TenNXB} xuất bản`);
  if (book.value.NamXuatBan) parts.push(`năm ${book.value.NamXuatBan}`);

  return `Ấn phẩm ${parts.join(", ")}. Liên hệ quầy thủ thư để hoàn tất phiếu mượn và nhận sách.`;
});

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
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
      isStaff.value ? bookApi.findOne(route.params.id) : readerBookApi.findOne(route.params.id),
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

async function requestBorrow() {
  if (!user.value?.id || !book.value) return;

  notice.value = "";
  submittingBorrow.value = true;

  try {
    await borrowApi.request({
      MaDocGia: user.value.id,
      MaSach: book.value.MaSach,
    });
    notice.value =
      "Đã gửi yêu cầu mượn sách. Vui lòng chờ thư viện duyệt yêu cầu.";
  } catch (err) {
    notice.value = err.message;
  } finally {
    submittingBorrow.value = false;
  }
}

async function submitReview() {
  if (!user.value?.id || !book.value) return;

  notice.value = "";
  submittingReview.value = true;

  try {
    await reviewApi.create({
      MaSach: book.value.MaSach,
      SoSao: reviewForm.SoSao,
      NhanXet: reviewForm.NhanXet.trim(),
    });

    reviewForm.NhanXet = "";
    reviewForm.SoSao = 5;
    notice.value = "Cảm ơn bạn đã đánh giá cuốn sách này.";

    const reviewResponse = await reviewApi.findByBook(route.params.id);
    reviews.value = Array.isArray(reviewResponse.data) ? reviewResponse.data : [];
  } catch (err) {
    notice.value = err.message;
  } finally {
    submittingReview.value = false;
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
        <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
        <nav class="breadcrumb" aria-label="Đường dẫn">
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterLink to="/">Trang chủ</RouterLink>
          <span>/</span>
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterLink to="/books">Kho sách</RouterLink>
          <template v-if="book">
            <span>/</span>
            <span>{{ book.TenSach }}</span>
          </template>
        </nav>

        <!-- Khoi bo cuc: .loading-grid -->
        <div v-if="loading" class="loading-grid">
          <!-- Khoi bo cuc: .loading-card__cover -->
          <div class="loading-card__cover" style="width: 260px"></div>
        </div>

        <!-- Khoi bo cuc: .state -->
        <div v-else-if="error" class="state">
          <h3>Không tìm thấy cuốn sách này</h3>
          <p>{{ error }}</p>
          <RouterLink class="btn btn--ghost state__btn" to="/books">
            Về kho sách
          </RouterLink>
        </div>

        <template v-else-if="book">
          <!-- Khoi noi dung chinh hoac nhom thong tin chuc nang cua trang. -->
          <section class="book-detail">
            <!-- Khoi bo cuc: .book-detail__cover -->
            <div class="book-detail__cover">
              <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
              <BookCover :book="book" />
            </div>

            <!-- Khoi bo cuc -->
            <div>
              <span class="kicker">{{ book.TenTheLoai || "Sách" }}</span>
              <h1 class="book-detail__title">{{ book.TenSach }}</h1>
              <p class="book-detail__author">
                {{ book.TenTG || "Đang cập nhật tác giả" }}
              </p>

              <!-- Khoi bo cuc -->
              <div>
                <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
                <StatusPill
                  :label="available > 0 ? `Còn ${available} quyển` : 'Tạm hết sách'"
                  :tone="available > 0 ? 'success' : 'danger'"
                />
              </div>

              <p class="book-detail__desc">{{ description }}</p>
              <p class="book-detail__price">{{ formatPrice(book.DonGia) }}</p>

              <!-- Danh sach thong tin: .book-detail__meta -->
              <dl class="book-detail__meta">
                <!-- Khoi bo cuc -->
                <div>
                  <dt>Thể loại</dt>
                  <dd>{{ book.TenTheLoai || "—" }}</dd>
                </div>
                <!-- Khoi bo cuc -->
                <div>
                  <dt>Nhà xuất bản</dt>
                  <dd>{{ book.TenNXB || "—" }}</dd>
                </div>
                <!-- Khoi bo cuc -->
                <div>
                  <dt>Năm xuất bản</dt>
                  <dd>{{ book.NamXuatBan || "—" }}</dd>
                </div>
                <!-- Khoi bo cuc -->
                <div>
                  <dt>Số quyển còn lại</dt>
                  <dd>{{ available }}</dd>
                </div>
              </dl>

              <!-- Khoi bo cuc: .book-detail__actions -->
              <div class="book-detail__actions">
                <RouterLink
                  v-if="!isAuthenticated"
                  class="btn btn--primary"
                  :to="{ path: '/login', query: { redirect: route.fullPath } }"
                >
                  Đăng nhập để mượn
                </RouterLink>
                <!-- Nut thao tac -->
                <button
                  v-else-if="!isStaff"
                  class="btn btn--primary"
                  type="button"
                  :disabled="submittingBorrow || available < 1"
                  @click="requestBorrow"
                >
                  <span v-if="submittingBorrow" class="btn__spinner" aria-hidden="true"></span>
                  {{ available < 1 ? "Tạm hết sách" : submittingBorrow ? "Đang gửi..." : "Đăng ký mượn" }}
                </button>
                <RouterLink v-if="isAuthenticated" class="btn btn--ghost" to="/borrowed">
                  Xem tủ sách của tôi
                </RouterLink>
                <RouterLink class="btn btn--ghost" to="/books">
                  Tiếp tục khám phá
                </RouterLink>
              </div>

              <p v-if="notice" class="profile-notice" style="margin-top: 12px">
                {{ notice }}
              </p>
            </div>
          </section>

          <!-- Khoi noi dung chinh hoac nhom thong tin chuc nang cua trang. -->
          <section class="reviews">
            <!-- Khoi bo cuc: .reviews__head -->
            <div class="reviews__head">
              <h2>Đánh giá của bạn đọc</h2>
              <span>{{ reviews.length }} đánh giá</span>
            </div>

            <!-- Bieu mau nhap lieu -->
            <form
              v-if="isAuthenticated && !isStaff"
              class="review-form"
              @submit.prevent="submitReview"
            >
              <div class="review-form__head">
                <strong>Viết đánh giá của bạn</strong>
                <select
                  v-model.number="reviewForm.SoSao"
                  class="field__input review-form__rating"
                  aria-label="Số sao đánh giá"
                >
                  <option :value="5">5 sao</option>
                  <option :value="4">4 sao</option>
                  <option :value="3">3 sao</option>
                  <option :value="2">2 sao</option>
                  <option :value="1">1 sao</option>
                </select>
              </div>
              <textarea
                v-model="reviewForm.NhanXet"
                class="field__input review-form__text"
                rows="3"
                placeholder="Chia sẻ cảm nhận của bạn về cuốn sách…"
                aria-label="Nhận xét về cuốn sách"
              ></textarea>
              <button
                class="btn btn--primary review-form__submit"
                type="submit"
                :disabled="submittingReview"
              >
                {{ submittingReview ? "Đang gửi..." : "Gửi đánh giá" }}
              </button>
            </form>

            <!-- Khoi bo cuc: .review-list -->
            <div v-if="reviews.length" class="review-list">
              <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
              <article v-for="review in reviews" :key="review.MaDanhGia" class="review">
                <span class="review__avatar">
                  {{ reviewerName(review).charAt(0).toUpperCase() }}
                </span>
                <!-- Khoi bo cuc -->
                <div>
                  <!-- Khoi bo cuc: .review__top -->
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

            <!-- Khoi bo cuc: .state -->
            <div v-else class="state">
              <h3>Chưa có đánh giá nào</h3>
              <p>Hãy quay lại sau khi cuốn sách này có thêm cảm nhận từ bạn đọc.</p>
            </div>
          </section>
        </template>
      </div>
    </main>

    <!-- Component: SiteFooter -->
    <SiteFooter />
  </div>
</template>