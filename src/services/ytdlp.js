import { execFile } from 'child_process';
import { promisify } from 'util';
import { findYtDlp } from '../utils/findYtDlp.js';

const execFileAsync = promisify(execFile);

/**
 * Calls yt-dlp to extract audio stream info for a YouTube URL.
 * No file is downloaded — we only extract the direct stream URL
 * and metadata, then let the mobile app download the audio itself.
 *
 * @param {string} youtubeUrl
 * @returns {Promise<{ title, artist, streamUrl, artwork, duration }>}
 */
export async function getVideoInfo(youtubeUrl) {
  const ytdlpBin = await findYtDlp();

  const args = [
    // Output as JSON
    '--dump-json',
    // Best audio-only format, preferring m4a then webm
    '--format', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio',
    // Get a direct URL, not a playlist
    '--no-playlist',
    // Skip downloading
    '--skip-download',
    // Needed on some servers to avoid 403s
    '--add-header', 'referer:youtube.com',
    '--add-header', 'user-agent:Mozilla/5.0 (compatible; Googlebot/2.1)',
    youtubeUrl,
  ];

  let stdout;
  try {
    ({ stdout } = await execFileAsync(ytdlpBin, args, {
      timeout: 30_000, // 30s timeout
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer for JSON output
    }));
  } catch (err) {
    // yt-dlp exits with non-zero on error; stderr has the reason
    const msg = err.stderr?.trim() || err.message || 'yt-dlp failed';
    console.error('[yt-dlp error]', msg);
    throw new Error(`Could not extract video info: ${msg}`);
  }

  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    throw new Error('Failed to parse yt-dlp JSON output.');
  }

  // yt-dlp puts the best requested format's URL at the top level
  const streamUrl = data.url;
  if (!streamUrl) {
    throw new Error('yt-dlp returned no stream URL. The video may be unavailable or geo-blocked.');
  }

  // Extract artist from uploader or channel name
  const artist = data.artist          // set if it's an official music video
    || data.creator
    || data.uploader
    || data.channel
    || 'Unknown Artist';

  // Best available thumbnail
  const artwork = pickBestThumbnail(data.thumbnails) || data.thumbnail || '';

  return {
    title:     data.title     || 'Unknown Title',
    artist:    artist.trim(),
    streamUrl,
    artwork,
    duration:  data.duration  || 0,  // seconds
  };
}

/**
 * Pick the highest-resolution thumbnail that isn't a video preview.
 * @param {Array<{url:string, width?:number, height?:number}>} thumbnails
 */
function pickBestThumbnail(thumbnails) {
  if (!Array.isArray(thumbnails) || thumbnails.length === 0) return null;

  const sorted = [...thumbnails]
    .filter(t => t.url && !t.url.includes('maxresdefault'))  // sometimes broken
    .sort((a, b) => {
      const areaA = (a.width || 0) * (a.height || 0);
      const areaB = (b.width || 0) * (b.height || 0);
      return areaB - areaA;
    });

  return sorted[0]?.url || thumbnails[thumbnails.length - 1]?.url || null;
}
