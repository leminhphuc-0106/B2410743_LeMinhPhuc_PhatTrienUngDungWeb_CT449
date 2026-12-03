
<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, reactive, ref, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthShell from '../components/AuthShell.vue'
import { authApi } from '../services/api.service.js'
import { clearSession, saveSession } from '../services/auth.service.js'

// Lưu trạng thái điều hướng
const router = useRouter()
const route = useRoute()

// Lưu bộ hẹn giờ chuyển trang để có thể hủy khi component bị hủy.
let redirectTimer = null

// Trang sẽ quay lại sau khi đăng nhập thành công.
// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const redirectTarget = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : ''
})

// Xác định trang đích theo vai trò: quản trị viên/nhân viên vào thẳng dashboard.
// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function resolveLanding(role) {
  const target = redirectTarget.value
  const isAdminRole = role === 'admin'
  const isStaffRole = isAdminRole || role === 'staff'

  if (isStaffRole) {
    // Admin vào cổng /admin, nhân viên vào cổng /staff.
    const base = isAdminRole ? '/admin' : '/staff'
    const inOwnArea = target === base || target.startsWith(`${base}/`)
    return inOwnArea ? target : `${base}/dashboard`
  }

  return target || '/'
}


// Danh sách các tính năng chính được hiển thị tại giao diện đăng nhập.
const features = [
  'Một cổng đăng nhập duy nhất',
  'Mượn và gia hạn sách trực tuyến',
  'Theo dõi lịch sử đọc và phiếu mượn',
]

// Quản lý dữ liệu biểu mẫu và các thông báo lỗi tương ứng cho từng trường.
const form = reactive({ Email: '', password: '' })
const errors = reactive({ Email: '', password: '' })

// Quản lý trạng thái đăng nhập, thông báo từ máy chủ và thông tin tài khoản.
// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const serverError = ref('')
const loading = ref(false)
const showPassword = ref(false)
const account = ref(null)
const roleLabel = ref('')

// Kiểm tra tính hợp lệ của email và mật khẩu trước khi gửi API đăng nhập.
function validate() {
  errors.Email = ''
  errors.password = ''

  if (!form.Email.trim()) {
    errors.Email = 'Vui lòng nhập email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.Email.trim())) {
    errors.Email = 'Email không hợp lệ.'
  }

  if (!form.password) {
    errors.password = 'Vui lòng nhập mật khẩu.'
  }

  return !errors.Email && !errors.password
}

// Thực hiện đăng nhập theo hai nhóm tài khoản:
// - Độc giả: ưu tiên xác thực thông qua API đăng nhập độc giả.
// - Nhân viên: nếu độc giả không xác thực được với mã lỗi 401,
//   tiếp tục thử xác thực thông qua API đăng nhập nhân viên.
async function login(email, password) {
  try {
    const { data } = await authApi.loginReader({
      Email: email,
      MatKhau: password,
    })
    return { data, kind: 'reader' }
  } catch (error) {
    if (error.status !== 401) throw error

    try {
      const { data } = await authApi.loginStaff({
        Email: email,
        Password: password,
      })
      return { data, kind: 'staff' }
    } catch {
      throw new Error('Email hoặc mật khẩu không chính xác.')
    }
  }
}

// Xử lý toàn bộ quy trình đăng nhập:
// 1. Kiểm tra dữ liệu biểu mẫu.
// 2. Gọi API xác thực tài khoản.
// 3. Xác định vai trò của người dùng.
// 4. Lưu token và thông tin tài khoản vào phiên đăng nhập.
// 5. Cập nhật giao diện khi đăng nhập thành công hoặc thất bại.

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onBeforeUnmount(() => {
  if (redirectTimer) {
    clearTimeout(redirectTimer)
  }
})
async function handleSubmit() {
  serverError.value = ''

  if (!validate()) return

  loading.value = true

  try {
    const { data, kind } = await login(form.Email.trim(), form.password)

    // Phân biệt nhân viên, quản trị viên và độc giả để hiển thị vai trò phù hợp.
    const isStaff = kind === 'staff'
    const isAdmin = isStaff && data.account.ChucVu === 'admin'

    roleLabel.value = isStaff
      ? isAdmin
        ? 'Quản trị viên'
        : 'Nhân viên'
      : 'Độc giả'

    // Lưu JWT và thông tin tài khoản để sử dụng trong các chức năng cần xác thực.
    const sessionRole = isAdmin ? 'admin' : kind

    saveSession({
      token: data.token,
      account: data.account,
      role: sessionRole,
    })

    // Gán thông tin tài khoản để chuyển giao diện sang trạng thái đăng nhập thành công.
    account.value = data.account
    redirectTimer = setTimeout(() => {
      router.push(resolveLanding(sessionRole))
    }, 1500)

  } catch (error) {
    // Hiển thị thông báo nếu xác thực thất bại hoặc xảy ra lỗi từ máy chủ.
    serverError.value = error.message
  } finally {
    // Kết thúc trạng thái loading dù đăng nhập thành công hay thất bại.
    loading.value = false
  }
}

// Đăng xuất tài khoản, xóa thông tin phiên hiện tại
// và đưa giao diện trở về biểu mẫu đăng nhập ban đầu.
function handleLogout() {
  clearSession()
  account.value = null
  roleLabel.value = ''
  form.password = ''
}

