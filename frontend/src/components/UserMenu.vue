<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { clearSession } from "../services/auth.service";
import { landingPath, profilePath } from "../utils/roles";

const props = defineProps({
  user: {
    type: Object,
    required: true,
  },
});

const router = useRouter();
// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const open = ref(false);

const roleLabels = {
  admin: "Quản trị viên",
  staff: "Nhân viên",
  reader: "Độc giả",
};

// Mỗi vai trò có cổng quản trị và hồ sơ cá nhân riêng.
const dashboardPath = computed(() => landingPath(props.user.role));
const accountPath = computed(() => profilePath(props.user.role));

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function toggle() {
  open.value = !open.value;
}

function close() {
  open.value = false;
}

function logout() {
  clearSession();
  close();
  router.push("/");
}
</script>

<template>
  <!-- Khoi bo cuc: .user-menu -->
  <div class="user-menu">
    <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
    <button
      type="button"
      class="user-menu__trigger"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="toggle"
    >
      <span class="user-menu__avatar">{{ user.initials }}</span>
      <span class="user-menu__name">{{ user.name }}</span>
      <svg
        class="user-menu__chevron"
        :class="{ 'is-open': open }"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <Transition name="menu">
      <!-- Khoi bo cuc: .user-menu__dropdown -->
      <div v-if="open" class="user-menu__dropdown" role="menu">
        <!-- Khoi bo cuc: .user-menu__head -->
        <div class="user-menu__head">
          <strong>{{ user.name }}</strong>
          <span>{{ user.email }}</span>
          <span class="user-menu__role">{{
            roleLabels[user.role] || "Độc giả"
          }}</span>
        </div>

        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink
          v-if="user.isStaff"
          class="user-menu__item"
          :to="dashboardPath"
          @click="close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
            <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
            <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
          </svg>
          Bảng điều khiển
        </RouterLink>

        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink class="user-menu__item" :to="accountPath" @click="close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="3.4" />
            <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
          </svg>
          Hồ sơ cá nhân
        </RouterLink>

        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink
          v-if="!user.isStaff"
          class="user-menu__item"
          to="/borrowed"
          @click="close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v14H5.5A2.5 2.5 0 0 0 3 21.5v-14Z" />
            <path d="M3 19A2.5 2.5 0 0 1 5.5 16.5H19" />
          </svg>
          Sách đã mượn
        </RouterLink>

        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <!-- <RouterLink class="user-menu__item" to="/books" @click="close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.2-3.2" />
          </svg>
          Khám phá sách
        </RouterLink> -->

        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button
          type="button"
          class="user-menu__item user-menu__item--danger"
          @click="logout"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 8V5.5A1.5 1.5 0 0 0 12.5 4h-7A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20h7a1.5 1.5 0 0 0 1.5-1.5V16" />
            <path d="M9 12h11" />
            <path d="m17 8 4 4-4 4" />
          </svg>
          Đăng xuất
        </button>
      </div>
    </Transition>
  </div>
</template>