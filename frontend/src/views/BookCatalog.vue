<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import PageHeader from "../components/PageHeader.vue";
import BookCard from "../components/BookCard.vue";
import { bookApi, categoryApi, readerBookApi } from "../services/api.service.js";
import { useAuth } from "../composables/useAuth";

const router = useRouter();
const { isStaff } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const books = ref([]);
const categories = ref([]);
const loading = ref(true);
const error = ref("");
const search = ref("");
const activeCategory = ref("");

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const filteredBooks = computed(() => {
  const query = search.value.trim().toLowerCase();

  return books.value.filter((book) => {
    const matchCategory =
      !activeCategory.value ||
      String(book.MaTheLoai) === String(activeCategory.value);

    const matchSearch =
      !query ||
      [book.TenSach, book.TenTG, book.TenTheLoai, book.TenNXB]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));

    return matchCategory && matchSearch;
  });
});

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function openBook(book) {
  router.push(`/books/${book.MaSach}`);
}

function resetFilters() {
  search.value = "";
  activeCategory.value = "";
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const [bookResponse, categoryResponse] = await Promise.all([
      isStaff.value ? bookApi.findAll() : readerBookApi.findAll(),
      categoryApi.findAll(),
    ]);

    books.value = Array.isArray(bookResponse.data) ? bookResponse.data : [];
    categories.value = Array.isArray(categoryResponse.data)
      ? categoryResponse.data
      : [];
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
          eyebrow="Bộ sưu tập"
          title="Kho sách của thư viện"
          description="Tra cứu toàn bộ đầu sách hiện có, lọc theo thể loại và mở từng cuốn để xem thông tin chi tiết."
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
          </template>
        </PageHeader>

        <!-- Khu vuc noi dung: .section -->
        <section class="section section--compact">
          <!-- Khoi bo cuc: .chips -->
          <div class="chips">
            <!-- Nut thao tac -->
            <button
              class="chip"
              :class="{ 'is-active': activeCategory === '' }"
              type="button"
              @click="activeCategory = ''"
            >
              Tất cả
            </button>
            <!-- Nut thao tac -->
            <button
              v-for="category in categories"
              :key="category.MaTheLoai"
              class="chip"
              :class="{
                'is-active':
                  String(activeCategory) === String(category.MaTheLoai),
              }"
              type="button"
              @click="activeCategory = category.MaTheLoai"
            >
              {{ category.TenTheLoai }}
            </button>
          </div>
        </section>

        <!-- Khoi bo cuc: .catalog-toolbar -->
        <div class="catalog-toolbar">
          <!-- Truong du lieu: .catalog-search -->
          <label class="catalog-search">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.2-3.2" />
            </svg>
            <input
              v-model="search"
              type="search"
              placeholder="Tìm sách, tác giả, nhà xuất bản…"
              aria-label="Tìm sách, tác giả"
            />
          </label>

          <span class="catalog-count">
            Hiển thị <strong>{{ filteredBooks.length }}</strong> / {{ books.length }} đầu sách
          </span>
        </div>

        <!-- Khoi bo cuc: .loading-grid -->
        <div v-if="loading" class="loading-grid">
          <!-- Khoi bo cuc: .loading-card -->
          <div v-for="n in 8" :key="n" class="loading-card">
            <!-- Khoi bo cuc: .loading-card__cover -->
            <div class="loading-card__cover"></div>
            <!-- Khoi bo cuc: .loading-card__line -->
            <div class="loading-card__line"></div>
            <!-- Khoi bo cuc: .loading-card__line -->
            <div class="loading-card__line loading-card__line--short"></div>
          </div>
        </div>

        <!-- Khoi bo cuc: .state -->
        <div v-else-if="error" class="state">
          <h3>Không tải được dữ liệu sách</h3>
          <p>{{ error }}</p>
          <!-- Nut thao tac: .btn -->
          <button class="btn btn--ghost state__btn" type="button" @click="loadData">
            Thử lại
          </button>
        </div>

        <!-- Khoi bo cuc: .state -->
        <div v-else-if="!filteredBooks.length" class="state">
          <h3>Không tìm thấy sách phù hợp</h3>
          <p>Thử từ khoá khác hoặc chọn một danh mục khác.</p>
          <!-- Nut thao tac: .btn -->
          <button class="btn btn--ghost state__btn" type="button" @click="resetFilters">
            Xoá bộ lọc
          </button>
        </div>

        <!-- Khoi bo cuc: .book-grid -->
        <div v-else class="book-grid">
          <!-- Component: BookCard -->
          <BookCard
            v-for="book in filteredBooks"
            :key="book.MaSach"
            :book="book"
            @open="openBook"
          />
        </div>

        <!-- Khu vuc noi dung: .page-section -->
        <section class="page-section"></section>
      </div>
    </main>

    <!-- Component: SiteFooter -->
    <SiteFooter />
  </div>
</template>