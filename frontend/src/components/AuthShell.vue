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
  <div class="auth">
    <!-- Khung bên trái
    Thông tin về thư viện -->
    <aside class="auth__aside">
      <RouterLink class="auth__brand" :to="brandTo">
        <span class="brand__mark" aria-hidden="true">T</span>
        <span class="brand__name">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

      <div class="auth__intro">
        <span class="eyebrow">{{ eyebrow }}</span>
        <h1 class="auth__headline" v-html="headline"></h1>
        <p class="auth__description">{{ description }}</p>
      </div>

      <ul class="auth__features">
        <li v-for="(feature, index) in features" :key="feature" class="feature">
          <span class="feature__index">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="feature__text">{{ feature }}</span>
        </li>
      </ul>

      <footer class="auth__foot">
        <span>© 2026 Thư Viện Số</span>
        <span>{{ portal }}</span>
      </footer>
    </aside>

    <main class="auth__panel">
      <RouterLink class="auth__mobile-brand" :to="brandTo">
        <span class="brand__mark" aria-hidden="true">T</span>
        <span class="brand__name">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

      <div class="auth__form-wrap">
        <slot />
      </div>
    </main>
  </div>
</template>
