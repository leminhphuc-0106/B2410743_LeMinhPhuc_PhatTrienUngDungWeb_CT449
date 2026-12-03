<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "../../composables/useAuth";
import { clearSession } from "../../services/auth.service";

defineEmits(["toggle"]);

const route = useRoute();
const router = useRouter();
const { user, role } = useAuth();

// Trang tổng quan theo đúng cổng đang truy cập (/admin hoặc /staff).
const dashboardPath = computed(() =>
  route.path.startsWith("/staff") ? "/staff/dashboard" : "/admin/dashboard"
);

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const roleLabel = computed(
  () =>
    ({
      admin: "Quản trị viên",
      staff: "Nhân viên thư viện",
    }[role.value] || "Khách")
);

const portalName = computed(() =>
  role.value === "admin"
    ? "Cổng quản trị thư viện"
    : "Cổng nghiệp vụ thư viện"
);

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function handleLogout() {
  clearSession();
  router.push("/login");
}
</script>

<template>
  <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
  <header class="admin-topbar">
    <!-- Khoi bo cuc: .admin-topbar__lead -->
    <div class="admin-topbar__lead">
      <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
      <button
        class="admin-topbar__toggle"
        type="button"
        aria-label="Mở menu quản trị"
        @click="$emit('toggle')"
      >
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>

      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink class="admin-brand" :to="dashboardPath">
        <span class="admin-brand__mark">
          <i class="bi bi-book" aria-hidden="true"></i>
        </span>
        <span class="admin-brand__text">
          <strong>{{ portalName }}</strong>
          <span>Bảng điều khiển</span>
        </span>
      </RouterLink>
    </div>

    <!-- Khoi bo cuc: .admin-topbar__actions -->
    <div class="admin-topbar__actions">
      <span class="admin-topbar__identity">
        <strong>{{ user?.name || "Quản trị viên" }}</strong>
        <span>{{ roleLabel }}</span>
      </span>

      <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
      <button
        class="admin-topbar__link admin-topbar__link--ghost admin-topbar__link--danger"
        type="button"
        @click="handleLogout"
      >
        <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
        <span>Đăng xuất</span>
      </button>
    </div>
  </header>
</template>