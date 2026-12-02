<script setup>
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
function formatPrice(value) {
  const price = Number(value)
  return Number.isFinite(price) && price > 0
    ? `${currency.format(price)}₫`
    : 'Miễn phí'
}
</script>

<template>
  <article
    class="book-card"
    role="button"
    tabindex="0"
    @click="emit('open', book)"
    @keydown.enter="emit('open', book)"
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
</template>
