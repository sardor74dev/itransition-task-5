import api from "./api"

export const authService = {
    register(data) {
        return api.post('/auth/register', data)
    },
    login(data) {
        return api.post('/auth/login', data)
    },
    logout() {
        return api.post('/auth/logout')
    },
    me() {
        return api.get('/auth/me')
    },
    verifyEmail(token) {
        return api.post('/auth/verify-email', { token })
    }
}