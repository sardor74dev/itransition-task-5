export function validateUserIds(ids) {
    return (
        Array.isArray(ids) &&
        ids.length > 0 &&
        ids.every(
            (id) => typeof id === 'string' && id.trim().length > 0
        )
    )
}