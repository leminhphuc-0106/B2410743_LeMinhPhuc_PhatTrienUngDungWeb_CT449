<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BookCover from '../components/BookCover.vue'
import { bookApi, categoryApi } from '../../services/api.service'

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
    <header class="header">
      <div class="shell header__inner">
        <RouterLink class="brand" to="/">
          <span class="brand__mark">T</span>
          <span class="brand__text">
            Thư Viện Số
            <span>Library System</span>
          </span>
        </RouterLink>

        <nav class="nav" aria-label="Điều hướng chính">
          <a class="nav__link is-active" href="#top">Trang chủ</a>
          <a class="nav__link" href="#featured">Sách</a>
          <a class="nav__link" href="#categories">Danh mục</a>
          <a class="nav__link" href="#benefits">Tiện ích</a>
        </nav>

        <div class="header__actions">
          <RouterLink class="header__login" to="/login">Đăng nhập</RouterLink>
          <RouterLink class="btn btn--primary" to="/register">Đăng ký</RouterLink>
        </div>
      </div>
    </header>

    <main id="top" class="main">
      <div class="shell">
        <section class="hero" aria-label="Sách nổi bật">
          <div class="hero__visual">
            <span class="hero__tag">Sách nổi bật</span>
            <div v-if="heroBook" class="hero__cover">
              <BookCover :book="heroBook" />
            </div>
            <div v-else class="hero__cover hero__cover--empty">
              <span>T</span>
            </div>
          </div>

          <div class="hero__panel">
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
              <RouterLink class="btn btn--outline-light" to="/login">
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
            <article
              v-for="book in filteredBooks"
              :key="book.MaSach"
              class="book-card"
              role="button"
              tabindex="0"
              @click="openBook(book)"
              @keydown.enter="openBook(book)"
            >
              <div class="book-card__cover">
                <BookCover :book="book" />
              </div>
              <div class="book-card__body">
                <span class="book-card__cat">{{ book.TenTheLoai || 'Sách' }}</span>
                <h3 class="book-card__title">{{ book.TenSach }}</h3>
                <p class="book-card__author">{{ book.TenTG || 'Đang cập nhật' }}</p>
                <div class="book-card__foot">
                  <span>{{ formatPrice(book.DonGia) }}</span>
                  <span class="book-card__stock">
                    Còn {{ Number(book.SoQuyenConLai) || 0 }}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section id="benefits" class="section">
          <div class="section__head section__head--center">
            <span class="kicker">Tiện ích</span>
            <h2 class="section__title">Những tiện ích khi sử dụng thư viện trực tuyến</h2>
          </div>

          <div class="benefits">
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
              <RouterLink class="btn btn--light" to="/register">Đăng ký ngay</RouterLink>
              <RouterLink class="btn btn--outline-light" to="/login">Đăng nhập</RouterLink>
            </div>
          </div>
        </section>
      </div>
    </main>

    <footer class="footer">
      <div class="shell footer__inner">
        <RouterLink class="brand brand--footer" to="/">
          <span class="brand__mark">T</span>
          <span class="brand__text">
            Thư Viện Số
            <span>Library System</span>
          </span>
        </RouterLink>
        <p>Hệ thống quản lý và mượn sách trực tuyến.</p>
        <span class="footer__copy">© 2026 Thư Viện Số</span>
      </div>
    </footer>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="selectedBook" class="modal" @click.self="closeBook">
          <div class="modal__panel" role="dialog" aria-modal="true" :aria-label="selectedBook.TenSach">
            <button class="modal__close" type="button" aria-label="Đóng" @click="closeBook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>

            <div class="modal__cover">
              <BookCover :book="selectedBook" />
            </div>

            <div class="modal__body">
              <span class="kicker">{{ selectedBook.TenTheLoai || 'Sách' }}</span>
              <h2>{{ selectedBook.TenSach }}</h2>
              <p class="modal__author">{{ selectedBook.TenTG || 'Đang cập nhật' }}</p>

              <dl class="modal__meta">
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

              <div class="modal__actions">
                <RouterLink class="btn btn--primary" to="/login">Đăng nhập để mượn</RouterLink>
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

