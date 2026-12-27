import { defineStore } from 'pinia'
import { userService } from '../services/user.service.js'

export const useUsersStore = defineStore('users', {
    state: () => ({
        users: [],
        selectedIds: [],
        isLoading: false,
        isProcessing: false,
        sortBy: 'lastLogin',
        sortDirection: 'desc',
    }),
    getters: {
        totalUsers: (state) => state.users.length,
        selectedCount: (state) => state.selectedIds.length,
        hasSelection: (state) => state.selectedIds.length > 0,
        isAllSelected: (state) =>
            state.users.length > 0 &&
            state.selectedIds.length === state.users.length,
        isPartiallySelected: (state) =>
            state.selectedIds.length > 0 &&
            state.selectedIds.length < state.users.length,
        sortedUsers(state) {
            const { sortBy, sortDirection } = state

            return [...state.users].sort((a, b) => {
                const aValue = a[sortBy]
                const bValue = b[sortBy]

                if (aValue == null && bValue == null) return 0
                if (aValue == null) return 1
                if (bValue == null) return -1

                let result

                if (sortBy === 'lastLogin') {
                    result = new Date(aValue) - new Date(bValue)
                } else {
                    result = String(aValue).localeCompare(
                        String(bValue),
                        undefined,
                        { sensitivity: 'base' }
                    )
                }
                return sortDirection === 'asc' ? result : -result
            })
        },
    },
    actions: {
        async fetchUsers() {
            this.isLoading = true

            try {
                const { data } = await userService.getUsers()
                this.users = data.users
                this.selectedIds = this.selectedIds.filter(
                    id => this.users.some(user => user.id === id)
                )
            } finally {
                this.isLoading = false
            }
        },
        toggleSelection(id) {
            if (!this.users.some(user => user.id === id)) return

            if (this.selectedIds.includes(id)) {
                this.selectedIds = this.selectedIds.filter(
                    selectedId => selectedId !== id
                )
            } else {
                this.selectedIds.push(id)
            }
        },
        toggleSelectAll() {
            if (this.isAllSelected) {
                this.clearSelection()
            } else {
                this.selectedIds = this.users.map(user => user.id)
            }
        },
        clearSelection() {
            this.selectedIds = []
        },
        async executeBulkAction(action) {
            if (
                !this.hasSelection ||
                this.isProcessing ||
                this.isLoading
            ) {
                return null
            }

            this.isProcessing = true
            const ids = [...this.selectedIds]

            try {
                const { data } = await action(ids)
                this.clearSelection()
                let refreshFailed = false

                try {
                    await this.fetchUsers()
                } catch (error) {
                    if (error.response?.status === 401) {
                        throw error
                    }

                    refreshFailed = true
                }

                return {
                    ...data,
                    refreshFailed
                }
            } finally {
                this.isProcessing = false
            }
        },
        async blockSelected() {
            return this.executeBulkAction(
                ids => userService.block(ids)
            )
        },
        async unblockSelected() {
            return this.executeBulkAction(
                ids => userService.unblock(ids)
            )
        },
        async deleteSelected() {
            return this.executeBulkAction(
                ids => userService.remove(ids)
            )
        },
        async deleteUnverifiedSelected() {
            return this.executeBulkAction(
                ids => userService.removeUnverified(ids)
            )
        },
        setSort(field) {
            const allowedFields = [
                'name',
                'email',
                'lastLogin',
                'status',
            ]

            if (!allowedFields.includes(field)) return

            if (this.sortBy === field) {
                this.sortDirection =
                this.sortDirection === 'asc' ? 'desc' : 'asc'
            } else {
                this.sortBy = field
                this.sortDirection =
                field === 'lastLogin' ? 'desc' : 'asc'
            }
        },
    },
})