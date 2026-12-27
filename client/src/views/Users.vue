<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useUsersStore } from '../stores/users.js'
import { getErrorMessage } from '../utils/apiErrors.js'
import AppHeader from '../components/AppHeader.vue'
import UsersToolbar from '../components/UsersToolbar.vue'
import UsersTable from '../components/UsersTable.vue'
import StatusMessage from '../components/StatusMessage.vue'

const router = useRouter()
const authStore = useAuthStore()
const usersStore = useUsersStore()

const message = ref('')
const messageType = ref('success')

function showMessage(text, type = 'success') {
    message.value = text
    messageType.value = type
}

function clearMessage() {
    message.value = ''
}

async function loadUsers() {
    clearMessage()

    try {
        await usersStore.fetchUsers()
    } catch (error) {
        if (!authStore.isAuthenticated) return

        showMessage(getErrorMessage(error), 'error')
    }
}

const actions = {
    block: {
        execute: () => usersStore.blockSelected(),
        message: 'Block operation completed.',
    },
    unblock: {
        execute: () => usersStore.unblockSelected(),
        message: 'Unblock operation completed.',
    },
    delete: {
        execute: () => usersStore.deleteSelected(),
        message: 'Delete operation completed.',
    },
    deleteUnverified: {
        execute: () => usersStore.deleteUnverifiedSelected(),
        message: 'Delete unverified operation completed.',
    },
}

async function handleAction(key) {
    const action = actions[key]

    if (!action) return

    clearMessage()

    try {
        const result = await action.execute()

        if (!result || !authStore.isAuthenticated) return

        if (result.refreshFailed) {
            showMessage(
                `${action.message} Affected users: ${result.count}. ` +
                'Unable to refresh the list. Please refresh manually.',
                'info'
            )
            return
        }

        if (result.count === 0) {
            showMessage('No users were affected.', 'info')
            return
        }

        showMessage(`${action.message} Affected users: ${result.count}.`)
    } catch (error) {
        if (!authStore.isAuthenticated) return

        showMessage(getErrorMessage(error), 'error')
    }
}

async function handleLogout() {
    clearMessage()

    try {
        await authStore.logout()

        usersStore.$reset()

        await router.replace({ name: 'login' })
    } catch (error) {
        showMessage(getErrorMessage(error), 'error')
    }
}

onMounted(loadUsers)
</script>

<template>
    <AppHeader @logout="handleLogout" />

    <main class="container dashboard-container py-4">
        <h1 class="h3 mb-4">Users</h1>
        <UsersToolbar
            @action="handleAction"
            @refresh="loadUsers"
        />
        <StatusMessage
            :message="message"
            :type="messageType"
            @close="clearMessage"
        />
        <UsersTable />
    </main>
</template>