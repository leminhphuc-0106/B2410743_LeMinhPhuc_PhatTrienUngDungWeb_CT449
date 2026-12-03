<script setup>
import { onBeforeUnmount, onMounted } from "vue";

const props = defineProps({
  title: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  size: {
    type: String,
    default: "md",
  },
});

const emit = defineEmits(["close"]);

const sizes = {
  sm: "440px",
  md: "580px",
  lg: "760px",
};

function onKeydown(event) {
  if (event.key === "Escape") {
    emit("close");
  }
}

onMounted(() => {
  document.addEventListener("keydown", onKeydown);
  document.body.classList.add("admin-modal-open");
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeydown);
  document.body.classList.remove("admin-modal-open");
});
</script>

<template>
  <Teleport to="body">
    <!-- Khoi bo cuc -->
    <div
      class="admin-modal"
      role="dialog"
      aria-modal="true"
    >
      <!-- Khoi bo cuc -->
      <div
        class="admin-modal__dialog"
        :style="{ maxWidth: sizes[props.size] || sizes.md }"
      >
        <!-- Phan dau cua khoi: .admin-modal__head -->
        <header class="admin-modal__head">
          <!-- Khoi bo cuc: .admin-modal__title -->
          <div class="admin-modal__title">
            <h2>{{ title }}</h2>
            <p v-if="description">{{ description }}</p>
          </div>
          <!-- Nut thao tac -->
          <button
            class="admin-modal__close"
            type="button"
            aria-label="Đóng"
            @click="emit('close')"
          >
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </header>

        <!-- Khoi bo cuc: .admin-modal__body -->
        <div class="admin-modal__body">
          <slot />
        </div>

        <!-- Phan chan cua khoi: .admin-modal__foot -->
        <footer v-if="$slots.footer" class="admin-modal__foot">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>
