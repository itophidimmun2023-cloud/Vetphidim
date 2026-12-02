import express from 'express';
import {
  downloadExcelReport,
  getReportJson,
} from '../controllers/reportController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate, authorizeRoles('superadmin'));

router.get('/daily', getReportJson('daily'));
router.get('/monthly', getReportJson('monthly'));
router.get('/annual', getReportJson('annual'));
router.get('/custom', getReportJson());
router.get('/ai-register', getReportJson('ai-register'));
router.get('/ward-summary', getReportJson('ward-summary'));

router.get('/export/excel', downloadExcelReport);

export default router;
