"use client";

import { Plus, Trash2, Video } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { RevisionVideo } from "@/lib/curriculum";
import { useLocalText } from "@/lib/use-local-text";
import { getYouTubeEmbedUrl } from "@/lib/youtube";

function readVideoUrls(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((url): url is string => typeof url === "string") : [];
  } catch {
    return [];
  }
}

function VideoPlayer({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      className="aspect-video w-full rounded-lg border border-line bg-black"
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="encrypted-media; picture-in-picture"
      allowFullScreen
    />
  );
}

function SeedVideos({ heading, videos }: { heading: string; videos: readonly RevisionVideo[] }) {
  if (!videos.length) return null;
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-muted">{heading}</h3>
      {videos.map(({ creator, url }, index) => {
        const src = getYouTubeEmbedUrl(url);
        return src ? (
          <figure key={`${url}-${index}`}>
            <VideoPlayer src={src} title={`${heading} by ${creator}`} />
            <figcaption className="mt-1 text-xs text-muted">{creator}</figcaption>
          </figure>
        ) : null;
      })}
    </div>
  );
}

interface Props {
  problemId: string;
  problemVideos: readonly RevisionVideo[];
  conceptVideos: readonly RevisionVideo[];
}

export function YouTubeRevisionPanel({ problemId, problemVideos, conceptVideos }: Props) {
  const prefix = `dsa:revision:${problemId}`;
  const [storedVideos, saveVideos] = useLocalText(`${prefix}:videos`, "[]");
  const [storedNotes, saveNotes] = useLocalText(`${prefix}:notes`, "");
  const [unsavedNotes, setUnsavedNotes] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [videoError, setVideoError] = useState("");
  const urls = readVideoUrls(storedVideos);
  const preview = getYouTubeEmbedUrl(input);

  function addVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview) return;
    if (!urls.some((url) => getYouTubeEmbedUrl(url) === preview)) {
      if (!saveVideos(JSON.stringify([...urls, input.trim()]))) {
        setVideoError("Couldn’t save this video in this browser.");
        return;
      }
    }
    setInput("");
    setVideoError("");
  }

  function removeVideo(index: number) {
    const saved = saveVideos(JSON.stringify(urls.filter((_, position) => index !== position)));
    setVideoError(saved ? "" : "Couldn’t remove this video from this browser.");
  }

  return (
    <section className="pattern-card !min-h-0 space-y-5" aria-labelledby="revision-heading">
      <h2 id="revision-heading" className="flex items-center gap-2 text-lg font-semibold">
        <Video size={19} className="text-accent" aria-hidden="true" /> YouTube revision
      </h2>
      <SeedVideos heading="Problem revision videos" videos={problemVideos} />
      <SeedVideos heading="Pattern concept videos" videos={conceptVideos} />
      {urls.map((url, index) => {
        const src = getYouTubeEmbedUrl(url);
        return src ? (
          <div key={src} className="space-y-2">
            <VideoPlayer src={src} title={`Saved revision video ${index + 1}`} />
            <button type="button" onClick={() => removeVideo(index)} className="inline-flex cursor-pointer items-center gap-2 rounded text-xs text-muted hover:text-white">
              <Trash2 size={14} aria-hidden="true" /> Remove video {index + 1}
            </button>
          </div>
        ) : null;
      })}
      <form className="space-y-2" onSubmit={addVideo}>
        <label htmlFor="revision-url" className="text-sm font-medium">YouTube video URL</label>
        <div className="flex flex-wrap gap-2">
          <input id="revision-url" type="text" inputMode="url" value={input}
            onChange={(event) => { setInput(event.target.value); setVideoError(""); }}
            placeholder="https://youtu.be/…"
            className="workspace-input min-w-36 flex-1"
            aria-describedby={input.trim() && !preview ? "invalid-revision-url" : undefined} />
          <button className="workspace-button" type="submit" disabled={!preview}>
            <Plus size={16} aria-hidden="true" /> Save video
          </button>
        </div>
        {input.trim() && !preview && <p id="invalid-revision-url" className="text-xs text-muted">Enter a YouTube watch, short, or embed link.</p>}
        {videoError && <p role="status" className="text-sm text-muted">{videoError}</p>}
        {preview && <VideoPlayer src={preview} title="Custom YouTube preview" />}
      </form>
      <div className="space-y-2">
        <label htmlFor="revision-notes" className="text-sm font-medium">Revision notes</label>
        <textarea id="revision-notes" rows={3} className="workspace-input block w-full resize-y"
          placeholder="Add an insight or a timestamp to revisit…"
          value={unsavedNotes ?? storedNotes}
          onChange={(event) => {
            const next = event.target.value;
            setUnsavedNotes(saveNotes(next) ? null : next);
          }} />
        {unsavedNotes !== null && <p role="status" className="text-sm text-muted">Changes couldn’t be saved in this browser.</p>}
      </div>
    </section>
  );
}
