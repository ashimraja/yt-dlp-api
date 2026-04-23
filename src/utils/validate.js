const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

/**
 * Returns true if the string looks like a valid YouTube video URL.
 * Accepts: youtube.com/watch?v=, youtu.be/, /shorts/, /embed/
 */
export function validateYoutubeUrl(url) {
  return YOUTUBE_REGEX.test(url.trim());
}
