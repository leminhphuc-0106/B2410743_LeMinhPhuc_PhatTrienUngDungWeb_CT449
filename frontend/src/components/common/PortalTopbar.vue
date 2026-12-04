<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../../composables/useAuth";
import { clearSession } from "../../services/auth.service";
import { portalBasePath } from "../../utils/roles.js";

defineEmits(["toggle"]);

const router = useRouter();
const { user, role } = useAuth();

// Trang tổng quan và hồ sơ theo đúng cổng của vai trò (/admin hoặc /staff).
const dashboardPath = computed(() => `${portalBasePath(role.value)}/dashboard`);
const profilePath = computed(() => `${portalBasePath(role.value)}/profile`);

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
        </span>
      </RouterLink>
    </div>

    <!-- Khoi bo cuc: .admin-topbar__actions -->
    <div class="admin-topbar__actions">
      <span class="admin-topbar__identity">
        <strong>{{ user?.name || "Quản trị viên" }}</strong>
        <span>{{ roleLabel }}</span>
      </span>

      <RouterLink
        class="admin-topbar__link"
        :to="profilePath"
        aria-label="Xem hồ sơ cá nhân"
      >
        <i class="bi bi-person-circle" aria-hidden="true"></i>
        <span>Hồ sơ cá nhân</span>
      </RouterLink>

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