import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import BookCatalog from '../views/BookCatalog.vue'
import BookDetail from '../views/BookDetail.vue'
import BorrowedBooks from '../views/BorrowedBooks.vue'
import UserProfile from '../views/UserProfile.vue'
import PortalLayout from '../components/common/PortalLayout.vue'
import PortalDashboard from '../views/common/PortalDashboard.vue'
import PortalReaders from '../views/common/PortalReaders.vue'
import PortalBooks from '../views/common/PortalBooks.vue'
import PortalLookup from '../views/common/PortalLookup.vue'
import PortalReviews from '../views/common/PortalReviews.vue'
import PortalBorrows from '../views/common/PortalBorrows.vue'
import PortalFines from '../views/common/PortalFines.vue'
import AdminStaff from '../views/admin/AdminStaff.vue'
import { getCurrentUser, isAuthenticated } from '../services/auth.service.js'

const ADMIN_ROLES = ['admin', 'staff']

// Các trang dùng chung cho cả cổng quản trị và cổng nhân viên.
// Mỗi cổng sẽ được gắn một tiền tố đường dẫn riêng: /admin hoặc /staff.
const PORTAL_PAGES = [
  {
    segment: 'dashboard',
    key: 'dashboard',
    component: PortalDashboard,
    title: 'Tổng quan quản trị',
  },
  {
    segment: 'readers',
    key: 'readers',
    component: PortalReaders,
    title: 'Quản lý độc giả',
  },
  {
    segment: 'books',
    key: 'books',
    component: PortalBooks,
    title: 'Quản lý sách',
  },
  {
    segment: 'categories',
    key: 'categories',
    component: PortalLookup,
    title: 'Quản lý thể loại',
  },
  {
    segment: 'publishers',
    key: 'publishers',
    component: PortalLookup,
    title: 'Quản lý nhà xuất bản',
  },
  {
    segment: 'authors',
    key: 'authors',
    component: PortalLookup,
    title: 'Quản lý tác giả',
  },
  {
    segment: 'reviews',
    key: 'reviews',
    component: PortalReviews,
    title: 'Quản lý đánh giá',
  },
  {
    segment: 'borrows',
    key: 'borrows',
    component: PortalBorrows,
    title: 'Theo dõi mượn sách',
  },
  {
    segment: 'fines',
    key: 'fines',
    component: PortalFines,
    title: 'Quản lý phiếu phạt',
  },
]

// Xây dựng cây route cho một cổng (admin hoặc staff) với tiền tố riêng.
function buildPortalRoute(prefix, portal, extraPages = []) {
  return {
    path: `/${prefix}`,
    component: PortalLayout,
    meta: { requiresStaff: true, portal },
    children: [
      {
        path: '',
        redirect: `/${prefix}/dashboard`,
      },
      ...[...PORTAL_PAGES, ...extraPages].map((page) => ({
        path: page.segment,
        name: `${prefix}-${page.key}`,
        component: page.component,
        meta: {
          title: page.title,
          ...(page.requiresAdmin ? { requiresAdmin: true } : {}),
        },
      })),
    ],
  }
}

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
    path: '/staff/login',
    redirect: '/login',
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { guestOnly: true, title: 'Đăng ký độc giả' },
  },
  buildPortalRoute('admin', 'admin', [
    {
      segment: 'staff',
      key: 'staff',
      component: AdminStaff,
      title: 'Quản lý nhân viên',
      requiresAdmin: true,
    },
  ]),
  buildPortalRoute('staff', 'staff'),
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

// Trang tổng quan tương ứng với từng vai trò.
function landingFor(role) {
  return role === 'admin' ? 'admin-dashboard' : 'staff-dashboard'
}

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

    // Tách biệt đường dẫn: admin chỉ vào /admin, nhân viên chỉ vào /staff.
    if (to.meta.portal === 'admin' && user.role !== 'admin') {
      return { name: 'staff-dashboard' }
    }

    if (to.meta.portal === 'staff' && user.role === 'admin') {
      return { name: 'admin-dashboard' }
    }
  }

  if (to.meta.requiresAdmin) {
    if (!authenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (user.role !== 'admin') {
      return { name: landingFor(user.role) }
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
      ? { name: landingFor(user.role) }
      : { name: 'home' }
  }

  return true
})

export default router
