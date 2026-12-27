<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { getErrorMessage } from '../utils/apiErrors.js'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
    name: '',
    email: '',
    password: '',
})

const errorMessage = ref('')

async function handleRegister() {
    errorMessage.value = ''

    try {
        await authStore.register({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
        })

        await router.replace({
            name: 'login',
            query: { registered: 'true' },
        })
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
    }
}
</script>

<template>
    <main class="auth-page">
        <div class="auth-container">
            <h1 class="h3 mb-2">Create an account</h1>
            <p class="text-secondary mb-4">
                Register to access user management.
            </p>
            <div
                v-if="errorMessage"
                class="text-danger small mb-3"
                role="alert"
            >
                {{ errorMessage }}
            </div>
            <form @submit.prevent="handleRegister">
                <div class="mb-3">
                    <label for="name" class="form-label">
                        Full name
                    </label>
                    <input
                        id="name"
                        v-model="form.name"
                        type="text"
                        class="form-control"
                        autocomplete="name"
                        required
                    />
                </div>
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
                        autocomplete="new-password"
                        required
                    />
                </div>
                <button
                    type="submit"
                    class="btn btn-primary w-100"
                    :disabled="authStore.isLoading"
                >
                    {{ authStore.isLoading ? 'Creating account...' : 'Sign up' }}
                </button>
            </form>
            <p class="text-center text-secondary small mt-4 mb-0">
                Already have an account?
                <RouterLink :to="{ name: 'login' }">
                    Sign in
                </RouterLink>
            </p>
        </div>
    </main>
</template>