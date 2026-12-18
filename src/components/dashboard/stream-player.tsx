import { useEffect, useRef, useState } from "react";

export function StreamPlayer({ url, live }: { url: string; live: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setFailed(false);
    setPlaying(false);
    const video = ref.current;
    if (!video) return;
    let disposed = false;
    let teardown: (() => void) | undefined;
    if (
      url.toLowerCase().includes(".m3u8") &&
      !video.canPlayType("application/vnd.apple.mpegurl")
    ) {
      void import("hls.js")
        .then(({ default: Hls }) => {
          if (disposed) return;
          if (!Hls.isSupported()) {
            setFailed(true);
            return;
          }
          const hls = new Hls();
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) setFailed(true);
          });
          teardown = () => hls.destroy();
        })
        .catch(() => setFailed(true));
    } else video.src = url;
    return () => {
      disposed = true;
      teardown?.();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [url]);
  return (
    <div className="space-y-3">
      <video
        ref={ref}
        aria-label={live ? "Camera stream" : "Uploaded recording"}
        controls
        playsInline
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        className="aspect-video w-full rounded-lg bg-background"
      />
      <p className="text-xs text-foreground/60">
        {failed
          ? "This video could not be played. Check the address, video format and camera's browser access settings."
          : playing
            ? live
              ? "Stream playing · connection is not continuously monitored"
              : "Recording playing"
            : "Ready to open · press play to check this source"}
      </p>
    </div>
  );
}
