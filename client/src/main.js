import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap'
import App from './App.vue'
import router from './router/index.js'
import { useAuthStore } from './stores/auth.js'
import { setupApiInterceptors } from './services/api.js'
import { useUsersStore } from './stores/users.js'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

const authStore = useAuthStore(pinia)
const usersStore = useUsersStore(pinia)

setupApiInterceptors(authStore, usersStore, router)

app.use(router)

router.isReady()
    .then(() => {
        app.mount('#app')
    })
    .catch((error) => {
        console.error('Application initialization failed', error)
        document.querySelector('#app').textContent = 'Unable to connect to the server. Please reload the page.'
    })