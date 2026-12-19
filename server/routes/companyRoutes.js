import { Router } from 'express';
import {
  listCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany,
} from '../controllers/companyController.js';
import {
  addRound,
  updateRound,
  deleteRound,
  listUpcomingRounds,
} from '../controllers/roundController.js';
import { loadCompany, loadRound } from '../middleware/loadCompany.js';

const router = Router();

router.get('/', listCompanies);
router.post('/', createCompany);
router.get('/rounds/upcoming', listUpcomingRounds);

router.get('/:id', loadCompany, getCompany);
router.put('/:id', loadCompany, updateCompany);
router.delete('/:id', loadCompany, deleteCompany);

router.post('/:id/rounds', loadCompany, addRound);
router.patch('/:id/rounds/:roundId', loadCompany, loadRound, updateRound);
router.delete('/:id/rounds/:roundId', loadCompany, loadRound, deleteRound);

export default router;
