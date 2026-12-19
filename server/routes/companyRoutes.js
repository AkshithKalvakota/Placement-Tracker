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
  updateRoundResult,
  deleteRound,
  listUpcomingRounds,
} from '../controllers/roundController.js';

const router = Router();

router.get('/', listCompanies);
router.post('/', createCompany);
router.get('/rounds/upcoming', listUpcomingRounds);

router.get('/:id', getCompany);
router.put('/:id', updateCompany);
router.delete('/:id', deleteCompany);

router.post('/:id/rounds', addRound);
router.patch('/:id/rounds/:roundId', updateRoundResult);
router.delete('/:id/rounds/:roundId', deleteRound);

export default router;