<style scoped>
.site {
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
}

.shell {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 28px;
}

/* Header */
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}

.header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 74px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  flex: none;
}

.brand__mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 20px;
  line-height: 1;
}

.brand__text {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.1;
}

.brand__text span {
  display: block;
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-mute);
}

.nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav__link {
  padding: 8px 14px;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: background-color 0.18s ease, color 0.18s ease;
}

.nav__link:hover {
  background: var(--paper-soft);
  color: var(--ink);
}

.nav__link.is-active {
  color: var(--ink);
  font-weight: 600;
}

.header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header__login {
  padding: 8px 12px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-soft);
  border-radius: 9px;
  transition: color 0.18s ease, background-color 0.18s ease;
}

.header__login:hover {
  color: var(--ink);
  background: var(--paper-soft);
}

.header__actions .btn {
  width: auto;
  height: 42px;
  padding: 0 20px;
  font-size: 13.5px;
  border-radius: 11px;
}

/* Main */
.main {
  padding: 28px 0 0;
}

/* Hero */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  min-height: 460px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--paper);
  box-shadow: var(--shadow-card);
}

.hero__visual {
  position: relative;
  display: grid;
  place-items: center;
  padding: 44px;
  background-color: var(--paper-soft);
  background-image: linear-gradient(
      to right,
      rgba(18, 20, 23, 0.05) 1px,
      transparent 1px
    ),
    linear-gradient(to bottom, rgba(18, 20, 23, 0.05) 1px, transparent 1px);
  background-size: 56px 56px;
  border-right: 1px solid var(--line);
}

.hero__tag {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 2;
  padding: 5px 11px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-soft);
}

