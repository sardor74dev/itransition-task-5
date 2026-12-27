<script setup>
defineProps({
    message: {
        type: String,
        default: '',
    },

    type: {
        type: String,
        default: 'success',
    },
})

const emit = defineEmits(['close'])

const variants = {
    success: {
        icon: 'bi-check-circle',
        class: 'text-success',
    },
    error: {
        icon: 'bi-exclamation-circle',
        class: 'text-danger',
    },
    info: {
        icon: 'bi-info-circle',
        class: 'text-primary',
    },
}
</script>

<template>
    <div
        v-if="message"
        class="d-flex align-items-center gap-2 border rounded bg-white px-3 py-2 mb-3"
        :class="variants[type]?.class"
        :role="type === 'error' ? 'alert' : 'status'"
    >
        <i
            class="bi"
            :class="variants[type]?.icon"
            aria-hidden="true"
        ></i>
        <span class="small flex-grow-1">
            {{ message }}
        </span>
        <button
            type="button"
            class="btn-close"
            aria-label="Dismiss message"
            @click="emit('close')"
        ></button>
    </div>
</template>