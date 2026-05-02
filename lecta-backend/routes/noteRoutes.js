import express from 'express';
import * as noteCtrl from '../controllers/noteController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/user-content/all', noteCtrl.getUserContent);
router.post('/folders', noteCtrl.createFolder);
router.patch('/folders/:folderId', noteCtrl.updateFolder);
router.delete('/folders/:folderId', noteCtrl.deleteFolder);

router.post('/notes', noteCtrl.createNote);
router.patch('/notes/:id', noteCtrl.updateNote);
router.delete('/notes/:id', noteCtrl.deleteNote);
router.post('/ai/process', noteCtrl.processAiRequest);

export default router;