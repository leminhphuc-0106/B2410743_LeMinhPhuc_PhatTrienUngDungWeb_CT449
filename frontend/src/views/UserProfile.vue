<script setup>
// Import cac thu vien, component va dich vu ma component su dung.
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import StatusPill from "../components/StatusPill.vue";
import { useAuth } from "../composables/useAuth";
import {
  borrowApi,
  fineApi,
  readerApi,
  reviewApi,
  staffApi,
} from "../services/api.service.js";
import { clearSession, getSession } from "../services/auth.service";
import { resolveMediaUrl } from "../utils/media.js";

const router = useRouter();
const { user, isStaff } = useAuth();

// Khai bao du lieu phan ung dieu khien trang thai va noi dung hien thi.
const profile = ref(null);
const loading = ref(true);
const notice = ref("");
const stats = ref({ borrows: 0, active: 0, reviews: 0 });
const fines = ref([]);
const showPasswordForm = ref(false);
const passwordLoading = ref(false);
const passwordMessage = ref("");
const passwordError = ref("");
const passwordForm = reactive({ MatKhauCu: "", MatKhauMoi: "", XacNhan: "" });

const roleLabels = {
  admin: "Quản trị viên",
  staff: "Nhân viên thư viện",
  reader: "Độc giả",
};

// Gia tri hoac cau hinh duoc tinh toan va tai su dung cho giao dien.
const roleLabel = computed(
  () => roleLabels[user.value?.role] || "Độc giả"
);

const unpaidFines = computed(() =>
  fines.value.filter((fine) => fine.TrangThaiThanhToan !== "Đã thanh toán")
);

const unpaidFineTotal = computed(() =>
  unpaidFines.value.reduce((sum, fine) => sum + (Number(fine.SoTienPhat) || 0), 0)
);

function formatMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${new Intl.NumberFormat("vi-VN").format(amount)}₫`
    : "—";
}

// Ham xu ly nghiep vu, tuong tac nguoi dung va luong du lieu cua component.
function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

function sessionFallback() {
  const account = getSession()?.account || {};

  if (isStaff.value) {
    return {
      name: account.HoTenNV || account.Email || "Nhân viên",
      email: account.Email || "—",
      phone: account.SoDienThoai || "—",
      address: account.Diachi || "—",
      code: account.MSNV || account.id || "—",
      extraLabel: "Chức vụ",
      extraValue: roleLabel.value,
      gender: "—",
      birthday: "—",
      avatar: resolveMediaUrl(account.HinhAnh),
    };
  }

  return {
    name:
      [account.HoLot, account.Ten].filter(Boolean).join(" ") ||
      account.Email ||
      "Độc giả",
    email: account.Email || "—",
    phone: account.DienThoai || "—",
    address: account.DiaChi || "—",
    code: account.MaDocGia || account.id || "—",
    extraLabel: "Vai trò",
    extraValue: roleLabel.value,
    gender: account.Phai || "—",
    birthday: account.NgaySinh || "—",
    avatar: resolveMediaUrl(account.HinhAnh),
  };
}

function mapProfile(data) {
  if (isStaff.value) {
    return {
      name: data.HoTenNV || "Nhân viên",
      email: data.Email || "—",
      phone: data.SoDienThoai || "—",
      address: data.Diachi || "—",
      code: data.MSNV || "—",
      extraLabel: "Chức vụ",
      extraValue: roleLabels[data.ChucVu] || data.ChucVu || roleLabel.value,
      gender: "—",
      birthday: "—",
      avatar: resolveMediaUrl(data.HinhAnh),
    };
  }

  return {
    name: [data.HoLot, data.Ten].filter(Boolean).join(" ") || "Độc giả",
    email: data.Email || "—",
    phone: data.DienThoai || "—",
    address: data.DiaChi || "—",
    code: data.MaDocGia || "—",
    extraLabel: "Vai trò",
    extraValue: roleLabel.value,
    gender: data.Phai || "—",
    birthday: data.NgaySinh || "—",
    avatar: resolveMediaUrl(data.HinhAnh),
  };
}

async function loadStats() {
  if (isStaff.value || !user.value?.id) return;

  const requests = [
    borrowApi.findByReader(user.value.id),
    reviewApi.findByReader(user.value.id),
    fineApi.my(),
  ];

  const [borrowResult, reviewResult, fineResult] = await Promise.allSettled(requests);

  const borrows =
    borrowResult.status === "fulfilled" && Array.isArray(borrowResult.value.data)
      ? borrowResult.value.data
      : [];
  const reviews =
    reviewResult.status === "fulfilled" && Array.isArray(reviewResult.value.data)
      ? reviewResult.value.data
      : [];
  fines.value =
    fineResult.status === "fulfilled" && Array.isArray(fineResult.value.data)
      ? fineResult.value.data
      : [];

  stats.value = {
    borrows: borrows.length,
    active: borrows.filter((item) => !item.NgayTra).length,
    reviews: reviews.length,
  };
}

async function loadProfile() {
  loading.value = true;
  notice.value = "";

  try {
    const response = isStaff.value
      ? await staffApi.profile()
      : await readerApi.profile();

    profile.value = mapProfile(response.data);
  } catch (error) {
    if (error.status === 401) {
      clearSession();
      router.push({ path: "/login", query: { redirect: "/profile" } });
      return;
    }

    profile.value = sessionFallback();

    if (error.status === 403) {
      notice.value =
        "Hệ thống chỉ hiển thị thông tin cơ bản từ phiên đăng nhập của bạn.";
    } else {
      notice.value = error.message;
    }
  } finally {
    loading.value = false;
  }

  await loadStats();
}

async function changePassword() {
  passwordError.value = "";
  passwordMessage.value = "";

  if (!passwordForm.MatKhauCu || !passwordForm.MatKhauMoi) {
    passwordError.value = "Vui lòng nhập mật khẩu cũ và mật khẩu mới.";
    return;
  }

  if (passwordForm.MatKhauMoi.length < 6) {
    passwordError.value = "Mật khẩu mới phải có ít nhất 6 ký tự.";
    return;
  }

  if (passwordForm.MatKhauMoi !== passwordForm.XacNhan) {
    passwordError.value = "Xác nhận mật khẩu không khớp.";
    return;
  }

  passwordLoading.value = true;

  try {
    const api = isStaff.value ? staffApi : readerApi;
    await api.changePassword({
      MatKhauCu: passwordForm.MatKhauCu,
      MatKhauMoi: passwordForm.MatKhauMoi,
    });

    passwordMessage.value = "Đổi mật khẩu thành công.";
    passwordForm.MatKhauCu = "";
    passwordForm.MatKhauMoi = "";
    passwordForm.XacNhan = "";
    showPasswordForm.value = false;
  } catch (error) {
    passwordError.value = error.message;
  } finally {
    passwordLoading.value = false;
  }
}

// Thiet lap vong doi hoac theo doi thay doi de dong bo du lieu va su kien.
onMounted(loadProfile);
</script>

<template>
  <!-- Khoi bo cuc: .site -->
  <div class="site">
    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <SiteHeader />

    <!-- Vung noi dung chinh cua trang. -->
    <main class="main page__main">
      <!-- Khoi bo cuc: .shell -->
      <div class="shell">
        <!-- Khoi bo cuc: .state -->
        <div v-if="loading" class="state">
          <h3>Đang tải hồ sơ…</h3>
        </div>

        <!-- Khoi bo cuc: .page-section -->
        <div v-else-if="profile" class="page-section">
          <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
          <article class="profile-card">
            <!-- Khoi bo cuc: .profile-card__cover -->
            <div class="profile-card__cover"></div>

            <!-- Khoi bo cuc: .profile-card__body -->
            <div class="profile-card__body">
              <!-- Khoi bo cuc: .profile-card__top -->
              <div class="profile-card__top">
                <!-- Khoi bo cuc: .profile-identity -->
                <div class="profile-identity">
                  <!-- Khoi bo cuc: .profile-avatar -->
                  <div class="profile-avatar">
                    <img
                      v-if="profile.avatar"
                      :src="profile.avatar"
                      :alt="profile.name"
                    />
                    <span v-else>{{ profile.name.charAt(0).toUpperCase() }}</span>
                  </div>

                  <!-- Khoi bo cuc: .profile-name -->
                  <div class="profile-name">
                    <h2>{{ profile.name }}</h2>
                    <p>{{ profile.email }}</p>
                    <span class="profile-badge">{{ roleLabel }}</span>
                  </div>
                </div>

                <!-- Khoi bo cuc: .page-header__actions -->
                <div class="page-header__actions">
                  <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
                  <RouterLink
                    v-if="!isStaff"
                    class="btn btn--primary"
                    to="/borrowed"
                  >
                    Sách đã mượn
                  </RouterLink>
                  <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
                  <RouterLink class="btn btn--ghost" to="/books">
                    Khám phá sách
                  </RouterLink>
                  <!-- Nut thao tac -->
                  <button
                    class="btn btn--ghost"
                    type="button"
                    @click="showPasswordForm = !showPasswordForm"
                  >
                    Đổi mật khẩu
                  </button>
                </div>
              </div>

              <p v-if="notice" class="profile-notice">{{ notice }}</p>

              <!-- Khoi bo cuc: .profile-notice -->
              <div v-if="showPasswordForm" class="profile-notice" style="margin-bottom: 16px">
                <!-- Khoi bo cuc: .admin-form__grid -->
                <div class="admin-form__grid">
                  <!-- Truong du lieu: .field -->
                  <label class="field">
                    <span class="field__label">Mật khẩu cũ</span>
                    <input
                      v-model="passwordForm.MatKhauCu"
                      class="field__input"
                      type="password"
                    />
                  </label>
                  <!-- Truong du lieu: .field -->
                  <label class="field">
                    <span class="field__label">Mật khẩu mới</span>
                    <input
                      v-model="passwordForm.MatKhauMoi"
                      class="field__input"
                      type="password"
                    />
                  </label>
                  <!-- Truong du lieu: .field -->
                  <label class="field">
                    <span class="field__label">Xác nhận mật khẩu mới</span>
                    <input
                      v-model="passwordForm.XacNhan"
                      class="field__input"
                      type="password"
                    />
                  </label>
                </div>

                <p v-if="passwordError" style="color: #b42318">{{ passwordError }}</p>
                <p v-if="passwordMessage" style="color: #067647">{{ passwordMessage }}</p>

                <!-- Nut thao tac -->
                <button
                  class="btn btn--primary"
                  type="button"
                  :disabled="passwordLoading"
                  @click="changePassword"
                >
                  {{ passwordLoading ? "Đang lưu..." : "Cập nhật mật khẩu" }}
                </button>
              </div>

              <!-- Khoi bo cuc: .profile-grid -->
              <div class="profile-grid">
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>Mã tài khoản</span>
                  <strong>{{ profile.code }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>Email</span>
                  <strong>{{ profile.email }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>Số điện thoại</span>
                  <strong>{{ profile.phone }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>Giới tính</span>
                  <strong>{{ profile.gender }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>Ngày sinh</span>
                  <strong>{{ formatDate(profile.birthday) }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field">
                  <span>{{ profile.extraLabel }}</span>
                  <strong>{{ profile.extraValue }}</strong>
                </div>
                <!-- Khoi bo cuc: .profile-field -->
                <div class="profile-field profile-field--wide">
                  <span>Địa chỉ</span>
                  <strong>{{ profile.address }}</strong>
                </div>
              </div>

              <!-- Khoi bo cuc: .borrow-summary -->
              <div v-if="!isStaff" class="borrow-summary profile-summary">
                <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
                <article class="stat-card">
                  <span>Tổng phiếu mượn</span>
                  <strong>{{ stats.borrows }}</strong>
                </article>
                <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
                <article class="stat-card">
                  <span>Đang mượn</span>
                  <strong>{{ stats.active }}</strong>
                </article>
                <!-- Thanh phan hien thi mot muc du lieu doc lap. -->
                <article class="stat-card">
                  <span>Đánh giá đã viết</span>
                  <strong>{{ stats.reviews }}</strong>
                </article>
              </div>

              <!-- Khoi bo cuc: .profile-links -->
              <div class="profile-links">
                <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
                <RouterLink v-if="!isStaff" class="profile-link" to="/borrowed">
                  <!-- Khoi bo cuc -->
                  <div>
                    <strong>Tủ sách của tôi</strong>
                    <span>Theo dõi các phiếu mượn và lịch sử trả sách.</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </RouterLink>

                <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
                <RouterLink class="profile-link" to="/books">
                  <!-- Khoi bo cuc -->
                  <div>
                    <strong>Khám phá kho sách</strong>
                    <span>Tìm đầu sách mới và xem đánh giá từ bạn đọc.</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </RouterLink>
              </div>

              <!-- Khoi bo cuc: .profile-links -->
              <div v-if="!isStaff" class="profile-links" style="margin-top: 16px">
                <!-- Khoi bo cuc: .profile-link -->
                <div class="profile-link" style="cursor: default">
                  <!-- Khoi bo cuc -->
                  <div>
                    <strong>Phiếu phạt của tôi</strong>
                    <span v-if="!fines.length">Bạn chưa có phiếu phạt nào.</span>
                    <span v-else>
                      {{ unpaidFines.length }} phiếu chưa thanh toán ·
                      {{ formatMoney(unpaidFineTotal) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Khoi bo cuc: .borrow-list -->
              <div v-if="!isStaff && fines.length" class="borrow-list" style="margin-top: 12px">
                <!-- Khoi thong tin: .borrow-card -->
                <article v-for="fine in fines" :key="fine.MaPhat" class="borrow-card">
                  <!-- Khoi bo cuc: .borrow-card__main -->
                  <div class="borrow-card__main">
                    <span class="borrow-card__code">{{ fine.LyDoPhat || "Vi phạm" }}</span>
                    <span class="borrow-card__title">{{ fine.TenSach || "—" }}</span>
                  </div>
                  <!-- Khoi bo cuc: .borrow-card__meta -->
                  <div class="borrow-card__meta">
                    <span>Số tiền</span>
                    <strong>{{ formatMoney(fine.SoTienPhat) }}</strong>
                  </div>
                  <!-- Khoi bo cuc: .borrow-card__meta -->
                  <div class="borrow-card__meta">
                    <span>Ngày phạt</span>
                    <strong>{{ formatDate(fine.NgayPhat) }}</strong>
                  </div>
                  <!-- Component: StatusPill -->
                  <StatusPill
                    :label="fine.TrangThaiThanhToan || 'Chưa thanh toán'"
                    :tone="fine.TrangThaiThanhToan === 'Đã thanh toán' ? 'success' : 'warning'"
                  />
                </article>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>

    <!-- Component con cung cap giao dien hoac du lieu theo chuc nang cu the. -->
    <SiteFooter />
  </div>
</template>