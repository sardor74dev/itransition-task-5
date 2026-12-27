<script setup>
import { useAuthStore } from '../stores/auth.js'

const authStore = useAuthStore()

const emit = defineEmits(['logout'])
</script>

<template>
    <header class="navbar navbar-dark bg-dark">
        <div class="container dashboard-container gap-3">
            <RouterLink
                :to="{ name: 'users' }"
                class="navbar-brand mb-0"
            >
                User Management
            </RouterLink>
            <div class="d-flex align-items-center gap-3 ms-auto">
                <span
                    class="text-white small user-name"
                    :title="authStore.user?.email"
                >
                    {{ authStore.user?.name }}
                </span>
                <button
                    type="button"
                    class="btn btn-outline-light btn-sm text-nowrap"
                    :disabled="authStore.isLoading"
                    @click="emit('logout')"
                >
                    <i
                        class="bi bi-box-arrow-right me-1"
                        aria-hidden="true"
                    ></i>
                    Logout
                </button>
            </div>
        </div>
    </header>
</template>

<style scoped>
.user-name {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (max-width: 576px) {
    .user-name {
        display: none;
    }

    .navbar-brand {
        font-size: 1rem;
    }
}
</style>