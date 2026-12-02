<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useAuth } from "../composables/useAuth";
import UserMenu from "./UserMenu.vue";

const route = useRoute();
const { user, isAuthenticated, isStaff } = useAuth();

const menuOpen = ref(false);

const isHome = computed(() => route.path === "/");
const isCatalog = computed(() => route.path.startsWith("/books"));
const isBorrowed = computed(() => route.path === "/borrowed");

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  }
);
</script>

<template>
  <header class="header">
    <div class="shell header__inner">
      <RouterLink class="brand" to="/">
        <span class="brand__mark">T</span>
        <span class="brand__text">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>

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

      <div id="siteMenu" class="header__menu" :class="{ 'is-open': menuOpen }">
        <nav class="site-nav" aria-label="Điều hướng chính">
          <RouterLink
            class="nav__link"
            :class="{ 'is-active': isHome }"
            to="/"
          >
            Trang chủ
          </RouterLink>
          <RouterLink
            class="nav__link"
            :class="{ 'is-active': isCatalog }"
            to="/books"
          >
            Sách
          </RouterLink>
          <RouterLink
            class="nav__link"
            :to="{ path: '/', hash: '#categories' }"
          >
            Danh mục
          </RouterLink>
          <RouterLink
            class="nav__link"
            :to="{ path: '/', hash: '#benefits' }"
          >
            Tiện ích
          </RouterLink>
          <RouterLink
            v-if="isAuthenticated && !isStaff"
            class="nav__link"
            :class="{ 'is-active': isBorrowed }"
            to="/borrowed"
          >
            Tủ sách
          </RouterLink>
        </nav>

        <div class="header__actions">
          <UserMenu v-if="isAuthenticated" :user="user" />
          <template v-else>
            <RouterLink class="header__login" to="/login">Đăng nhập</RouterLink>
            <RouterLink class="btn btn--primary" to="/register">
              Đăng ký
            </RouterLink>
          </template>
        </div>
      </div>
    </div>
  </header>
</template>
