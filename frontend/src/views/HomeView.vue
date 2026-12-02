<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BookCover from '../components/BookCover.vue'
import BookCard from '../components/BookCard.vue'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import { useAuth } from '../composables/useAuth.js'
import { bookApi, categoryApi } from '../services/api.service.js'

const { isAuthenticated } = useAuth()

const books = ref([])
const categories = ref([])
const loading = ref(true)
const error = ref('')
const activeCategory = ref('')
const search = ref('')
const selectedBook = ref(null)
const carousel = ref(null)

// Lấy cuốn sách đầu tiên để làm nội dung giới thiệu trang chủ.
const heroBook = computed(() => books.value[0] || null)

// Tính tổng số quyển sách còn lại trong kho.
const availableBooks = computed(() =>
  books.value.reduce(
    (total, book) => total + (Number(book.SoQuyenConLai) || 0),
    0
  )
)

// Lọc danh sách sách theo thể loại và từ khóa tìm kiếm.
const filteredBooks = computed(() => {
  const query = search.value.trim().toLowerCase()

  return books.value.filter((book) => {
    const matchCategory =
      !activeCategory.value ||
      String(book.MaTheLoai) === String(activeCategory.value)

    const matchSearch =
      !query ||
      [book.TenSach, book.TenTG, book.TenTheLoai, book.TenNXB]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))

    return matchCategory && matchSearch
  })
})

// Tạo mô tả ngắn gọn dựa trên thông tin cuốn sách nổi bật.
const heroDescription = computed(() => {
  if (!heroBook.value) {
    return 'Tra cứu kho sách, theo dõi phiếu mượn và khám phá những đầu sách mới mỗi ngày tại thư viện số.'
  }

  const { TenTheLoai, TenNXB, NamXuatBan } = heroBook.value
  const parts = []

  if (TenTheLoai) parts.push(`thuộc thể loại ${TenTheLoai}`)
  if (TenNXB) parts.push(`do ${TenNXB} xuất bản`)
  if (NamXuatBan) parts.push(`năm ${NamXuatBan}`)

  return `Một ấn phẩm ${parts.join(', ')}. Khám phá nội dung và đăng nhập để mượn sách tại thư viện.`
})

const currency = new Intl.NumberFormat('vi-VN')

// Định dạng giá tiền thành chuỗi tiền tệ tiếng Việt.
function formatPrice(value) {
  const price = Number(value)
  return Number.isFinite(price) && price > 0
    ? `${currency.format(price)}₫`
    : 'Miễn phí'
}

// Cuộn khu vực sách nổi bật theo hướng được chỉ định.
function scrollFeatured(direction) {
  carousel.value?.scrollBy({ left: direction * 460, behavior: 'smooth' })
}

// Mở hộp thông tin chi tiết của cuốn sách được chọn.
function openBook(book) {
  selectedBook.value = book
}

// Đặt lại bộ lọc tìm kiếm và thể loại về trạng thái ban đầu.
function resetFilters() {
  search.value = ''
  activeCategory.value = ''
}

// Đóng hộp thông tin chi tiết cuốn sách.
function closeBook() {
  selectedBook.value = null
}

// Đóng hộp chi tiết khi người dùng nhấn phím Escape.
function onKeydown(event) {
  if (event.key === 'Escape') closeBook()
}

