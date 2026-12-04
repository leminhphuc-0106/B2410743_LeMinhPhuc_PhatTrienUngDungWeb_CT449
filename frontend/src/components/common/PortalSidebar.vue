<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useAuth } from "../../composables/useAuth";

defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["close"]);

const route = useRoute();
const { role } = useAuth();

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const admin = computed(() => role.value === "admin");
const portalName = computed(() =>
  admin.value
    ? "Cổng quản trị thư viện"
    : "Cổng nghiệp vụ thư viện"
);

// Mỗi vai trò có tiền tố đường dẫn riêng để hai cổng không trùng URL.
const basePath = computed(() => (admin.value ? "/admin" : "/staff"));
const profilePath = computed(() => `${basePath.value}/profile`);

const menu = computed(() => [
  { to: `${basePath.value}/dashboard`, label: "Tổng quan", icon: "bi-grid-1x2" },
  { to: `${basePath.value}/readers`, label: "Người dùng", icon: "bi-people" },
  { to: `${basePath.value}/books`, label: "Sách", icon: "bi-book" },
  { to: `${basePath.value}/categories`, label: "Thể loại", icon: "bi-tags" },
  {
    to: `${basePath.value}/publishers`,
    label: "Nhà xuất bản",
    icon: "bi-building",
  },
  { to: `${basePath.value}/authors`, label: "Tác giả", icon: "bi-pencil" },
  {
    to: `${basePath.value}/reviews`,
    label: "Đánh giá",
    icon: "bi-chat-square-text",
  },
  {
    to: `${basePath.value}/borrows`,
    label: "Theo dõi mượn sách",
    icon: "bi-clipboard-check",
  },
  {
    to: `${basePath.value}/fines`,
    label: "Phiếu phạt",
    icon: "bi-cash-coin",
  },
]);

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function isActive(item) {
  return route.path === item.to || route.path.startsWith(`${item.to}/`);
}
</script>

<template>
  <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
  <aside class="admin__sidebar" :class="{ 'is-open': open }">
    <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
    <nav class="admin-nav" aria-label="Danh mục quản trị">
      <span class="admin-nav__label">{{ portalName }}</span>

      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink
        v-for="item in menu"
        :key="item.to"
        class="admin-nav__link"
        :class="{ 'is-active': isActive(item) }"
        :to="item.to"
        @click="$emit('close')"
      >
        <i class="bi" :class="item.icon" aria-hidden="true"></i>
        {{ item.label }}
      </RouterLink>

      <template v-if="admin">
        <span class="admin-nav__label admin-nav__label--spaced">
          Quản trị hệ thống
        </span>
        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink
          class="admin-nav__link"
          :class="{ 'is-active': isActive({ to: '/admin/staff' }) }"
          to="/admin/staff"
          @click="$emit('close')"
        >
          <i class="bi bi-person-badge" aria-hidden="true"></i>
          Nhân viên
          <span class="admin-nav__tag">Admin</span>
        </RouterLink>
      </template>

      <span class="admin-nav__label admin-nav__label--spaced">
        Tài khoản
      </span>
      <RouterLink
        class="admin-nav__link"
        :class="{ 'is-active': isActive({ to: profilePath }) }"
        :to="profilePath"
        @click="$emit('close')"
      >
        <i class="bi bi-person-circle" aria-hidden="true"></i>
        Hồ sơ cá nhân
      </RouterLink>
    </nav>

    <!-- Khoi bo cuc: .admin-sidebar__foot -->
    <div class="admin-sidebar__foot">
      <strong>Thư Viện Số</strong>
      Hệ thống quản lý mượn trả sách trực tuyến.
    </div>
  </aside>
</template>