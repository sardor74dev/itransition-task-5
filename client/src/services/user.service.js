import api from "./api"

export const userService = {
    getUsers() {
        return api.get('/userss')
    },
    block(ids) {
        return api.patch('/users/block', { ids })
    },
    unblock(ids) {
        return api.patch('/users/unblock', { ids })
    },
    remove(ids) {
        return api.delete('/users', {
            data: { ids }
        })
    },
    removeUnverified(ids) {
        return api.delete('/users/unverified', {
            data: { ids }
        })
    }
}