<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, ref, watch } from 'vue'
import { resolveMediaUrl } from '../utils/media.js'

const props = defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const localCovers = ['/covers/ChoMotVeTuoiTho.jpg', '/covers/NhapMonKHMT.jpg']

// Chuẩn hóa chuỗi tên sách để so khớp với ảnh bìa có sẵn.
// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function normalize(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// Chọn ảnh bìa từ liên kết sách hoặc ánh xạ theo tên tiêu đề.
// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const imageFailed = ref(false)

const image = computed(() => {
  const stored = resolveMediaUrl(props.book?.HinhAnh)

  if (stored) return stored

  const title = normalize(props.book?.TenSach)

  if (title.includes('tuoi tho')) return localCovers[0]
  if (title.includes('nhap mon') || title.includes('khoa hoc may tinh')) {
    return localCovers[1]
  }

  return null
})

const visibleImage = computed(() => (imageFailed.value ? null : image.value))

watch(image, () => {
  imageFailed.value = false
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
  <!-- Khoi bo cuc -->
  <div
    class="book-cover"
    :class="visibleImage ? 'book-cover--photo' : `book-cover--tone-${tone}`"
  >
    <img
      v-if="visibleImage"
      :src="visibleImage"
      :alt="`Bìa sách ${book.TenSach}`"
      loading="lazy"
      @error="imageFailed = true"
    />

    <template v-else>
      <span class="book-cover__brand">Thư Viện Số</span>
      <span class="book-cover__title">{{ book.TenSach }}</span>
      <span class="book-cover__author">{{ book.TenTG || 'Đang cập nhật' }}</span>
    </template>

    <span v-if="isOut" class="book-cover__badge">Hết sách</span>
  </div>
</template>