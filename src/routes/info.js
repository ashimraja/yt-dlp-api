import { Router } from 'express';
import { getVideoInfo } from '../services/ytdlp.js';
import { validateYoutubeUrl } from '../utils/validate.js';

export const infoRouter = Router();

/**
 * POST /info
 * Body: { url: "https://www.youtube.com/watch?v=..." }
 * Returns: { title, artist, streamUrl, artwork, duration }
 *
 * This is the exact endpoint your DownloadService.ts already calls.
 */
infoRouter.post('/', async (req, res, next) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "url" in request body.' });
    }

    if (!validateYoutubeUrl(url)) {
      return res.status(400).json({ error: 'Only YouTube URLs are supported.' });
    }

    const info = await getVideoInfo(url);
    return res.json(info);
  } catch (err) {
    next(err);
  }
});
