import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import BookCatalog from '../views/BookCatalog.vue'
import BookDetail from '../views/BookDetail.vue'
import BorrowedBooks from '../views/BorrowedBooks.vue'
import UserProfile from '../views/UserProfile.vue'
import AdminLayout from '../components/admin/AdminLayout.vue'
import AdminDashBoard from '../views/AdminDashBoard.vue'
import AdminReaders from '../views/admin/AdminReaders.vue'
import AdminBooks from '../views/admin/AdminBooks.vue'
import AdminLookup from '../views/admin/AdminLookup.vue'
import AdminReviews from '../views/admin/AdminReviews.vue'
import AdminBorrows from '../views/admin/AdminBorrows.vue'
import AdminStaff from '../views/admin/AdminStaff.vue'
import { getCurrentUser, isAuthenticated } from '../services/auth.service.js'

const ADMIN_ROLES = ['admin', 'staff']

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'Trang chủ' },
  },
  {
    path: '/books',
    name: 'catalog',
    component: BookCatalog,
    meta: { title: 'Kho sách' },
  },
  {
    path: '/books/:id',
    name: 'book-detail',
    component: BookDetail,
    meta: { title: 'Chi tiết sách' },
  },
  {
    path: '/profile',
    name: 'profile',
    component: UserProfile,
    meta: { requiresAuth: true, title: 'Hồ sơ cá nhân' },
  },
  {
    path: '/borrowed',
    name: 'borrowed',
    component: BorrowedBooks,
    meta: { requiresAuth: true, title: 'Sách đã mượn' },
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true, title: 'Đăng nhập' },
  },
  {
    path: '/admin/login',
    redirect: '/login',
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { guestOnly: true, title: 'Đăng ký độc giả' },
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresStaff: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard',
      },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: AdminDashBoard,
        meta: { title: 'Tổng quan quản trị' },
      },
      {
        path: 'readers',
        name: 'admin-readers',
        component: AdminReaders,
        meta: { title: 'Quản lý độc giả' },
      },
      {
        path: 'staff',
        name: 'admin-staff',
        component: AdminStaff,
        meta: { title: 'Quản lý nhân viên', requiresAdmin: true },
      },
      {
        path: 'books',
        name: 'admin-books',
        component: AdminBooks,
        meta: { title: 'Quản lý sách' },
      },
      {
        path: 'categories',
        name: 'admin-categories',
        component: AdminLookup,
        meta: { title: 'Quản lý thể loại' },
      },
      {
        path: 'publishers',
        name: 'admin-publishers',
        component: AdminLookup,
        meta: { title: 'Quản lý nhà xuất bản' },
      },
      {
        path: 'authors',
        name: 'admin-authors',
        component: AdminLookup,
        meta: { title: 'Quản lý tác giả' },
      },
      {
        path: 'reviews',
        name: 'admin-reviews',
        component: AdminReviews,
        meta: { title: 'Quản lý đánh giá' },
      },
      {
        path: 'borrows',
        name: 'admin-borrows',
        component: AdminBorrows,
        meta: { title: 'Theo dõi mượn sách' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth', top: 92 }
    }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  document.title = `${to.meta.title || 'Thư viện'} · Thư Viện Số`

  const user = getCurrentUser()
  const authenticated = isAuthenticated() && Boolean(user)

  if (to.meta.requiresStaff) {
    if (!authenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (!ADMIN_ROLES.includes(user.role)) {
      return { name: 'home' }
    }
  }

  if (to.meta.requiresAdmin) {
    if (!authenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (user.role !== 'admin') {
      return { name: 'admin-dashboard' }
    }
  }

  if (to.meta.requiresAuth && !authenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  if (to.meta.guestOnly && authenticated) {
    return ADMIN_ROLES.includes(user.role)
      ? { name: 'admin-dashboard' }
      : { name: 'home' }
  }

  return true
})

export default router
