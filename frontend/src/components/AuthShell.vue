<script setup>
defineProps({
  eyebrow: {
    type: String,
    required: true,
  },
  headline: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  features: {
    type: Array,
    default: () => [],
  },
  portal: {
    type: String,
    default: 'Cổng độc giả',
  },
  brandTo: {
    type: String,
    default: '/login',
  },
})
</script>

<!-- Xây dựng giao diện thổng thể trang đăng nhập và đăng ký -->
<template>
  <!-- Khoi bo cuc: .auth -->
  <div class="auth">
    <!-- Khung bên trái
    Thông tin về thư viện -->
    <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
    <aside class="auth__aside">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink class="auth__brand" :to="brandTo">
        <span class="brand__mark" aria-hidden="true">T</span>
        <span class="brand__name">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

      <!-- Khoi bo cuc: .auth__intro -->
      <div class="auth__intro">
        <span class="eyebrow">{{ eyebrow }}</span>
        <h1 class="auth__headline" v-html="headline"></h1>
        <p class="auth__description">{{ description }}</p>
      </div>

      <!-- Danh sach: .auth__features -->
      <ul class="auth__features">
        <!-- Muc danh sach: .feature -->
        <li v-for="(feature, index) in features" :key="feature" class="feature">
          <span class="feature__index">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="feature__text">{{ feature }}</span>
        </li>
      </ul>

      <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
      <footer class="auth__foot">
        <span>© 2026 Thư Viện Số</span>
        <span>{{ portal }}</span>
      </footer>
    </aside>

    <!-- Vung noi dung chinh cua trang. -->
    <main class="auth__panel">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink class="auth__mobile-brand" :to="brandTo">
        <span class="brand__mark" aria-hidden="true">T</span>
        <span class="brand__name">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

      <!-- Khoi bo cuc: .auth__form-wrap -->
      <div class="auth__form-wrap">
        <slot />
      </div>
    </main>
  </div>
</template>