// Xác định tên hiển thị dựa trên loại tài khoản:
// - Nhân viên: sử dụng họ tên nhân viên.
// - Độc giả: ghép họ lót và tên.
// - Nếu không có họ tên: sử dụng email làm tên thay thế.
function displayName() {
  if (!account.value) return ''

  if (account.value.HoTenNV) {
    return account.value.HoTenNV
  }

  const name = [account.value.HoLot, account.value.Ten].filter(Boolean).join(' ')
  return name || account.value.Email
}
</script>

<template>
  <!-- Khung giao diện xác thực dùng chung, chứa phần giới thiệu và nội dung đăng nhập. -->
  <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
  <AuthShell
    eyebrow="Cổng truy cập"
    headline="Thư viện online mượn sách miễn phí"
    description="Đăng nhập để mượn sách, theo dõi phiếu mượn và quản lý hệ thống thư viện — tất cả trong một cổng truy cập duy nhất."
    :features="features"
    portal="Cổng truy cập"
    brand-to="/"
  >
    <!-- GIAO DIỆN SAU ĐĂNG NHẬP THÀNH CÔNG -->
    <!-- Hiển thị thông báo, thông tin tài khoản và chức năng đăng xuất. -->
    <template v-if="account">
      <!-- Khoi bo cuc: .auth-success -->
      <div class="auth-success">
        <!-- Biểu tượng xác nhận đăng nhập thành công. -->
        <span class="auth-success__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
          stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.5l2.5 2.5 4.5-5" />
          </svg>
        </span>

        <!-- Lời chào và tên người dùng sau khi xác thực thành công. -->
        <h2>Đăng nhập thành công</h2>
        <p>Chào mừng trở lại, {{ displayName() }}.</p>

      </div>
    </template>

    <!-- GIAO DIỆN ĐĂNG NHẬP -->
    <!-- Chỉ hiển thị khi chưa có tài khoản đăng nhập thành công. -->
    <template v-else>
      <!-- Tiêu đề và nội dung giới thiệu của biểu mẫu đăng nhập. -->
      <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
      <header class="auth__panel-head">
        <span class="eyebrow">Đăng nhập</span>
        <h2 class="auth__title">Chào mừng trở lại</h2>
        <p class="auth__subtitle">
          Nhập email và mật khẩu của bạn để tiếp tục.
        </p>
      </header>

      <!-- Biểu mẫu xác thực tài khoản, ngăn trình duyệt tự động submit mặc định. -->
      <!-- Bieu mau thu thap va gui du lieu nguoi dung. -->
      <form class="auth-form" novalidate @submit.prevent="handleSubmit">

        <!-- Hiển thị lỗi tổng quát trả về từ quá trình xác thực trên máy chủ. -->
        <div v-if="serverError" class="form-alert form-alert--error" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16h.01" />
          </svg>
          <span>{{ serverError }}</span>
        </div>

        <!-- NHÓM NHẬP EMAIL -->
        <!-- Liên kết input với dữ liệu form và hiển thị lỗi kiểm tra email. -->
        <div class="field">
          <!-- Nhan mo ta truong du lieu tuong ung. -->
          <label class="field__label" for="login-email">Email</label>
          <!-- Khoi bo cuc: .field__control -->
          <div class="field__control">
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="login-email"
              v-model="form.Email"
              class="field__input form-control"
              :class="{ 'is-invalid': errors.Email }"
              type="email"
              name="email"
              placeholder="ban@example.com"
              autocomplete="email"
              @input="errors.Email = ''"
            />
          </div>

          <!-- Thông báo lỗi email nếu dữ liệu không hợp lệ. -->
          <span v-if="errors.Email" class="field__error">{{ errors.Email }}</span>
        </div>

        <!-- NHÓM NHẬP MẬT KHẨU -->
        <!-- Cho phép nhập mật khẩu và thay đổi trạng thái hiển thị mật khẩu. -->
        <div class="field">
          <!-- Nhan mo ta truong du lieu tuong ung. -->
          <label class="field__label" for="login-password">Mật khẩu</label>
          <!-- Khoi bo cuc: .field__control -->
          <div class="field__control">
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="login-password"
              v-model="form.password"
              class="field__input field__input--password form-control"
              :class="{ 'is-invalid': errors.password }"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              placeholder="Nhập mật khẩu"
              autocomplete="current-password"
              @input="errors.password = ''"
            />

            <!-- Nút bật/tắt hiển thị mật khẩu bằng cách thay đổi kiểu input. -->
            <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
            <button
              class="field__toggle"
              type="button"
              :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
              @click="showPassword = !showPassword"
            >
              <!-- Biểu tượng hiện mật khẩu. -->
              <svg v-if="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
              stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>

              <!-- Biểu tượng ẩn mật khẩu. -->
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
              stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
                <path d="M9.9 5.2A9.9 9.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2" />
                <path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6" />
              </svg>
            </button>
          </div>

          <!-- Thông báo lỗi mật khẩu nếu người dùng chưa nhập dữ liệu. -->
          <span v-if="errors.password" class="field__error">{{ errors.password }}</span>
        </div>

        <!-- Nút gửi biểu mẫu, vô hiệu hóa trong khi hệ thống đang xử lý đăng nhập. -->
        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button class="btn btn--primary" type="submit" :disabled="loading">
          <span v-if="loading" class="btn__spinner" aria-hidden="true"></span>
          {{ loading ? 'Đang đăng nhập…' : 'Đăng nhập' }}
        </button>
      </form>

      <!-- Liên kết chuyển sang trang đăng ký dành cho người dùng chưa có tài khoản. -->
      <div class="auth__switch">
        <span>Chưa có tài khoản?</span>
        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink class="link" to="/register">Đăng ký độc giả</RouterLink>
      </div>
    </template>
  </AuthShell>
</template>