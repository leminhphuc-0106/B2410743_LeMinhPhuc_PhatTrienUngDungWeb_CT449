<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import PageHeader from "../components/PageHeader.vue";
import BookCard from "../components/BookCard.vue";
import { bookApi, categoryApi } from "../services/api.service.js";

const router = useRouter();

const books = ref([]);
const categories = ref([]);
const loading = ref(true);
const error = ref("");
const search = ref("");
const activeCategory = ref("");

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
      bookApi.findAll(),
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

onMounted(loadData);
</script>

<template>
  <div class="site">
    <SiteHeader />

    <main class="main page__main">
      <div class="shell">
        <PageHeader
          eyebrow="Bộ sưu tập"
          title="Kho sách của thư viện"
          description="Tra cứu toàn bộ đầu sách hiện có, lọc theo thể loại và mở từng cuốn để xem thông tin chi tiết."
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
          </template>
        </PageHeader>

        <section class="section section--compact">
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

        <div class="catalog-toolbar">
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

        <div v-if="loading" class="loading-grid">
          <div v-for="n in 8" :key="n" class="loading-card">
            <div class="loading-card__cover"></div>
            <div class="loading-card__line"></div>
            <div class="loading-card__line loading-card__line--short"></div>
          </div>
        </div>

        <div v-else-if="error" class="state">
          <h3>Không tải được dữ liệu sách</h3>
          <p>{{ error }}</p>
          <button class="btn btn--ghost state__btn" type="button" @click="loadData">
            Thử lại
          </button>
        </div>

        <div v-else-if="!filteredBooks.length" class="state">
          <h3>Không tìm thấy sách phù hợp</h3>
          <p>Thử từ khoá khác hoặc chọn một danh mục khác.</p>
          <button class="btn btn--ghost state__btn" type="button" @click="resetFilters">
            Xoá bộ lọc
          </button>
        </div>

        <div v-else class="book-grid">
          <BookCard
            v-for="book in filteredBooks"
            :key="book.MaSach"
            :book="book"
            @open="openBook"
          />
        </div>

        <section class="page-section"></section>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
