<script setup>
import { useUsersStore } from '../stores/users.js'
import { formatDate } from '../utils/formatDate.js'

const usersStore = useUsersStore()

const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'lastLogin', label: 'Last login' },
    { key: 'status', label: 'Status' },
    ]

const statusLabels = {
    ACTIVE: 'Active',
    UNVERIFIED: 'Unverified',
    BLOCKED: 'Blocked',
}

const statusClasses = {
    ACTIVE: 'text-success',
    UNVERIFIED: 'text-warning-emphasis',
    BLOCKED: 'text-danger',
}

function getSortIcon(field) {
    if (usersStore.sortBy !== field) {
        return 'bi-arrow-down-up text-secondary opacity-50'
    }

    return usersStore.sortDirection === 'asc'
        ? 'bi-arrow-up'
        : 'bi-arrow-down'
}

function getAriaSort(field) {
    if (usersStore.sortBy !== field) {
        return 'none'
    }

    return usersStore.sortDirection === 'asc'
        ? 'ascending'
        : 'descending'
}
</script>

<template>
    <div class="table-responsive border rounded">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th scope="col" class="selection-column">
                        <input
                            type="checkbox"
                            class="form-check-input"
                            aria-label="Select all users"
                            :checked="usersStore.isAllSelected"
                            :indeterminate="usersStore.isPartiallySelected"
                            :disabled="
                                usersStore.isLoading ||
                                usersStore.isProcessing ||
                                !usersStore.totalUsers
                            "
                            @change="usersStore.toggleSelectAll()"
                        />
                    </th>
                    <th
                        v-for="column in columns"
                        :key="column.key"
                        scope="col"
                        :aria-sort="getAriaSort(column.key)"
                    >
                        <button
                            type="button"
                            class="table-sort-button"
                            @click="usersStore.setSort(column.key)"
                        >
                            {{ column.label }}
                            <i
                                class="bi ms-1"
                                :class="getSortIcon(column.key)"
                                aria-hidden="true"
                            ></i>
                        </button>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-if="usersStore.isLoading">
                    <td colspan="5" class="text-center py-5">
                        <div
                            class="spinner-border spinner-border-sm me-2"
                            aria-hidden="true"
                        ></div>
                        Loading users...
                    </td>
                </tr>
                <tr v-else-if="!usersStore.totalUsers">
                    <td
                        colspan="5"
                        class="text-center text-secondary py-5"
                    >
                        No users found.
                    </td>
                </tr>
                <template v-else>
                    <tr
                        v-for="user in usersStore.sortedUsers"
                        :key="user.id"
                        :class="{
                        'table-active':
                            usersStore.selectedIds.includes(user.id)
                        }"
                    >
                        <td class="selection-column">
                            <input
                                type="checkbox"
                                class="form-check-input"
                                :aria-label="`Select ${user.email}`"
                                :checked="
                                usersStore.selectedIds.includes(user.id)
                                "
                                :disabled="usersStore.isProcessing"
                                @change="usersStore.toggleSelection(user.id)"
                            />
                        </td>
                        <td class="fw-medium">
                            {{ user.name }}
                        </td>
                        <td class="text-secondary">
                            {{ user.email }}
                        </td>
                        <td class="text-nowrap">
                            {{ formatDate(user.lastLogin) }}
                        </td>
                        <td>
                            <span :class="statusClasses[user.status]">
                                {{ statusLabels[user.status] || user.status }}
                            </span>
                        </td>
                    </tr>
                </template>
            </tbody>
        </table>
    </div>

    <div class="d-flex justify-content-between mt-3 small text-secondary">
        <span>{{ usersStore.totalUsers }} users</span>
        <span>{{ usersStore.selectedCount }} selected</span>
    </div>
</template>

<style scoped>
.selection-column {
    width: 48px;
    text-align: center;
}

.table-sort-button {
    display: inline-flex;
    align-items: center;
    border: 0;
    background: transparent;
    padding: 0;
    font: inherit;
    color: inherit;
    white-space: nowrap;
}

th,
td {
    padding: 12px 16px;
}

table {
    min-width: 700px;
}

.form-check-input:not(:disabled) {
    cursor: pointer;
}
</style>