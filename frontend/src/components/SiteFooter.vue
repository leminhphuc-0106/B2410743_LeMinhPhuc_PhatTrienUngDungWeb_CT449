<template>
  <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
  <footer class="footer">
    <!-- Khoi bo cuc: .shell -->
    <div class="shell footer__inner">
      <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
      <RouterLink class="brand brand--footer" to="/">
        <span class="brand__mark">T</span>
        <span class="brand__text">
          Thư Viện Số
          <span>Library System</span>
        </span>
      </RouterLink>
      <p>Hệ thống quản lý và mượn sách trực tuyến.</p>
      <span class="footer__copy">© 2026 Thư Viện Số</span>
    </div>
  </footer>
</template>