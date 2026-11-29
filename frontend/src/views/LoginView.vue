<script setup>
import { reactive, ref } from 'vue'
import AuthShell from '../components/AuthShell.vue'
import { authApi } from '../../services/api.service'
import { clearSession, saveSession } from '../../services/auth.service'

const features = [
  'Một cổng đăng nhập duy nhất',
  'Mượn và gia hạn sách trực tuyến',
  'Theo dõi lịch sử đọc và phiếu mượn',
]

const form = reactive({ Email: '', password: '' })
const errors = reactive({ Email: '', password: '' })
const serverError = ref('')
const loading = ref(false)
const showPassword = ref(false)
const account = ref(null)
const roleLabel = ref('')

// Kiểm tra email và mật khẩu trước khi gửi yêu cầu đăng nhập.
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

// Thử đăng nhập độc giả rồi nhân viên nếu tài khoản không thuộc độc giả.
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

// Xử lý đăng nhập, lưu phiên và cập nhật giao diện người dùng.
async function handleSubmit() {
  serverError.value = ''

  if (!validate()) return

  loading.value = true

  try {
    const { data, kind } = await login(form.Email.trim(), form.password)

    const isStaff = kind === 'staff'
    const isAdmin = isStaff && data.account.ChucVu === 'admin'

    roleLabel.value = isStaff
      ? isAdmin
        ? 'Quản trị viên'
        : 'Nhân viên'
      : 'Độc giả'

    saveSession({
      token: data.token,
      account: data.account,
      role: isAdmin ? 'admin' : kind,
    })

    account.value = data.account
  } catch (error) {
    serverError.value = error.message
  } finally {
    loading.value = false
  }
}

// Xóa phiên đăng nhập và khôi phục biểu mẫu về trạng thái ban đầu.
function handleLogout() {
  clearSession()
  account.value = null
  roleLabel.value = ''
  form.password = ''
}

// Tạo tên hiển thị phù hợp cho độc giả hoặc nhân viên.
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
  <AuthShell
    eyebrow="Cổng truy cập"
    headline="Mọi hành trình đọc<br /><em>bắt đầu từ đây.</em>"
    description="Đăng nhập để mượn sách, theo dõi phiếu mượn và quản lý hệ thống thư viện — tất cả trong một cổng truy cập duy nhất."
    :features="features"
    portal="Cổng truy cập"
    brand-to="/login"
  >
    <template v-if="account">
      <div class="auth-success">
        <span class="auth-success__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.5l2.5 2.5 4.5-5" />
          </svg>
        </span>
        <h2>Đăng nhập thành công</h2>
        <p>Chào mừng trở lại, {{ displayName() }}.</p>

        <div class="auth-success__account">
          <dl>
            <dt>Email</dt>
            <dd>{{ account.Email }}</dd>
            <dt v-if="account.MaDocGia">Mã độc giả</dt>
            <dd v-if="account.MaDocGia">{{ account.MaDocGia }}</dd>
            <dt v-if="account.MSNV">Mã nhân viên</dt>
            <dd v-if="account.MSNV">{{ account.MSNV }}</dd>
            <dt>Vai trò</dt>
            <dd>{{ roleLabel }}</dd>
          </dl>
        </div>

        <button class="btn btn--ghost" type="button" @click="handleLogout">
          Đăng xuất
        </button>
      </div>
    </template>

    <template v-else>
      <header class="auth__panel-head">
        <span class="eyebrow">Đăng nhập</span>
        <h2 class="auth__title">Chào mừng trở lại</h2>
        <p class="auth__subtitle">
          Nhập email và mật khẩu của bạn để tiếp tục.
        </p>
      </header>

      <form class="auth-form" novalidate @submit.prevent="handleSubmit">
        <div v-if="serverError" class="alert alert--error" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16h.01" />
          </svg>
          <span>{{ serverError }}</span>
        </div>

        <div class="field">
          <label class="field__label" for="login-email">Email</label>
          <div class="field__control">
            <input
              id="login-email"
              v-model="form.Email"
              class="field__input"
              :class="{ 'is-invalid': errors.Email }"
              type="email"
              name="email"
              placeholder="ban@example.com"
              autocomplete="email"
              @input="errors.Email = ''"
            />
          </div>
          <span v-if="errors.Email" class="field__error">{{ errors.Email }}</span>
        </div>

        <div class="field">
          <label class="field__label" for="login-password">Mật khẩu</label>
          <div class="field__control">
            <input
              id="login-password"
              v-model="form.password"
              class="field__input field__input--password"
              :class="{ 'is-invalid': errors.password }"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              placeholder="Nhập mật khẩu"
              autocomplete="current-password"
              @input="errors.password = ''"
            />
            <button
              class="field__toggle"
              type="button"
              :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
              @click="showPassword = !showPassword"
            >
              <svg v-if="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
                <path d="M9.9 5.2A9.9 9.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2" />
                <path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6" />
              </svg>
            </button>
          </div>
          <span v-if="errors.password" class="field__error">{{ errors.password }}</span>
        </div>

        <button class="btn btn--primary" type="submit" :disabled="loading">
          <span v-if="loading" class="btn__spinner" aria-hidden="true"></span>
          {{ loading ? 'Đang đăng nhập…' : 'Đăng nhập' }}
        </button>
      </form>

      <div class="auth__switch">
        <span>Chưa có tài khoản?</span>
        <RouterLink class="link" to="/register">Đăng ký độc giả</RouterLink>
      </div>
    </template>
  </AuthShell>
</template>
