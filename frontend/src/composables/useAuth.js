import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  AUTH_EVENT,
  clearSession,
  getCurrentUser,
} from "../services/auth.service";

// Quản lý trạng thái đăng nhập dùng chung cho các component.
export function useAuth() {
  const user = ref(getCurrentUser());

  function refresh() {
    user.value = getCurrentUser();
  }

  function logout() {
    clearSession();
    refresh();
  }

  onMounted(() => window.addEventListener(AUTH_EVENT, refresh));
  onBeforeUnmount(() => window.removeEventListener(AUTH_EVENT, refresh));

  const isAuthenticated = computed(() => Boolean(user.value));
  const role = computed(() => user.value?.role || "");
  const isAdmin = computed(() => role.value === "admin");
  const isStaff = computed(() => role.value === "staff" || isAdmin.value);
  const displayName = computed(() => user.value?.name || "");

  return {
    user,
    isAuthenticated,
    role,
    isAdmin,
    isStaff,
    displayName,
    refresh,
    logout,
  };
}
