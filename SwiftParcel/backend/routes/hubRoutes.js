import { Router } from 'express'
import { getHubs, updateHub } from '../controllers/hubController.js'
import authGuard from '../middleware/authGuard.js'
import authorize from '../middleware/authorize.js'

const router = Router()

router.get('/', getHubs)
router.patch('/:id', authGuard, authorize('agent'), updateHub)

export default router
