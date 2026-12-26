import { Router } from "express"
import { listUsers, block, unblock, remove, removeUnverified } from "../controllers/user.controller.js"
import { requireAuth } from "../middleware/auth.middleware.js"

const router = Router()

router.use(requireAuth)

router.get('/', listUsers)
router.patch('/block', block)
router.patch('/unblock', unblock)

router.delete('/', remove)
router.delete('/unverified', removeUnverified)

export default router