// Tải đồng thời danh sách sách và danh sách thể loại.
async function loadData() {
  loading.value = true
  error.value = ''

  try {
    const [bookResponse, categoryResponse] = await Promise.all([
      bookApi.findAll(),
      categoryApi.findAll(),
    ])

    books.value = Array.isArray(bookResponse.data) ? bookResponse.data : []
    categories.value = Array.isArray(categoryResponse.data)
      ? categoryResponse.data
      : []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Khóa cuộn trang khi hộp thông tin sách đang mở.
watch(selectedBook, (book) => {
  document.body.style.overflow = book ? 'hidden' : ''
})

// Tải dữ liệu và đăng ký sự kiện bàn phím sau khi trang được gắn.
onMounted(() => {
  loadData()
  window.addEventListener('keydown', onKeydown)
})

// Gỡ sự kiện bàn phím và khôi phục cuộn trang khi rời khỏi trang.
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="site">
    <SiteHeader />

    <main id="top" class="main">
      <div class="shell">
        <section class="hero row g-0" aria-label="Sách nổi bật">
          <div class="col-12 col-lg-5 hero__visual">
            <span class="hero__tag">Sách nổi bật</span>
            <div v-if="heroBook" class="hero__cover">
              <BookCover :book="heroBook" />
            </div>
            <div v-else class="hero__cover hero__cover--empty">
              <span>T</span>
            </div>
          </div>

          <div class="col-12 col-lg-7 hero__panel">
            <span class="hero__eyebrow">Thư viện số · Bộ sưu tập</span>

            <template v-if="heroBook">
              <h1 class="hero__title">{{ heroBook.TenSach }}</h1>
              <p class="hero__author">
                {{ heroBook.TenTG || 'Đang cập nhật tác giả' }}
              </p>
              <p class="hero__desc">{{ heroDescription }}</p>

              <div class="hero__meta">
                <div class="hero__meta-item">
                  <span>Thể loại</span>
                  <strong>{{ heroBook.TenTheLoai || '—' }}</strong>
                </div>
                <div class="hero__meta-item">
                  <span>Nhà xuất bản</span>
                  <strong>{{ heroBook.TenNXB || '—' }}</strong>
                </div>
                <div class="hero__meta-item">
                  <span>Năm xuất bản</span>
                  <strong>{{ heroBook.NamXuatBan || '—' }}</strong>
                </div>
              </div>
            </template>

            <template v-else>
              <h1 class="hero__title">Khám phá thế giới<br />qua từng trang sách</h1>
              <p class="hero__desc">
                Tra cứu kho sách, theo dõi phiếu mượn và khám phá những đầu sách
                mới mỗi ngày tại thư viện số.
              </p>
            </template>

            <div class="hero__actions">
              <a class="btn btn--light" href="#featured">Khám phá sách</a>
              <RouterLink
                v-if="isAuthenticated"
                class="btn btn--outline-light"
                to="/profile"
              >
                Hồ sơ của tôi
              </RouterLink>
              <RouterLink v-else class="btn btn--outline-light" to="/login">
                Đăng nhập để mượn
              </RouterLink>
            </div>

            <div class="hero__stats">
              <div>
                <strong>{{ books.length }}</strong>
                <span>đầu sách</span>
              </div>
              <div>
                <strong>{{ categories.length }}</strong>
                <span>thể loại</span>
              </div>
              <div>
                <strong>{{ availableBooks }}</strong>
                <span>bản sẵn có</span>
              </div>
            </div>
          </div>
        </section>

        <section id="categories" class="section">
          <div class="section__head">
            <div>
              <span class="kicker">Danh mục</span>
              <h2 class="section__title">Khám phá danh mục</h2>
            </div>
            <span class="section__note">{{ categories.length }} thể loại</span>
          </div>

          <div class="chips">
            <button
              class="chip"
              :class="{ 'is-active': activeCategory === '' }"
              type="button"
              @click="activeCategory = ''"
            >
              Tất cả
            </button>
            <button
              v-for="category in categories"
              :key="category.MaTheLoai"
              class="chip"
              :class="{ 'is-active': String(activeCategory) === String(category.MaTheLoai) }"
              type="button"
              @click="activeCategory = category.MaTheLoai"
            >
              {{ category.TenTheLoai }}
            </button>
            <span v-if="loading" class="chip chip--skeleton"></span>
          </div>
        </section>

        <section id="featured" class="section">
          <div class="section__head section__head--tools">
            <div>
              <span class="kicker">Bộ sưu tập</span>
              <h2 class="section__title">Sách nổi bật</h2>
            </div>

            <div class="tools">
              <label class="search">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.2-3.2" />
                </svg>
                <input
                  v-model="search"
                  type="search"
                  placeholder="Tìm sách, tác giả…"
                  aria-label="Tìm sách, tác giả"
                />
              </label>

              <div class="carousel-nav">
                <button type="button" aria-label="Sách trước" @click="scrollFeatured(-1)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                </button>
                <button type="button" aria-label="Sách tiếp theo" @click="scrollFeatured(1)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div v-if="loading" class="book-row">
            <div v-for="n in 5" :key="n" class="book-card book-card--skeleton">
              <div class="book-card__cover"></div>
              <div class="skeleton-line"></div>
              <div class="skeleton-line skeleton-line--short"></div>
            </div>
          </div>

          <div v-else-if="error" class="state">
            <span class="state__icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5" />
                <path d="M12 16h.01" />
              </svg>
            </span>
            <h3>Không tải được dữ liệu sách</h3>
            <p>{{ error }}</p>
            <button class="btn btn--ghost state__btn" type="button" @click="loadData">
              Thử lại
            </button>
          </div>

          <div v-else-if="!filteredBooks.length" class="state">
            <h3>Không tìm thấy sách phù hợp</h3>
            <p>Thử từ khoá khác hoặc chọn một danh mục khác.</p>
            <button
              class="btn btn--ghost state__btn"
              type="button"
              @click="resetFilters"
            >
              Xoá bộ lọc
            </button>
          </div>

          <div v-else ref="carousel" class="book-row">
            <BookCard
              v-for="book in filteredBooks"
              :key="book.MaSach"
              :book="book"
              @open="openBook"
            />
          </div>
        </section>

        <section id="benefits" class="section">
          <div class="section__head section__head--center">
            <span class="kicker">Tiện ích</span>
            <h2 class="section__title">Những tiện ích khi sử dụng thư viện trực tuyến</h2>
          </div>

          <div class="benefits row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
            <article class="benefit">
              <span class="benefit__icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v14H5.5A2.5 2.5 0 0 0 3 21.5v-14Z" />
                  <path d="M3 19A2.5 2.5 0 0 1 5.5 16.5H19" />
                </svg>
              </span>
              <h3>Mượn sách trực tuyến</h3>
              <p>Đăng ký và đặt mượn sách mọi lúc, không cần đến quầy thủ tục.</p>
            </article>

            <article class="benefit">
              <span class="benefit__icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
                  <path d="M8 7h8M8 11h8M8 15h5" />
                </svg>
              </span>
              <h3>Kho sách phong phú</h3>
              <p>Nhiều thể loại từ văn học, thiếu nhi đến công nghệ thông tin.</p>
            </article>

            <article class="benefit">
              <span class="benefit__icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7.5V12l3 2" />
                </svg>
              </span>
              <h3>Quản lý rõ ràng</h3>
              <p>Theo dõi phiếu mượn, hạn trả và lịch sử đọc ngay trên tài khoản.</p>
            </article>

            <article class="benefit">
              <span class="benefit__icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="9" cy="8" r="3.2" />
                  <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
                  <path d="M16 5.2a3 3 0 0 1 0 5.6" />
                  <path d="M17.5 14.2a5.5 5.5 0 0 1 3 4.8" />
                </svg>
              </span>
              <h3>Cộng đồng yêu sách</h3>
              <p>Chia sẻ cảm nhận và khám phá những đầu sách được yêu thích.</p>
            </article>
          </div>
        </section>

        <section class="cta">
          <div class="cta__inner">
            <span class="kicker kicker--light">Bắt đầu ngay</span>
            <h2>Bắt đầu hành trình<br />đọc sách của bạn</h2>
            <p>
              Tạo tài khoản để mượn sách trực tuyến, theo dõi phiếu mượn và kết
              nối với cộng đồng yêu sách.
            </p>
            <div class="cta__actions">
              <template v-if="isAuthenticated">
                <RouterLink class="btn btn--light" to="/profile">
                  Hồ sơ của tôi
                </RouterLink>
                <RouterLink class="btn btn--outline-light" to="/books">
                  Khám phá kho sách
                </RouterLink>
              </template>
              <template v-else>
                <RouterLink class="btn btn--light" to="/register">
                  Đăng ký ngay
                </RouterLink>
                <RouterLink class="btn btn--outline-light" to="/login">
                  Đăng nhập
                </RouterLink>
              </template>
            </div>
          </div>
        </section>
      </div>
    </main>

    <SiteFooter />

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="selectedBook" class="book-modal" @click.self="closeBook">
          <div class="book-modal__panel" role="dialog" aria-modal="true" :aria-label="selectedBook.TenSach">
            <button class="book-modal__close" type="button" aria-label="Đóng" @click="closeBook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>

            <div class="book-modal__cover">
              <BookCover :book="selectedBook" />
            </div>

            <div class="book-modal__body">
              <span class="kicker">{{ selectedBook.TenTheLoai || 'Sách' }}</span>
              <h2>{{ selectedBook.TenSach }}</h2>
              <p class="book-modal__author">{{ selectedBook.TenTG || 'Đang cập nhật' }}</p>

              <dl class="book-modal__meta">
                <div>
                  <dt>Nhà xuất bản</dt>
                  <dd>{{ selectedBook.TenNXB || '—' }}</dd>
                </div>
                <div>
                  <dt>Năm xuất bản</dt>
                  <dd>{{ selectedBook.NamXuatBan || '—' }}</dd>
                </div>
                <div>
                  <dt>Giá sách</dt>
                  <dd>{{ formatPrice(selectedBook.DonGia) }}</dd>
                </div>
                <div>
                  <dt>Còn lại</dt>
                  <dd>{{ Number(selectedBook.SoQuyenConLai) || 0 }} quyển</dd>
                </div>
              </dl>

              <div class="book-modal__actions">
                <RouterLink
                  v-if="isAuthenticated"
                  class="btn btn--primary"
                  :to="`/books/${selectedBook.MaSach}`"
                >
                  Xem chi tiết sách
                </RouterLink>
                <RouterLink v-else class="btn btn--primary" to="/login">
                  Đăng nhập để mượn
                </RouterLink>
                <button class="btn btn--ghost" type="button" @click="closeBook">
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
