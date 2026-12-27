import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '../stores/auth.js'

import LoginView from '../views/Login.vue'
import RegisterView from '../views/Register.vue'
import UsersView from '../views/Users.vue'
import VerifyEmailView from '../views/VerifyEmail.vue'

const router = createRouter({
    history: createWebHistory(),

    routes: [
        {
            path: '/',
            redirect: { name: 'users' },
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView,
            meta: { guestOnly: true },
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterView,
            meta: { guestOnly: true },
        },
        {
            path: '/users',
            name: 'users',
            component: UsersView,
            meta: { requiresAuth: true },
        },
        {
            path: '/verify-email',
            name: 'verify-email',
            component: VerifyEmailView,
        },
        {
            path: '/:pathMatch(.*)*',
            redirect: '/',
        },
    ],
})

router.beforeEach(async (to) => {
    const authStore = useAuthStore()

    await authStore.initialize()

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        return { name: 'login' }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
        return { name: 'users' }
    }

    return true
})

export default router