.hero__cover {
  width: min(270px, 78%);
  aspect-ratio: 3 / 4.1;
  border-radius: 8px;
  box-shadow: 0 24px 60px -24px rgba(18, 20, 23, 0.6),
    0 6px 18px -8px rgba(18, 20, 23, 0.35);
  transform: rotate(-1.2deg);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero__cover:hover {
  transform: rotate(0deg) translateY(-4px);
}

.hero__cover--empty {
  display: grid;
  place-items: center;
  background: var(--ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 64px;
}

.hero__panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(30px, 4vw, 52px);
  background: #111315;
  color: #f4f2ec;
}

.hero__eyebrow {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(244, 242, 236, 0.55);
}

.hero__title {
  margin-top: 16px;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(2.1rem, 3.4vw, 3.1rem);
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: #fff;
  text-wrap: balance;
}

.hero__author {
  margin-top: 12px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(244, 242, 236, 0.72);
}

.hero__desc {
  margin-top: 16px;
  max-width: 46ch;
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(244, 242, 236, 0.6);
}

.hero__meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.hero__meta-item {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.hero__meta-item span {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(244, 242, 236, 0.45);
}

.hero__meta-item strong {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.hero__actions .btn {
  width: auto;
  height: 48px;
  padding: 0 22px;
  font-size: 13.5px;
  border-radius: 11px;
}

.hero__stats {
  display: flex;
  gap: 28px;
  margin-top: 26px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.hero__stats div {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.hero__stats strong {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 400;
  color: #fff;
}

.hero__stats span {
  font-size: 11.5px;
  color: rgba(244, 242, 236, 0.55);
}

/* Buttons on dark */
.btn--light {
  background: #f4f2ec;
  color: #111315;
  border-color: transparent;
}

.btn--light:hover:not(:disabled) {
  background: #fff;
  transform: translateY(-1px);
}

.btn--outline-light {
  background: transparent;
  border-color: rgba(255, 255, 255, 0.28);
  color: #f4f2ec;
}

.btn--outline-light:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.45);
}

/* Sections */
:global(html) {
  scroll-behavior: smooth;
}

.section {
  padding: 64px 0 0;
  scroll-margin-top: 92px;
}

.section__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 22px;
}

.section__head--center {
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 640px;
  margin: 0 auto 32px;
}

.kicker {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-mute);
}

.kicker--light {
  color: rgba(244, 242, 236, 0.5);
}

.section__title {
  margin-top: 8px;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(1.9rem, 2.8vw, 2.6rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.section__note {
  font-size: 12.5px;
  color: var(--ink-mute);
  padding-bottom: 6px;
}

/* Chips */
.chips {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}

.chips::-webkit-scrollbar {
  display: none;
}

.chip {
  flex: none;
  height: 38px;
  padding: 0 17px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: var(--paper);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: background-color 0.18s ease, color 0.18s ease,
    border-color 0.18s ease;
}

.chip:hover {
  border-color: var(--ink);
  color: var(--ink);
}

.chip.is-active {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

.chip--skeleton {
  width: 90px;
  background: var(--paper-soft);
  border-color: var(--line);
  animation: pulse 1.4s ease-in-out infinite;
}

/* Tools */
.section__head--tools {
  align-items: flex-end;
}

.tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 42px;
  padding: 0 14px;
  border: 1px solid var(--line-strong);
  border-radius: 11px;
  background: var(--paper);
  color: var(--ink-mute);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.search:focus-within {
  border-color: var(--ink);
  box-shadow: 0 0 0 3px rgba(18, 20, 23, 0.07);
}

.search input {
  width: 190px;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 13.5px;
  color: var(--ink);
}

.search input::placeholder {
  color: #adafb4;
}

.carousel-nav {
  display: flex;
  gap: 6px;
}

.carousel-nav button {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line-strong);
  border-radius: 11px;
  background: var(--paper);
  color: var(--ink);
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.carousel-nav button:hover {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

/* Book row */
.book-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 210px;
  gap: 20px;
  overflow-x: auto;
  padding: 4px 2px 14px;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent;
}

.book-row::-webkit-scrollbar {
  height: 6px;
}

.book-row::-webkit-scrollbar-thumb {
  background: var(--line-strong);
  border-radius: 999px;
}

.book-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  scroll-snap-align: start;
  cursor: pointer;
  outline: none;
}

.book-card__cover {
  aspect-ratio: 3 / 4.15;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--paper-soft);
  box-shadow: 0 1px 2px rgba(18, 20, 23, 0.04);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;
}

.book-card:hover .book-card__cover,
.book-card:focus-visible .book-card__cover {
  transform: translateY(-5px);
  box-shadow: 0 22px 44px -24px rgba(18, 20, 23, 0.5);
}

.book-card__body {
  padding: 14px 1px 0;
}

.book-card__cat {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-mute);
}

.book-card__title {
  margin-top: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-card__author {
  margin-top: 3px;
  font-size: 12px;
  color: var(--ink-mute);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  font-size: 11.5px;
  font-weight: 600;
}

.book-card__stock {
  color: var(--ink-mute);
  font-weight: 500;
}

/* Skeleton */
.book-card--skeleton {
  cursor: default;
}

.book-card--skeleton .book-card__cover {
  border: 0;
  animation: pulse 1.4s ease-in-out infinite;
}

.skeleton-line {
  height: 11px;
  margin-top: 10px;
  border-radius: 999px;
  background: var(--paper-mute);
  animation: pulse 1.4s ease-in-out infinite;
}

.skeleton-line--short {
  width: 62%;
}

/* State */
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 48px 24px;
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--paper-soft);
}

.state__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: var(--paper);
  border: 1px solid var(--line);
  color: var(--ink-soft);
}

.state h3 {
  font-size: 16px;
  font-weight: 600;
}

.state p {
  margin-top: 6px;
  font-size: 13px;
  color: var(--ink-mute);
}

.state__btn {
  width: auto;
  height: 42px;
  margin-top: 18px;
  padding: 0 20px;
  font-size: 13px;
}

/* Benefits */
.benefits {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.benefit {
  padding: 26px 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--paper);
  transition: border-color 0.22s ease, transform 0.22s ease,
    box-shadow 0.22s ease;
}

.benefit:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: 0 20px 40px -30px rgba(18, 20, 23, 0.45);
}

.benefit__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--paper-soft);
  border: 1px solid var(--line);
  color: var(--ink);
}

.benefit h3 {
  margin-top: 16px;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.benefit p {
  margin-top: 7px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink-mute);
}

