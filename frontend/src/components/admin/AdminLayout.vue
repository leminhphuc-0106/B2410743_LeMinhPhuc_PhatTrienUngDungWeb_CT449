<script setup>
import { ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import AdminTopbar from "./AdminTopbar.vue";
import AdminSidebar from "./AdminSidebar.vue";

const route = useRoute();
const sidebarOpen = ref(false);

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false;
  }
);
</script>

<template>
  <div class="admin">
    <AdminTopbar @toggle="sidebarOpen = !sidebarOpen" />

    <div class="admin__body">
      <AdminSidebar
        :open="sidebarOpen"
        @close="sidebarOpen = false"
      />

      <div
        v-if="sidebarOpen"
        class="admin__scrim"
        @click="sidebarOpen = false"
      ></div>

      <main class="admin__main">
        <div class="admin__content">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
