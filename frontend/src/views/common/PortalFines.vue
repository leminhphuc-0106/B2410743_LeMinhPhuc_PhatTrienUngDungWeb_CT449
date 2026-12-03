<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import PortalModal from "../../components/common/PortalModal.vue";
import PortalPageHeader from "../../components/common/PortalPageHeader.vue";
import PortalPanel from "../../components/common/PortalPanel.vue";
import PortalStatCard from "../../components/common/PortalStatCard.vue";
import PortalTable from "../../components/common/PortalTable.vue";
import { useAuth } from "../../composables/useAuth.js";
import { bookApi, fineApi, readerApi } from "../../services/api.service.js";
import { formatDate, formatMoney, readerName } from "../../utils/format";

const { isAdmin, user } = useAuth();

const rows = ref([]);
const readers = ref([]);
const books = ref([]);
const loading = ref(true);
const error = ref("");
const notice = ref("");
const query = ref("");

const showForm = ref(false);
const submitting = ref(false);
const formError = ref("");

const blankForm = {
  MaDocGia: "",
  MaSach: "",
  LyDoPhat: "",
  SoTienPhat: "",
  TrangThaiThanhToan: "Chưa thanh toán",
};

const form = reactive({ ...blankForm });

const columns = [
  { key: "reader", label: "Độc giả" },
  { key: "book", label: "Sách" },
  { key: "reason", label: "Lý do" },
  { key: "amount", label: "Số tiền", align: "right", width: "130px" },
  { key: "date", label: "Ngày phạt", width: "120px" },
  { key: "status", label: "Thanh toán", width: "140px" },
  { key: "actions", label: "Thao tác", align: "right", width: "180px" },
];

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();

  if (!keyword) return rows.value;

  return rows.value.filter((row) =>
    [readerName(row), row.TenSach, row.LyDoPhat, row.TrangThaiThanhToan]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword))
  );
});

const unpaidTotal = computed(() =>
  rows.value
    .filter((row) => row.TrangThaiThanhToan !== "Đã thanh toán")
    .reduce((sum, row) => sum + (Number(row.SoTienPhat) || 0), 0)
);

function isPaid(row) {
  return row.TrangThaiThanhToan === "Đã thanh toán";
}

