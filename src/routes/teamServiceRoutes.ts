import { Router } from 'express';
import {
  addMembers,
  createTeam,
  deleteMember,
  deleteTeam,
  getMyTeam,
  getTeamAreas,
  listTeams,
  triggerReport,
} from '../controllers/teamServiceController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Node-facing API (frontend talks ONLY to these endpoints).
router.get('/', listTeams);
router.post('/', createTeam);
router.delete('/:teamId', deleteTeam);
router.post('/:teamId/members', addMembers);
router.delete('/members/:username', deleteMember);
router.post('/reports', triggerReport);

// Team meta endpoints for My Team & Global Teams experiences.
router.get('/me', authMiddleware, getMyTeam);
router.get('/areas', getTeamAreas);

export default router;

