<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "../../composables/useAuth";
import { clearSession } from "../../services/auth.service";

defineEmits(["toggle"]);

const router = useRouter();
const { user, role } = useAuth();

const roleLabel = computed(
  () =>
    ({
      admin: "Quản trị viên",
      staff: "Nhân viên thư viện",
    }[role.value] || "Khách")
);

function handleLogout() {
  clearSession();
  router.push("/login");
}
</script>

<template>
  <header class="admin-topbar">
    <div class="admin-topbar__lead">
      <button
        class="admin-topbar__toggle"
        type="button"
        aria-label="Mở menu quản trị"
        @click="$emit('toggle')"
      >
        <i class="bi bi-list" aria-hidden="true"></i>
      </button>

      <RouterLink class="admin-brand" to="/admin/dashboard">
        <span class="admin-brand__mark">
          <i class="bi bi-book" aria-hidden="true"></i>
        </span>
        <span class="admin-brand__text">
          <strong>Quản trị thư viện</strong>
          <span>Bảng điều khiển</span>
        </span>
      </RouterLink>
    </div>

    <div class="admin-topbar__actions">
      <span class="admin-topbar__identity">
        <strong>{{ user?.name || "Quản trị viên" }}</strong>
        <span>{{ roleLabel }}</span>
      </span>

      <RouterLink class="admin-topbar__link" to="/">
        <i class="bi bi-house-door" aria-hidden="true"></i>
        <span>Về trang chủ</span>
      </RouterLink>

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
