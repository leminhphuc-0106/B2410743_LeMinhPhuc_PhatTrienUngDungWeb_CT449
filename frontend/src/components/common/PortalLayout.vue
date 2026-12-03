<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";
import PortalTopbar from "./PortalTopbar.vue";
import PortalSidebar from "./PortalSidebar.vue";

const route = useRoute();
// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const sidebarOpen = ref(false);

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false;
  }
);
</script>

<template>
  <!-- Khoi bo cuc: .admin -->
  <div class="admin">
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <PortalTopbar @toggle="sidebarOpen = !sidebarOpen" />

    <!-- Khoi bo cuc: .admin__body -->
    <div class="admin__body">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <PortalSidebar
        :open="sidebarOpen"
        @close="sidebarOpen = false"
      />

      <!-- Vung noi dung chinh cua trang. -->
      <main class="admin__main">
        <!-- Khoi bo cuc: .admin__content -->
        <div class="admin__content">
          <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>