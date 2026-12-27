<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const authStore = useAuthStore()

const errorMessage = ref('')

async function handleLogout() {
    errorMessage.value = ''

    try {
        await authStore.logout()
        await router.replace({ name: 'login' })
    } catch {
        errorMessage.value = 'Unable to log out. Try again.'
    }
}
</script>

<template>
    <main class="container py-5">
        <h1>Users</h1>
        <p>Welcome, {{ authStore.user?.name }}</p>
        <p>Email: {{ authStore.user?.email }}</p>
        <p>Status: {{ authStore.user?.status }}</p>
        <p v-if="errorMessage" class="text-danger">
            {{ errorMessage }}
        </p>
        <button
            class="btn btn-outline-danger"
            :disabled="authStore.isLoading"
            @click="handleLogout"
        >
            Logout
        </button>
    </main>
</template>