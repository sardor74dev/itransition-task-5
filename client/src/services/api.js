import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
})

export function setupApiInterceptors(
    authStore,
    usersStore,
    router
) {
    api.interceptors.response.use(
        response => response,

        async error => {
            const status = error.response?.status
            const code = error.response?.data?.code

            if (
                status === 401 &&
                ['AUTH_REQUIRED', 'SESSION_INVALID'].includes(code)
            ) {
                authStore.clearSession()
                usersStore.$reset()

                if (router.currentRoute.value.meta.requiresAuth) {
                    await router.replace({ name: 'login' })
                }
            }
            return Promise.reject(error)
        }
    )
}

export default api