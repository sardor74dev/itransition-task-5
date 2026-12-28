<script setup>
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { getErrorMessage } from '../utils/apiErrors.js'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({
    email: '',
    password: '',
})

const errorMessage = ref('')
const successMessage = ref(
    route.query.registered === 'true'
        ? 'Registration successful. Please check your email.'
        : ''
)

const sessionMessages = {
    ACCOUNT_BLOCKED: 'Your account has been blocked.',
    ACCOUNT_DELETED: 'Your account has been deleted.',
    SESSION_INVALID: 'Your session is no longer valid. Please sign in again.',
    AUTH_REQUIRED: 'Please sign in to continue.',
}

const sessionMessage = computed(() => {
    return sessionMessages[route.query.reason] || ''
})

async function handleLogin() {
    errorMessage.value = ''
    successMessage.value = ''

    try {
        await authStore.login({
            email: form.email.trim(),
            password: form.password,
        })

        await router.replace({ name: 'users' })
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    }
}
</script>

<template>
    <main class="auth-page">
        <div class="auth-container">
            <h1 class="h3 mb-2">Sign in</h1>
            <p class="text-secondary mb-4">
                Sign in to manage users.
            </p>
            <div
                v-if="successMessage"
                class="text-success small mb-3"
                role="status"
            >
                {{ successMessage }}
            </div>
            <div
                v-if="errorMessage"
                class="text-danger small mb-3"
                role="alert"
            >
                {{ errorMessage }}
            </div>
            <div
                v-if="sessionMessage"
                class="alert alert-warning"
                role="alert"
            >
                {{ sessionMessage }}
            </div>
            <form @submit.prevent="handleLogin">
                <div class="mb-3">
                    <label for="email" class="form-label">
                        Email address
                    </label>
                    <input
                        id="email"
                        v-model="form.email"
                        type="email"
                        class="form-control"
                        autocomplete="email"
                        placeholder="name@example.com"
                        required
                    />
                </div>
                <div class="mb-4">
                    <label for="password" class="form-label">
                        Password
                    </label>
                    <input
                        id="password"
                        v-model="form.password"
                        type="password"
                        class="form-control"
                        autocomplete="current-password"
                        required
                    />
                </div>
                <button
                    type="submit"
                    class="btn btn-primary w-100"
                    :disabled="authStore.isLoading"
                >
                    {{ authStore.isLoading ? 'Signing in...' : 'Sign in' }}
                </button>
            </form>

            <p class="text-center text-secondary small mt-4 mb-0">
                Don't have an account?
                <RouterLink :to="{ name: 'register' }">
                    Sign up
                </RouterLink>
            </p>
        </div>
    </main>
</template>