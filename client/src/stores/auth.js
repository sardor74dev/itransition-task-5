import { defineStore } from 'pinia'
import { authService } from '../services/auth.service.js'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        isInitialized: false,
        isLoading: false
    }),

    getters: {
        isAuthenticated: (state) => Boolean(state.user)
    },

    actions: {
        async initialize() {
            if (this.isInitialized) return
            this.isLoading = true
            try {
                const { data } = await authService.me()

                this.user = data.user
                this.isInitialized = true
            } catch (error) {
                if (error.response?.status === 401) {
                    this.user = null
                    this.isInitialized = true
                } else {
                    throw error
                }
            } finally {
                this.isLoading = false
            }
        },

        async login(credentials) {
            this.isLoading = true
            try {
                const { data } = await authService.login(credentials)
                this.user = data.user
                this.isInitialized = true
                return data
            } finally {
                this.isLoading = false
            }
        },

        async register(formData) {
            this.isLoading = true
            try {
                const { data } = await authService.register(formData)
                return data
            } finally {
                this.isLoading = false
            }
        },

        async logout() {
            this.isLoading = true
            try {
                await authService.logout()
                this.clearSession()
            } finally {
                this.isLoading = false
            }
        },

        clearSession() {
            this.user = null
            this.isInitialized = true
        },
    }
})