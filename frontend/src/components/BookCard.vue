<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import BookCover from './BookCover.vue'

defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['open'])

const currency = new Intl.NumberFormat('vi-VN')

// Định dạng giá tiền thành chuỗi tiền tệ tiếng Việt.
// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function formatPrice(value) {
  const price = Number(value)
  return Number.isFinite(price) && price > 0
    ? `${currency.format(price)}₫`
    : ''
}
</script>

<template>
  <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
  <article
    class="book-card"
    role="button"
    tabindex="0"
    @click="emit('open', book)"
    @keydown.enter="emit('open', book)"
  >
    <!-- Khoi bo cuc: .book-card__cover -->
    <div class="book-card__cover">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <BookCover :book="book" />
    </div>
    <!-- Khoi bo cuc: .book-card__body -->
    <div class="book-card__body">
      <span class="book-card__cat">{{ book.TenTheLoai || 'Sách' }}</span>
      <h3 class="book-card__title">{{ book.TenSach }}</h3>
      <p class="book-card__author">{{ book.TenTG || 'Đang cập nhật' }}</p>
      <!-- Khoi bo cuc: .book-card__foot -->
      <div class="book-card__foot">
        <span v-if="formatPrice(book.DonGia)">{{ formatPrice(book.DonGia) }}</span>
        <span class="book-card__stock">
          Còn {{ Number(book.SoQuyenConLai) || 0 }}
        </span>
      </div>
    </div>
  </article>
</template>