<script setup>
import { computed } from 'vue'

const props = defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const localCovers = ['/covers/ChoMotVeTuoiTho.jpg', '/covers/NhapMonKHMT.jpg']

// Chuẩn hóa chuỗi tên sách để so khớp với ảnh bìa có sẵn.
function normalize(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// Chọn ảnh bìa từ liên kết sách hoặc ánh xạ theo tên tiêu đề.
const image = computed(() => {
  const value = props.book?.HinhAnh

  if (value && /^(https?:)?\/\//i.test(value)) {
    return value
  }

  const title = normalize(props.book?.TenSach)

  if (title.includes('tuoi tho')) return localCovers[0]
  if (title.includes('nhap mon') || title.includes('khoa hoc may tinh')) {
    return localCovers[1]
  }

  return null
})

// Tạo màu nền ổn định cho sách không có ảnh bìa.
const tone = computed(() => {
  const key = `${props.book?.MaSach || ''}${props.book?.TenSach || ''}`
  let sum = 0

  for (let i = 0; i < key.length; i += 1) {
    sum += key.charCodeAt(i)
  }

  return sum % 4
})

// Xác định xem cuốn sách hiện đã hết bản in hay chưa.
const isOut = computed(() => Number(props.book?.SoQuyenConLai) === 0)
</script>

<template>
  <div
    class="book-cover"
    :class="image ? 'book-cover--photo' : `book-cover--tone-${tone}`"
  >
    <img
      v-if="image"
      :src="image"
      :alt="`Bìa sách ${book.TenSach}`"
      loading="lazy"
    />

    <template v-else>
      <span class="book-cover__brand">Thư Viện Số</span>
      <span class="book-cover__title">{{ book.TenSach }}</span>
      <span class="book-cover__author">{{ book.TenTG || 'Đang cập nhật' }}</span>
    </template>

    <span v-if="isOut" class="book-cover__badge">Hết sách</span>
  </div>
</template>

<style scoped>
.book-cover {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 6px;
  background: #f2f0eb;
}

.book-cover--photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-cover--tone-0 {
  background: #17181b;
  color: #f5f3ee;
}

.book-cover--tone-1 {
  background: #f4f2ec;
  color: #17181b;
  border: 1px solid #dcd7cc;
}

.book-cover--tone-2 {
  background: #55585e;
  color: #f7f6f2;
}

.book-cover--tone-3 {
  background: #e6e1d6;
  color: #17181b;
}

.book-cover__brand,
.book-cover__author,
.book-cover__title {
  position: relative;
  z-index: 1;
}

.book-cover__brand {
  padding: 12px 12px 0;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.6;
}

.book-cover__title {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  font-family: "Instrument Serif", Georgia, serif;
  font-size: clamp(15px, 1.4vw, 21px);
  line-height: 1.12;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.book-cover__author {
  padding: 0 12px 12px;
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.02em;
  opacity: 0.7;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-cover__badge {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(18, 20, 23, 0.82);
  color: #fff;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.03em;
}
</style>
