<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
import { useAuth } from "../composables/useAuth";
import {
  borrowApi,
  readerApi,
  reviewApi,
  staffApi,
} from "../services/api.service.js";
import { clearSession, getSession } from "../services/auth.service";

const router = useRouter();
const { user, isStaff } = useAuth();

const profile = ref(null);
const loading = ref(true);
const notice = ref("");
const stats = ref({ borrows: 0, active: 0, reviews: 0 });

const roleLabels = {
  admin: "Quản trị viên",
  staff: "Nhân viên thư viện",
  reader: "Độc giả",
};

const roleLabel = computed(
  () => roleLabels[user.value?.role] || "Độc giả"
);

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
      avatar: account.HinhAnh || "",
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
    avatar: account.HinhAnh || "",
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
      avatar: data.HinhAnh || "",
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
    avatar: data.HinhAnh || "",
  };
}

async function loadStats() {
  if (isStaff.value || !user.value?.id) return;

  const requests = [
    borrowApi.findByReader(user.value.id),
    reviewApi.findByReader(user.value.id),
  ];

  const [borrowResult, reviewResult] = await Promise.allSettled(requests);

  const borrows =
    borrowResult.status === "fulfilled" && Array.isArray(borrowResult.value.data)
      ? borrowResult.value.data
      : [];
  const reviews =
    reviewResult.status === "fulfilled" && Array.isArray(reviewResult.value.data)
      ? reviewResult.value.data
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

onMounted(loadProfile);
</script>

<template>
  <div class="site">
    <SiteHeader />

    <main class="main page__main">
      <div class="shell">
        <div v-if="loading" class="state">
          <h3>Đang tải hồ sơ…</h3>
        </div>

        <div v-else-if="profile" class="page-section">
          <article class="profile-card">
            <div class="profile-card__cover"></div>

            <div class="profile-card__body">
              <div class="profile-card__top">
                <div class="profile-identity">
                  <div class="profile-avatar">
                    <img
                      v-if="profile.avatar"
                      :src="profile.avatar"
                      :alt="profile.name"
                    />
                    <span v-else>{{ profile.name.charAt(0).toUpperCase() }}</span>
                  </div>

                  <div class="profile-name">
                    <h2>{{ profile.name }}</h2>
                    <p>{{ profile.email }}</p>
                    <span class="profile-badge">{{ roleLabel }}</span>
                  </div>
                </div>

                <div class="page-header__actions">
                  <RouterLink
                    v-if="!isStaff"
                    class="btn btn--primary"
                    to="/borrowed"
                  >
                    Sách đã mượn
                  </RouterLink>
                  <RouterLink class="btn btn--ghost" to="/books">
                    Khám phá sách
                  </RouterLink>
                </div>
              </div>

              <p v-if="notice" class="profile-notice">{{ notice }}</p>

              <div class="profile-grid">
                <div class="profile-field">
                  <span>Mã tài khoản</span>
                  <strong>{{ profile.code }}</strong>
                </div>
                <div class="profile-field">
                  <span>Email</span>
                  <strong>{{ profile.email }}</strong>
                </div>
                <div class="profile-field">
                  <span>Số điện thoại</span>
                  <strong>{{ profile.phone }}</strong>
                </div>
                <div class="profile-field">
                  <span>Giới tính</span>
                  <strong>{{ profile.gender }}</strong>
                </div>
                <div class="profile-field">
                  <span>Ngày sinh</span>
                  <strong>{{ formatDate(profile.birthday) }}</strong>
                </div>
                <div class="profile-field">
                  <span>{{ profile.extraLabel }}</span>
                  <strong>{{ profile.extraValue }}</strong>
                </div>
                <div class="profile-field profile-field--wide">
                  <span>Địa chỉ</span>
                  <strong>{{ profile.address }}</strong>
                </div>
              </div>

              <div v-if="!isStaff" class="borrow-summary profile-summary">
                <article class="stat-card">
                  <span>Tổng phiếu mượn</span>
                  <strong>{{ stats.borrows }}</strong>
                </article>
                <article class="stat-card">
                  <span>Đang mượn</span>
                  <strong>{{ stats.active }}</strong>
                </article>
                <article class="stat-card">
                  <span>Đánh giá đã viết</span>
                  <strong>{{ stats.reviews }}</strong>
                </article>
              </div>

              <div class="profile-links">
                <RouterLink v-if="!isStaff" class="profile-link" to="/borrowed">
                  <div>
                    <strong>Tủ sách của tôi</strong>
                    <span>Theo dõi các phiếu mượn và lịch sử trả sách.</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </RouterLink>

                <RouterLink class="profile-link" to="/books">
                  <div>
                    <strong>Khám phá kho sách</strong>
                    <span>Tìm đầu sách mới và xem đánh giá từ bạn đọc.</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
