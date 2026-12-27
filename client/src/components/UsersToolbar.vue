<script setup>
import { computed } from 'vue'
import { useUsersStore } from '../stores/users.js'

const usersStore = useUsersStore()

const emit = defineEmits(['action', 'refresh'])

const isDisabled = computed(() =>
    !usersStore.hasSelection ||
    usersStore.isProcessing ||
    usersStore.isLoading
)

const actions = [
    {
        key: 'block',
        label: 'Block selected users',
        icon: 'bi-lock',
        text: 'Block',
        variant: 'btn-outline-primary',
    },
    {
        key: 'unblock',
        label: 'Unblock selected users',
        icon: 'bi-unlock',
        variant: 'btn-outline-primary',
    },
    {
        key: 'delete',
        label: 'Delete selected users',
        icon: 'bi-trash',
        variant: 'btn-outline-danger',
    },
    {
        key: 'deleteUnverified',
        label: 'Delete selected unverified users',
        icon: 'bi-person-x',
        variant: 'btn-outline-danger',
    },
]
</script>

<template>
    <div class="d-flex align-items-center gap-2 flex-wrap mb-3">
        <span
            v-for="action in actions"
            :key="action.key"
            class="d-inline-block"
            :title="action.label"
        >
            <button
                type="button"
                class="btn toolbar-button"
                :class="action.variant"
                :disabled="isDisabled"
                :aria-label="action.label"
                @click="emit('action', action.key)"
            >
                <i
                    class="bi"
                    :class="action.icon"
                    aria-hidden="true"
                ></i>
                <span v-if="action.text" class="ms-2">
                    {{ action.text }}
                </span>
            </button>
        </span>
        <div class="ms-auto">
            <button
                type="button"
                class="btn btn-outline-secondary toolbar-button"
                title="Refresh users"
                aria-label="Refresh users"
                :disabled="
                usersStore.isLoading ||
                usersStore.isProcessing
                "
                @click="emit('refresh')"
            >
                <i
                    class="bi bi-arrow-clockwise"
                    aria-hidden="true"
                ></i>
            </button>
        </div>
    </div>
</template>

<style scoped>
.toolbar-button {
    min-width: 40px;
    min-height: 38px;
}

.toolbar-button:disabled {
    pointer-events: none;
}
</style>