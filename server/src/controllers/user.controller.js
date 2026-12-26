import { getUsers, blockUsers, unblockUsers, deleteUsers, deleteUnverifiedUsers } from "../services/user.service.js"
import { validateUserIds } from "../utils/validation.js"

export async function listUsers(req, res) {
    try {
        const users = await getUsers()
        return res.status(200).json({
            users
        })
    } catch (error) {
        console.log('Get users error:', error)
        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error'
        })
    }
}

export async function block(req, res) {
    try {
        const { ids } = req.body ?? {}

        if (!validateUserIds(ids)) {
            return res.status(400).json({
                code: 'INVALID_USER_IDS',
                message: 'A valid array of user IDs is required'
            })
        }

        const result = await blockUsers(ids)

        return res.status(200).json({
            message: 'Users blocked successfully',
            count: result.count
        })
    } catch (error) {
        console.log('Block users error:', error )
        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error'
        })
    }
}

export async function unblock(req, res) {
    try {
        const { ids } = req.body ?? {}

        if (!validateUserIds(ids)) {
            return res.status(400).json({
                code: 'INVALID_USER_IDS',
                message: 'A valid array of user IDs is required',
            })
        }

        const result = await unblockUsers(ids)

        return res.status(200).json({
            message: 'Users unblocked successfully',
            count: result.count,
        })
    } catch (error) {
        console.error('Unblock users error:', error)

        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error',
        })
    }
}

export async function remove(req, res) {
  try {
    const { ids } = req.body ?? {}

    if (!validateUserIds(ids)) {
      return res.status(400).json({
        code: 'INVALID_USER_IDS',
        message: 'A valid array of user IDs is required',
      })
    }

    const result = await deleteUsers(ids)

    return res.status(200).json({
      message: 'Users deleted successfully',
      count: result.count,
    })
  } catch (error) {
    console.error('Delete users error:', error)

    return res.status(500).json({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    })
  }
}

export async function removeUnverified(req, res) {
  try {
    const { ids } = req.body ?? {}

    if (!validateUserIds(ids)) {
      return res.status(400).json({
        code: 'INVALID_USER_IDS',
        message: 'A valid array of user IDs is required',
      })
    }

    const result = await deleteUnverifiedUsers(ids)

    return res.status(200).json({
      message: 'Unverified users deleted successfully',
      count: result.count,
    })
  } catch (error) {
    console.error('Delete unverified users error:', error)

    return res.status(500).json({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    })
  }
}