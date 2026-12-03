<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useAuth } from "../composables/useAuth";
import UserMenu from "./UserMenu.vue";

const route = useRoute();
const { user, isAuthenticated, isStaff } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const menuOpen = ref(false);

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const isHome = computed(() => route.path === "/");
const isCatalog = computed(() => route.path.startsWith("/books"));
const isBorrowed = computed(() => route.path === "/borrowed");

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  }
);
</script>

<template>
  <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
  <header class="header">
    <!-- Khoi bo cuc: .shell -->
    <div class="shell header__inner">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink class="brand" to="/">
        <span class="brand__mark">T</span>
        <span class="brand__text">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

      <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
      <button
        class="header__toggler"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="siteMenu"
        aria-label="Mở menu điều hướng"
        @click="menuOpen = !menuOpen"
      >
        <i :class="menuOpen ? 'bi bi-x-lg' : 'bi bi-list'" aria-hidden="true"></i>
      </button>

      <!-- Khoi bo cuc: .header__menu -->
      <div id="siteMenu" class="header__menu" :class="{ 'is-open': menuOpen }">
        <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
        <nav class="site-nav" aria-label="Điều hướng chính">
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterLink
            class="nav__link"
            :class="{ 'is-active': isCatalog }"
            to="/books"
          >
            Sách
          </RouterLink>
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterLink
            class="nav__link"
            :to="{ path: '/', hash: '#categories' }"
          >
            Danh mục
          </RouterLink>
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <!-- <RouterLink
            class="nav__link"
            :to="{ path: '/', hash: '#benefits' }"
          >
            Tiện ích
          </RouterLink> -->
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterLink
            v-if="isAuthenticated && !isStaff"
            class="nav__link"
            :class="{ 'is-active': isBorrowed }"
            to="/borrowed"
          >
            Tủ sách
          </RouterLink>
        </nav>

        <!-- Khoi bo cuc: .header__actions -->
        <div class="header__actions">
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <UserMenu v-if="isAuthenticated" :user="user" />
          <template v-else>
            <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
            <RouterLink class="header__login" to="/login">Đăng nhập</RouterLink>
            <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
            <RouterLink class="btn btn--primary" to="/register">
              Đăng ký
            </RouterLink>
          </template>
        </div>
      </div>
    </div>
  </header>
</template>