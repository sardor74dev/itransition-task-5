<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

import { authService } from '../services/auth.service.js'
import { useAuthStore } from '../stores/auth.js'
import { getErrorMessage } from '../utils/apiErrors.js'

const route = useRoute()
const authStore = useAuthStore()

const token = computed(() => route.query.token)

const isValidToken = computed(() => {
  return (
    typeof token.value === 'string' &&
    /^[a-f0-9]{64}$/.test(token.value)
  )
})

const isLoading = ref(false)
const isVerified = ref(false)
const errorMessage = ref('')

async function handleVerification() {
  if (!isValidToken.value || isLoading.value || isVerified.value) {
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    await authService.verifyEmail(token.value)

    isVerified.value = true

    // Refresh the current user if authenticated
    if (authStore.isAuthenticated) {
      authStore.isInitialized = false

      try {
        await authStore.initialize()
      } catch (error) {
        console.error('Session refresh failed:', error)
      }
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <div class="auth-container">

      <template v-if="isVerified">
        <h1 class="h3 text-success mb-3">
          Email verified
        </h1>

        <p class="text-secondary mb-4">
          Your email verification has been completed.
        </p>

        <RouterLink
          :to="{
            name: authStore.isAuthenticated ? 'users' : 'login'
          }"
          class="btn btn-primary w-100"
        >
          Continue
        </RouterLink>
      </template>

      <template v-else>
        <h1 class="h3 mb-3">
          Verify your email
        </h1>

        <p class="text-secondary mb-4">
          Confirm your email address to complete verification.
        </p>

        <p
          v-if="!isValidToken"
          class="text-danger small"
          role="alert"
        >
          Invalid verification link.
        </p>

        <p
          v-if="errorMessage"
          class="text-danger small"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <button
          class="btn btn-primary w-100"
          :disabled="isLoading || !isValidToken"
          @click="handleVerification"
        >
          {{ isLoading ? 'Verifying...' : 'Verify email' }}
        </button>

        <RouterLink
          :to="{
            name: authStore.isAuthenticated ? 'users' : 'login'
          }"
          class="d-block text-center small mt-3"
        >
          Back
        </RouterLink>
      </template>

    </div>
  </main>
</template>