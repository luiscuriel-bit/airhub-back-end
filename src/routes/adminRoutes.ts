import express from 'express';
const router = express.Router();
import * as adminController from '../controllers/adminController';
import {asyncWrapper} from '../utils/asyncWrapper';
import verifyToken from '../middleware/verify-token';
import verifyAdmin from '../middleware/verify-admin';

router.use(verifyToken as any, verifyAdmin as any);
router.get('/stats', asyncWrapper(adminController.getStats));

export default router;