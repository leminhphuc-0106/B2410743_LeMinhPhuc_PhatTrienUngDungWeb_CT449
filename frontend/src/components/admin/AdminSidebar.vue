<script setup>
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

const menu = [
  { to: "/admin/dashboard", label: "Tổng quan", icon: "bi-grid-1x2" },
  { to: "/admin/readers", label: "Người dùng", icon: "bi-people" },
  { to: "/admin/books", label: "Sách", icon: "bi-book" },
  { to: "/admin/categories", label: "Thể loại", icon: "bi-tags" },
  { to: "/admin/publishers", label: "Nhà xuất bản", icon: "bi-building" },
  { to: "/admin/authors", label: "Tác giả", icon: "bi-pencil" },
  { to: "/admin/reviews", label: "Đánh giá", icon: "bi-chat-square-text" },
  {
    to: "/admin/borrows",
    label: "Theo dõi mượn sách",
    icon: "bi-clipboard-check",
  },
];

const admin = computed(() => role.value === "admin");

function isActive(item) {
  return route.path === item.to || route.path.startsWith(`${item.to}/`);
}
</script>

<template>
  <aside class="admin__sidebar" :class="{ 'is-open': open }">
    <nav class="admin-nav" aria-label="Danh mục quản trị">
      <span class="admin-nav__label">Thư viện trực tuyến</span>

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
    </nav>

    <div class="admin-sidebar__foot">
      <strong>Thư Viện Số</strong>
      Hệ thống quản lý mượn trả sách trực tuyến.
    </div>
  </aside>
</template>
