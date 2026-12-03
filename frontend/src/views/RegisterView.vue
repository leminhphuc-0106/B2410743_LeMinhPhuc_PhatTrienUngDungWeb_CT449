<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, reactive, ref } from 'vue'
import AuthShell from '../components/AuthShell.vue'
import { authApi } from '../services/api.service.js'

const features = [
  'Tạo tài khoản độc giả trong vài phút',
  'Mượn sách và gia hạn trực tuyến',
  'Nhận thông báo về phiếu mượn và phí phạt',
]

const form = reactive({
  HoLot: '',
  Ten: '',
  Email: '',
  NgaySinh: '',
  Phai: '',
  DienThoai: '',
  DiaChi: '',
  MatKhau: '',
  XacNhanMatKhau: '',
})

const errors = reactive({})
// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const serverError = ref('')
const loading = ref(false)
const showPassword = ref(false)
const registered = ref(null)

const today = new Date().toISOString().slice(0, 10)

// Tính điểm cường độ mật khẩu theo độ dài và các loại ký tự.
// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const passwordStrength = computed(() => {
  const value = form.MatKhau
  let score = 0

  if (value.length >= 6) score += 1
  if (value.length >= 10) score += 1
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1

  return score
})

const strengthLabel = computed(
  // Chuyển điểm cường độ thành nhãn hiển thị cho người dùng.
  () => ['Rất yếu', 'Yếu', 'Trung bình', 'Khá', 'Mạnh'][passwordStrength.value]
)

// Xóa thông báo lỗi tại một trường của biểu mẫu.
// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function clearError(key) {
  delete errors[key]
}

// Kiểm tra dữ liệu đăng ký và gán thông báo lỗi tương ứng.
function validate() {
  Object.keys(errors).forEach((key) => delete errors[key])

  if (!form.HoLot.trim()) errors.HoLot = 'Vui lòng nhập họ lót.'
  if (!form.Ten.trim()) errors.Ten = 'Vui lòng nhập tên.'

  if (!form.Email.trim()) {
    errors.Email = 'Vui lòng nhập email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.Email.trim())) {
    errors.Email = 'Email không hợp lệ.'
  }

  if (form.NgaySinh && form.NgaySinh > today) {
    errors.NgaySinh = 'Ngày sinh không hợp lệ.'
  }

  if (form.DienThoai.trim() && !/^[0-9+\s.-]{8,15}$/.test(form.DienThoai.trim())) {
    errors.DienThoai = 'Số điện thoại không hợp lệ.'
  }

  if (!form.MatKhau) {
    errors.MatKhau = 'Vui lòng nhập mật khẩu.'
  } else if (form.MatKhau.length < 6) {
    errors.MatKhau = 'Mật khẩu cần ít nhất 6 ký tự.'
  }

  if (form.XacNhanMatKhau !== form.MatKhau) {
    errors.XacNhanMatKhau = 'Mật khẩu xác nhận không khớp.'
  }

  return Object.keys(errors).length === 0
}

// Gửi dữ liệu đăng ký và xử lý trạng thái thành công hoặc lỗi.
async function handleSubmit() {
  serverError.value = ''

  if (!validate()) return

  loading.value = true

  try {
    const payload = {
      HoLot: form.HoLot.trim(),
      Ten: form.Ten.trim(),
      Email: form.Email.trim(),
      MatKhau: form.MatKhau,
    }

    if (form.NgaySinh) payload.NgaySinh = form.NgaySinh
    if (form.Phai) payload.Phai = form.Phai
    if (form.DienThoai.trim()) payload.DienThoai = form.DienThoai.trim()
    if (form.DiaChi.trim()) payload.DiaChi = form.DiaChi.trim()

    const { data } = await authApi.registerReader(payload)

    registered.value = data.data || { Email: payload.Email }
  } catch (error) {
    serverError.value = error.message
  } finally {
    loading.value = false
  }
}
</script>


