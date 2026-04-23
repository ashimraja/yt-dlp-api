import { access, constants } from 'fs/promises';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

// Candidate paths — covers Render, Railway, local dev, and pip installs
const CANDIDATE_PATHS = [
  'yt-dlp',                          // on $PATH (most common on Render/Railway)
  '/usr/local/bin/yt-dlp',
  '/usr/bin/yt-dlp',
  `${process.env.HOME}/.local/bin/yt-dlp`,  // pip install --user
];

let _resolvedBin = null;

/**
 * Returns the first working yt-dlp binary path.
 * Result is cached after the first successful call.
 */
export async function findYtDlp() {
  if (_resolvedBin) return _resolvedBin;

  for (const candidate of CANDIDATE_PATHS) {
    try {
      // For absolute paths, check file exists and is executable
      if (candidate.startsWith('/')) {
        await access(candidate, constants.X_OK);
        _resolvedBin = candidate;
        console.log(`[yt-dlp] Found at: ${candidate}`);
        return _resolvedBin;
      }

      // For names on PATH, try running --version
      await execFileAsync(candidate, ['--version'], { timeout: 5000 });
      _resolvedBin = candidate;
      console.log(`[yt-dlp] Found on PATH as: ${candidate}`);
      return _resolvedBin;
    } catch {
      // Not found at this path, try next
    }
  }

  throw new Error(
    'yt-dlp binary not found. ' +
    'Install it with: pip install yt-dlp  OR  see https://github.com/yt-dlp/yt-dlp#installation'
  );
}