async function loadData() {
  loading.value = true;
  error.value = "";

  try {
    const [fines, readerList, bookList] = await Promise.all([
      fineApi.findAll(),
      readerApi.findAll(),
      bookApi.findAll(),
    ]);

    rows.value = Array.isArray(fines.data) ? fines.data : [];
    readers.value = Array.isArray(readerList.data) ? readerList.data : [];
    books.value = Array.isArray(bookList.data) ? bookList.data : [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  formError.value = "";
  Object.assign(form, blankForm);
  showForm.value = true;
}

function closeCreate() {
  if (submitting.value) return;
  showForm.value = false;
}

async function submitCreate() {
  formError.value = "";

  if (!form.MaDocGia) {
    formError.value = "Vui lòng chọn độc giả.";
    return;
  }

  if (!form.SoTienPhat || Number(form.SoTienPhat) <= 0) {
    formError.value = "Số tiền phạt phải lớn hơn 0.";
    return;
  }

  submitting.value = true;

  try {
    await fineApi.create({
      MaDocGia: form.MaDocGia,
      MaSach: form.MaSach || undefined,
      MaNV: user.value?.id || undefined,
      LyDoPhat: form.LyDoPhat.trim(),
      SoTienPhat: form.SoTienPhat,
      TrangThaiThanhToan: form.TrangThaiThanhToan,
    });

    showForm.value = false;
    notice.value = "Lập phiếu phạt thành công.";
    await loadData();
  } catch (err) {
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

async function recordPayment(row) {
  if (!window.confirm(`Ghi nhận đã thanh toán ${formatMoney(row.SoTienPhat)}?`)) {
    return;
  }

  error.value = "";
  notice.value = "";

  try {
    await fineApi.recordPayment(row.MaPhat);
    notice.value = "Ghi nhận thanh toán thành công.";
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

async function removeFine(row) {
  if (!window.confirm("Xóa phiếu phạt này?")) return;

  error.value = "";
  notice.value = "";

  try {
    await fineApi.delete(row.MaPhat);
    notice.value = "Xóa phiếu phạt thành công.";
    await loadData();
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(loadData);
</script>

<template>
  <!-- Khoi bo cuc -->
  <div>
    <!-- Component: PortalPageHeader -->
    <PortalPageHeader
      eyebrow="Quản lý vi phạm"
      title="Phiếu phạt"
      description="Lập phiếu phạt, theo dõi tình trạng thanh toán và ghi nhận thanh toán của độc giả."
    >
      <template #actions>
        <!-- Nut thao tac: .btn -->
        <button class="btn btn--primary" type="button" @click="openCreate">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Lập phiếu phạt
        </button>
        <!-- Nut thao tac: .btn -->
        <button class="btn btn--ghost" type="button" :disabled="loading" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Làm mới
        </button>
      </template>
    </PortalPageHeader>

    <!-- Khoi bo cuc: .admin-alert -->
    <div v-if="error" class="admin-alert" role="alert">
      <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
      <span>{{ error }}</span>
    </div>

    <!-- Khoi bo cuc: .admin-alert -->
    <div v-if="notice" class="admin-alert admin-alert--success" role="status">
      <i class="bi bi-check-circle" aria-hidden="true"></i>
      <span>{{ notice }}</span>
    </div>

    <!-- Khoi bo cuc: .admin-stats -->
    <div class="admin-stats">
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Tổng phiếu phạt"
        :value="rows.length"
        note="Phiếu phạt đã lập"
        note-icon="bi-receipt"
        icon="bi-cash-coin"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Chưa thanh toán"
        :value="rows.filter((row) => !isPaid(row)).length"
        note="Cần thu tiền"
        note-icon="bi-exclamation-circle"
        icon="bi-hourglass-split"
        :loading="loading"
      />
      <!-- Component: PortalStatCard -->
      <PortalStatCard
        label="Tổng tiền chưa thu"
        :value="formatMoney(unpaidTotal)"
        note="Số tiền còn nợ"
        note-icon="bi-wallet2"
        icon="bi-cash-stack"
        :loading="loading"
      />
    </div>

    <!-- Khoi bo cuc: .admin-toolbar -->
    <div class="admin-toolbar">
      <!-- Truong du lieu: .admin-search -->
      <label class="admin-search">
        <i class="bi bi-search" aria-hidden="true"></i>
        <input
          v-model="query"
          type="search"
          placeholder="Tìm theo độc giả, sách, lý do…"
          aria-label="Tìm phiếu phạt"
        />
      </label>
      <span class="admin-toolbar__meta">
        Hiển thị <strong>{{ filtered.length }}</strong> / {{ rows.length }} phiếu
      </span>
    </div>

    <!-- Component: PortalPanel -->
    <PortalPanel flush>
      <!-- Component: PortalTable -->
      <PortalTable
        :columns="columns"
        :rows="filtered"
        row-key="MaPhat"
        :loading="loading"
        empty-text="Chưa có phiếu phạt nào."
      >
        <template #cell-reader="{ row }">
          <!-- Khoi bo cuc: .admin-person__text -->
          <div class="admin-person__text">
            <strong>{{ readerName(row) }}</strong>
            <span>{{ row.Email || "—" }}</span>
          </div>
        </template>

        <template #cell-book="{ row }">
          <span class="admin-cell-strong">{{ row.TenSach || "—" }}</span>
        </template>

        <template #cell-reason="{ row }">
          <span class="admin-cell-muted">{{ row.LyDoPhat || "—" }}</span>
        </template>

        <template #cell-amount="{ row }">
          <span class="admin-cell-strong">{{ formatMoney(row.SoTienPhat) }}</span>
        </template>

        <template #cell-date="{ row }">
          <span class="admin-cell-muted">{{ formatDate(row.NgayPhat) }}</span>
        </template>

        <template #cell-status="{ row }">
          <span
            class="admin-tag"
            :class="isPaid(row) ? 'admin-tag--ok' : 'admin-tag--warn'"
          >
            {{ row.TrangThaiThanhToan || "Chưa thanh toán" }}
          </span>
        </template>

        <template #cell-actions="{ row }">
          <!-- Khoi bo cuc -->
          <div style="display: flex; gap: 6px; justify-content: flex-end;">
            <!-- Nut thao tac -->
            <button
              v-if="!isPaid(row)"
              class="btn btn--primary btn--sm"
              type="button"
              @click="recordPayment(row)"
            >
              Thanh toán
            </button>
            <!-- Nut thao tac -->
            <button
              v-if="isAdmin"
              class="btn btn--ghost btn--sm"
              type="button"
              @click="removeFine(row)"
            >
              Xóa
            </button>
          </div>
        </template>
      </PortalTable>
    </PortalPanel>

    <!-- Component: PortalModal -->
    <PortalModal
      v-if="showForm"
      title="Lập phiếu phạt"
      description="Ghi nhận vi phạm và số tiền phạt của độc giả."
      @close="closeCreate"
    >
      <!-- Bieu mau nhap lieu: .admin-form -->
      <form class="admin-form" @submit.prevent="submitCreate">
        <!-- Khoi bo cuc: .admin-alert -->
        <div v-if="formError" class="admin-alert" role="alert">
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
          <span>{{ formError }}</span>
        </div>

        <!-- Khoi bo cuc: .admin-form__grid -->
        <div class="admin-form__grid">
          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">
              Độc giả <span class="admin-form__required">*</span>
            </span>
            <select v-model="form.MaDocGia" class="field__input" required>
              <option value="">Chọn độc giả</option>
              <option v-for="r in readers" :key="r.MaDocGia" :value="r.MaDocGia">
                {{ readerName(r) }} — {{ r.Email }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Sách liên quan</span>
            <select v-model="form.MaSach" class="field__input">
              <option value="">Không chọn</option>
              <option v-for="b in books" :key="b.MaSach" :value="b.MaSach">
                {{ b.TenSach }}
              </option>
            </select>
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Số tiền phạt (₫)</span>
            <input
              v-model="form.SoTienPhat"
              class="field__input"
              type="number"
              min="0"
              step="1000"
              placeholder="50000"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field admin-form__full">
            <span class="field__label">Lý do phạt</span>
            <input
              v-model="form.LyDoPhat"
              class="field__input"
              type="text"
              placeholder="Ví dụ: Trả sách quá hạn"
            />
          </label>

          <!-- Truong du lieu: .field -->
          <label class="field">
            <span class="field__label">Trạng thái thanh toán</span>
            <select v-model="form.TrangThaiThanhToan" class="field__input">
              <option value="Chưa thanh toán">Chưa thanh toán</option>
              <option value="Đã thanh toán">Đã thanh toán</option>
            </select>
          </label>
        </div>
      </form>

      <template #footer>
        <!-- Nut thao tac: .btn -->
        <button class="btn btn--ghost" type="button" :disabled="submitting" @click="closeCreate">
          Hủy
        </button>
        <!-- Nut thao tac -->
        <button
          class="btn btn--primary"
          type="button"
          :disabled="submitting"
          @click="submitCreate"
        >
          <span v-if="submitting" class="btn__spinner" aria-hidden="true"></span>
          {{ submitting ? "Đang lưu..." : "Lập phiếu phạt" }}
        </button>
      </template>
    </PortalModal>
  </div>
</template>