<template>
  <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
  <AuthShell
    eyebrow="Tạo tài khoản"
    headline="Bắt đầu hành trình<br /><em>đọc sách.</em>"
    description="Đăng ký tài khoản độc giả để mượn sách, theo dõi phiếu mượn và kết nối với thư viện chỉ trong vài bước."
    :features="features"
    portal="Cổng độc giả"
    brand-to="/login"
  >
    <template v-if="registered">
      <!-- Khoi bo cuc: .auth-success -->
      <div class="auth-success">
        <span class="auth-success__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.5l2.5 2.5 4.5-5" />
          </svg>
        </span>
        <h2>Đăng ký thành công</h2>
        <p>Tài khoản độc giả của bạn đã được tạo.</p>

        <!-- Khoi bo cuc: .auth-success__account -->
        <div class="auth-success__account">
          <!-- Danh sach thong tin -->
          <dl>
            <dt>Họ tên</dt>
            <dd>{{ [registered.HoLot, registered.Ten].filter(Boolean).join(' ') || '—' }}</dd>
            <dt>Email</dt>
            <dd>{{ registered.Email }}</dd>
            <dt>Mã độc giả</dt>
            <dd>{{ registered.MaDocGia || '—' }}</dd>
          </dl>
        </div>

        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink class="btn btn--primary" to="/login">Đến trang đăng nhập</RouterLink>
      </div>
    </template>

    <template v-else>
      <!-- Thanh phan bo cuc hoac dieu huong quan trong cua trang. -->
      <header class="auth__panel-head">
        <span class="eyebrow">Đăng ký độc giả</span>
        <h2 class="auth__title">Tạo tài khoản mới</h2>
        <p class="auth__subtitle">
          Điền thông tin bên dưới. Các trường có dấu * là bắt buộc.
        </p>
      </header>

      <!-- Bieu mau thu thap va gui du lieu nguoi dung. -->
      <form class="auth-form" novalidate @submit.prevent="handleSubmit">
        <!-- Khoi bo cuc: .form-alert -->
        <div v-if="serverError" class="form-alert form-alert--error" role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16h.01" />
          </svg>
          <span>{{ serverError }}</span>
        </div>

        <!-- Khoi bo cuc: .row -->
        <div class="row g-3">
          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-holot">Họ lót *</label>
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-holot"
              v-model="form.HoLot"
              class="field__input form-control"
              :class="{ 'is-invalid': errors.HoLot }"
              type="text"
              name="HoLot"
              placeholder="Nguyễn Lê"
              autocomplete="given-name"
              @input="clearError('HoLot')"
            />
            <span v-if="errors.HoLot" class="field__error">{{ errors.HoLot }}</span>
          </div>

          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-ten">Tên *</label>
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-ten"
              v-model="form.Ten"
              class="field__input form-control"
              :class="{ 'is-invalid': errors.Ten }"
              type="text"
              name="Ten"
              placeholder="Minh Phúc"
              autocomplete="family-name"
              @input="clearError('Ten')"
            />
            <span v-if="errors.Ten" class="field__error">{{ errors.Ten }}</span>
          </div>
        </div>

        <!-- Khoi bo cuc: .field -->
        <div class="field">
          <!-- Nhan mo ta truong du lieu tuong ung. -->
          <label class="field__label" for="reg-email">Email *</label>
          <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
          <input
            id="reg-email"
            v-model="form.Email"
            class="field__input form-control"
            :class="{ 'is-invalid': errors.Email }"
            type="email"
            name="Email"
            placeholder="ban@example.com"
            autocomplete="email"
            @input="clearError('Email')"
          />
          <span v-if="errors.Email" class="field__error">{{ errors.Email }}</span>
        </div>

        <!-- Khoi bo cuc: .row -->
        <div class="row g-3">
          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-ngaysinh">Ngày sinh</label>
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-ngaysinh"
              v-model="form.NgaySinh"
              class="field__input form-control"
              :class="{ 'is-invalid': errors.NgaySinh }"
              type="date"
              name="NgaySinh"
              :max="today"
              @input="clearError('NgaySinh')"
            />
            <span v-if="errors.NgaySinh" class="field__error">{{ errors.NgaySinh }}</span>
          </div>

          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-phai">Giới tính</label>
            <!-- Truong nguoi dung chon hoac nhap thong tin chi tiet. -->
            <select id="reg-phai" v-model="form.Phai" class="field__input form-select" name="Phai">
              <option value="">Chọn</option>
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </select>
          </div>
        </div>

        <!-- Khoi bo cuc: .row -->
        <div class="row g-3">
          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-dienthoai">Điện thoại</label>
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-dienthoai"
              v-model="form.DienThoai"
              class="field__input form-control"
              :class="{ 'is-invalid': errors.DienThoai }"
              type="tel"
              name="DienThoai"
              placeholder="0901 234 567"
              autocomplete="tel"
              @input="clearError('DienThoai')"
            />
            <span v-if="errors.DienThoai" class="field__error">{{ errors.DienThoai }}</span>
          </div>

          <!-- Khoi bo cuc: .field -->
          <div class="field col-12 col-md-6">
            <!-- Nhan mo ta truong du lieu tuong ung. -->
            <label class="field__label" for="reg-diachi">Địa chỉ</label>
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-diachi"
              v-model="form.DiaChi"
              class="field__input form-control"
              type="text"
              name="DiaChi"
              placeholder="Cần Thơ"
              autocomplete="address-level2"
            />
          </div>
        </div>

        <!-- Khoi bo cuc: .field -->
        <div class="field">
          <!-- Nhan mo ta truong du lieu tuong ung. -->
          <label class="field__label" for="reg-password">Mật khẩu *</label>
          <!-- Khoi bo cuc: .field__control -->
          <div class="field__control">
            <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
            <input
              id="reg-password"
              v-model="form.MatKhau"
              class="field__input field__input--password form-control"
              :class="{ 'is-invalid': errors.MatKhau }"
              :type="showPassword ? 'text' : 'password'"
              name="MatKhau"
              placeholder="Tối thiểu 6 ký tự"
              autocomplete="new-password"
              @input="clearError('MatKhau')"
            />
            <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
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
          <span v-if="errors.MatKhau" class="field__error">{{ errors.MatKhau }}</span>

          <!-- Khoi bo cuc: .strength -->
          <div v-if="form.MatKhau" class="strength">
            <!-- Khoi bo cuc: .strength__track -->
            <div class="strength__track" aria-hidden="true">
              <span
                v-for="step in 4"
                :key="step"
                class="strength__bar"
                :class="{ 'is-on': step <= passwordStrength }"
              ></span>
            </div>
            <span class="strength__label">{{ strengthLabel }}</span>
          </div>
        </div>

        <!-- Khoi bo cuc: .field -->
        <div class="field">
          <!-- Nhan mo ta truong du lieu tuong ung. -->
          <label class="field__label" for="reg-confirm">Xác nhận mật khẩu *</label>
          <!-- Truong nhap du lieu hoac dieu kien tim kiem/loc. -->
          <input
            id="reg-confirm"
            v-model="form.XacNhanMatKhau"
            class="field__input form-control"
            :class="{ 'is-invalid': errors.XacNhanMatKhau }"
            type="password"
            name="XacNhanMatKhau"
            placeholder="Nhập lại mật khẩu"
            autocomplete="new-password"
            @input="clearError('XacNhanMatKhau')"
          />
          <span v-if="errors.XacNhanMatKhau" class="field__error">{{ errors.XacNhanMatKhau }}</span>
        </div>

        <!-- Nut kich hoat mot hanh dong cua nguoi dung. -->
        <button class="btn btn--primary" type="submit" :disabled="loading">
          <span v-if="loading" class="btn__spinner" aria-hidden="true"></span>
          {{ loading ? 'Đang tạo tài khoản…' : 'Tạo tài khoản' }}
        </button>
      </form>

      <!-- Khoi bo cuc: .auth__switch -->
      <div class="auth__switch">
        <span>Đã có tài khoản?</span>
        <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
        <RouterLink class="link" to="/login">Đăng nhập</RouterLink>
      </div>
    </template>
  </AuthShell>
</template>