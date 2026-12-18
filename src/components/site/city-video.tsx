import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import city from "@/assets/traffic-city.jpg.asset.json";
import cityVideo from "@/assets/traffic-city-loop.mp4.asset.json";

export function CityVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (preference.matches) video.current?.pause();
      else setEnabled(true);
    };
    apply();
    preference.addEventListener("change", apply);
    return () => preference.removeEventListener("change", apply);
  }, []);
  useEffect(() => {
    if (enabled) void video.current?.play().catch(() => setPlaying(false));
  }, [enabled]);
  return (
    <>
      <img
        src={city.url}
        alt="City junction with traffic cameras and connected road monitoring"
        width={736}
        height={736}
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_55%]"
      />
      <video
        ref={video}
        data-testid="city-background-video"
        aria-hidden="true"
        src={enabled ? cityVideo.url : undefined}
        poster={city.url}
        autoPlay={enabled}
        muted
        loop
        playsInline
        preload={enabled ? "auto" : "none"}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_55%]"
      />
      <button
        type="button"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => {
          if (playing) video.current?.pause();
          else if (!enabled) setEnabled(true);
          else void video.current?.play().catch(() => setPlaying(false));
        }}
        className="absolute bottom-6 left-[4.7vw] z-20 flex items-center gap-2 rounded-full border border-foreground/40 bg-background/30 px-3 py-2 text-xs backdrop-blur-sm"
      >
        {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
        {playing ? "Pause motion" : "Play motion"}
      </button>
    </>
  );
}
