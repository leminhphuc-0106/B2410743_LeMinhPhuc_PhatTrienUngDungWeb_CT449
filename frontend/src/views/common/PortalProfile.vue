<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import { useAuth } from "../../composables/useAuth";
import { staffApi } from "../../services/api.service.js";
import { clearSession, getSession } from "../../services/auth.service";
import { portalBasePath } from "../../utils/roles.js";
import { resolveMediaUrl } from "../../utils/media.js";

const router = useRouter();
const { role } = useAuth();

const loading = ref(true);
const notice = ref("");
const profile = ref(null);
const editingPhone = ref(false);
const phoneSaving = ref(false);
const phoneDraft = ref("");
const phoneError = ref("");
const phoneMessage = ref("");

const roleLabels = {
  admin: "Quản trị viên",
  staff: "Nhân viên thư viện",
};

const roleLabel = computed(() => roleLabels[role.value] || "Nhân viên");

function roleValue(value) {
  return roleLabels[value] || value || roleLabel.value;
}

function sessionFallback() {
  const account = getSession()?.account || {};

  return {
    name: account.HoTenNV || account.Email || "Nhân viên",
    email: account.Email || "—",
    phone: account.SoDienThoai || "—",
    address: account.Diachi || "—",
    extraLabel: "Chức vụ",
    extraValue: roleValue(account.ChucVu),
    avatar: resolveMediaUrl(account.HinhAnh),
  };
}

function mapProfile(data) {
  return {
    name: data.HoTenNV || "Nhân viên",
    email: data.Email || "—",
    phone: data.SoDienThoai || "—",
    address: data.Diachi || "—",
    extraLabel: "Chức vụ",
    extraValue: roleValue(data.ChucVu),
    avatar: resolveMediaUrl(data.HinhAnh),
  };
}

async function loadProfile() {
  loading.value = true;
  notice.value = "";

  try {
    const response = await staffApi.profile();
    profile.value = mapProfile(response.data);
  } catch (error) {
    if (error.status === 401) {
      clearSession();
      router.push({
        path: "/login",
        query: { redirect: `${portalBasePath(role.value)}/profile` },
      });
      return;
    }

    profile.value = sessionFallback();
    notice.value =
      error.status === 403
        ? "Hệ thống chỉ hiển thị thông tin cơ bản từ phiên đăng nhập của bạn."
        : error.message;
  } finally {
    loading.value = false;
  }
}

function startPhoneEdit() {
  phoneError.value = "";
  phoneMessage.value = "";
  phoneDraft.value = profile.value?.phone === "—" ? "" : profile.value?.phone || "";
  editingPhone.value = true;
}

function cancelPhoneEdit() {
  if (phoneSaving.value) return;

  editingPhone.value = false;
  phoneError.value = "";
}

async function savePhone() {
  const phone = phoneDraft.value.trim();
  phoneError.value = "";
  phoneMessage.value = "";

  if (!phone) {
    phoneError.value = "Vui lòng nhập số điện thoại.";
    return;
  }

  phoneSaving.value = true;

  try {
    await staffApi.updateProfile({ SoDienThoai: phone });
    profile.value = { ...profile.value, phone };
    editingPhone.value = false;
    phoneMessage.value = "Cập nhật số điện thoại thành công.";
  } catch (error) {
    phoneError.value = error.message;
  } finally {
    phoneSaving.value = false;
  }
}

onMounted(loadProfile);
</script>

<template>
  <div class="portal-profile">
    <PortalPageHeader eyebrow="Tài khoản" title="Hồ sơ cá nhân" />

    <div v-if="loading" class="admin-empty">
      <i class="bi bi-hourglass-split" aria-hidden="true"></i>
      <strong>Đang tải hồ sơ…</strong>
    </div>

    <article v-else-if="profile" class="profile-card">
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
            <button
              v-if="!editingPhone"
              class="btn btn--ghost"
              type="button"
              @click="startPhoneEdit"
            >
              Sửa số điện thoại
            </button>
          </div>
        </div>

        <p v-if="notice" class="profile-notice">{{ notice }}</p>

        <div class="profile-grid">
          <div class="profile-field">
            <span>Email</span>
            <strong>{{ profile.email }}</strong>
          </div>

          <div class="profile-field">
            <span>Số điện thoại</span>
            <form
              v-if="editingPhone"
              class="profile-phone-edit"
              @submit.prevent="savePhone"
            >
              <input
                v-model="phoneDraft"
                class="field__input"
                type="tel"
                autocomplete="tel"
                aria-label="Số điện thoại"
                required
              />
              <p
                v-if="phoneError"
                class="profile-phone-edit__message profile-phone-edit__message--error"
                role="alert"
              >
                {{ phoneError }}
              </p>
              <div class="profile-phone-edit__actions">
                <button
                  class="btn btn--primary"
                  type="submit"
                  :disabled="phoneSaving"
                >
                  {{ phoneSaving ? "Đang lưu..." : "Lưu" }}
                </button>
                <button
                  class="btn btn--ghost"
                  type="button"
                  :disabled="phoneSaving"
                  @click="cancelPhoneEdit"
                >
                  Hủy
                </button>
              </div>
            </form>
            <strong v-else>{{ profile.phone }}</strong>
            <p
              v-if="phoneMessage"
              class="profile-phone-edit__message"
              role="status"
            >
              {{ phoneMessage }}
            </p>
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
      </div>
    </article>
  </div>
</template>