/* CTA */
.cta {
  margin: 64px 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #111315;
  background-image: radial-gradient(
      circle at 82% 18%,
      rgba(255, 255, 255, 0.1),
      transparent 42%
    ),
    linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: auto, 64px 64px, 64px 64px;
  color: #f4f2ec;
}

.cta__inner {
  max-width: 640px;
  padding: clamp(36px, 5vw, 64px);
}

.cta h2 {
  margin-top: 14px;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(2rem, 3.2vw, 3rem);
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: #fff;
}

.cta p {
  margin-top: 16px;
  max-width: 46ch;
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(244, 242, 236, 0.62);
}

.cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}

.cta__actions .btn {
  width: auto;
  height: 48px;
  padding: 0 24px;
  font-size: 13.5px;
  border-radius: 11px;
}

/* Footer */
.footer {
  border-top: 1px solid var(--line);
  background: var(--paper);
}

.footer__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-top: 26px;
  padding-bottom: 26px;
  flex-wrap: wrap;
}

.footer__inner p {
  font-size: 12.5px;
  color: var(--ink-mute);
}

.footer__copy {
  font-size: 12px;
  color: var(--ink-mute);
}

/* Modal */
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(12, 13, 15, 0.55);
  backdrop-filter: blur(4px);
}

.modal__panel {
  position: relative;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 32px;
  width: 100%;
  max-width: 760px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 32px;
  border-radius: var(--radius-lg);
  background: var(--paper);
  box-shadow: 0 40px 100px -40px rgba(0, 0, 0, 0.7);
}

.modal__close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--paper);
  color: var(--ink-soft);
  transition: background-color 0.18s ease, color 0.18s ease;
}

.modal__close:hover {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

.modal__cover {
  aspect-ratio: 3 / 4.15;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 24px 50px -24px rgba(18, 20, 23, 0.55);
}

.modal__body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: 18px;
}

.modal__body h2 {
  margin-top: 10px;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(1.8rem, 2.6vw, 2.4rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.modal__author {
  margin-top: 8px;
  font-size: 14px;
  color: var(--ink-mute);
}

.modal__meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 20px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.modal__meta dt {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-mute);
}

.modal__meta dd {
  margin: 3px 0 0;
  font-size: 13.5px;
  font-weight: 600;
}

.modal__actions {
  display: flex;
  gap: 10px;
  margin-top: 26px;
}

.modal__actions .btn {
  width: auto;
  height: 46px;
  padding: 0 20px;
  font-size: 13px;
  border-radius: 11px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .modal__panel,
.modal-leave-active .modal__panel {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__panel,
.modal-leave-to .modal__panel {
  transform: translateY(14px) scale(0.98);
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .nav {
    display: none;
  }

  .benefits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .hero__visual {
    min-height: 320px;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .hero__cover {
    width: min(200px, 60%);
    transform: rotate(-1deg);
  }

  .section__head--tools {
    flex-direction: column;
    align-items: flex-start;
  }

  .tools {
    width: 100%;
    justify-content: space-between;
  }

  .search input {
    width: 100%;
  }

  .search {
    flex: 1;
  }

  .modal__panel {
    grid-template-columns: 1fr;
    gap: 22px;
    padding: 26px;
  }

  .modal__cover {
    width: min(200px, 55%);
    margin: 0 auto;
  }

  .modal__body {
    padding-right: 0;
  }
}

@media (max-width: 620px) {
  .shell {
    padding: 0 18px;
  }

  .header__inner {
    height: 66px;
  }

  .brand__text {
    font-size: 14px;
  }

  .header__login {
    display: none;
  }

  .hero__panel {
    padding: 28px 22px;
  }

  .hero__meta {
    grid-template-columns: 1fr 1fr;
  }

  .hero__stats {
    gap: 18px;
    flex-wrap: wrap;
  }

  .book-row {
    grid-auto-columns: minmax(170px, 1fr);
  }

  .benefits {
    grid-template-columns: 1fr;
  }

  .section {
    padding-top: 48px;
  }

  .cta {
    margin: 48px 0;
  }

  .modal {
    padding: 14px;
  }

  .modal__panel {
    padding: 22px;
  }
}
</style>
