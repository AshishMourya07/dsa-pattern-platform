const watchHosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"]);
const embedHosts = new Set(["youtube-nocookie.com", "www.youtube-nocookie.com"]);
const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;

export function getYouTubeVideoId(value: string): string | null {
  const input = value.trim();
  if (!input) return null;

  let url: URL;
  try {
    url = new URL(/^[\w.-]+\//.test(input) ? `https://${input}` : input);
  } catch {
    return null;
  }

  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port) {
    return null;
  }

  const host = url.hostname;
  let id: string | null = null;

  if (host === "youtu.be" || host === "www.youtu.be") {
    id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? null;
  } else if (watchHosts.has(host) && /^\/watch\/?$/.test(url.pathname)) {
    id = url.searchParams.get("v");
  } else if (watchHosts.has(host) || embedHosts.has(host)) {
    id = url.pathname.match(/^\/embed\/([^/]+)\/?$/)?.[1] ?? null;
  }

  return id && videoIdPattern.test(id) ? id : null;
}

export function getYouTubeEmbedUrl(value: string): string | null {
  const id = getYouTubeVideoId(value);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
