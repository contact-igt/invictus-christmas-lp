type Preview = {
  video: HTMLVideoElement;
  ratio: number;
  preference: 'auto' | 'play' | 'pause';
  starting: boolean;
};

const startAt = .5;
const holdAt = .38;

export function createPlayback() {
  const previews = new Map<HTMLVideoElement, Preview>();
  let active: Preview | undefined;
  let observer: IntersectionObserver | undefined;
  let reduced: MediaQueryList | undefined;
  let blocked = false;

  function select(next?: Preview) {
    if (active === next) return;
    const previous = active;
    active = next;
    previous?.video.pause();
    if (!next) return;
    const {video} = next;
    video.muted = true;
    if (!video.getAttribute('src') || video.error) {
      const useMobileClip = video.dataset.mobile && matchMedia('(max-width: 760px)').matches;
      const supportsMp4 = video.canPlayType('video/mp4; codecs="avc1.42E01E"');
      video.src = (useMobileClip ? video.dataset.mobile : supportsMp4 ? video.dataset.mp4 : video.dataset.webm) ?? video.dataset.mp4 ?? '';
    }
    next.starting = true;
    void video.play().then(() => {
      if (active !== next) video.pause();
    }).catch(() => {
      // Keep the poster and explicit play control available if policy blocks playback.
    }).finally(() => {
      next.starting = false;
    });
  }

  function sync() {
    if (blocked || document.hidden) {
      select();
      return;
    }
    const allowed = (preview: Preview) =>
      preview.preference !== 'pause' && (!reduced?.matches || preview.preference === 'play');
    if (active && active.ratio >= holdAt && allowed(active)) return;

    let best: Preview | undefined;
    for (const preview of previews.values()) {
      if (preview.ratio >= startAt && allowed(preview) && (!best || preview.ratio > best.ratio)) best = preview;
    }
    select(best);
  }

  return {
    connect() {
      reduced = matchMedia('(prefers-reduced-motion: reduce)');
      reduced.addEventListener('change', sync);
      document.addEventListener('visibilitychange', sync);
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            const preview = previews.get(entry.target as HTMLVideoElement);
            if (preview) preview.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          }
          sync();
        }, {threshold:[0, holdAt, startAt, .75, 1]});
        for (const {video} of previews.values()) observer.observe(video);
      }
      return () => {
        observer?.disconnect();
        observer = undefined;
        document.removeEventListener('visibilitychange', sync);
        reduced?.removeEventListener('change', sync);
        reduced = undefined;
        select();
      };
    },
    register(video: HTMLVideoElement) {
      previews.set(video, {video, ratio:0, preference:'auto', starting:false});
      observer?.observe(video);
      return () => {
        observer?.unobserve(video);
        if (active?.video === video) select();
        previews.delete(video);
      };
    },
    setBlocked(value: boolean) {
      blocked = value;
      sync();
    },
    toggle(video: HTMLVideoElement) {
      const preview = previews.get(video);
      if (!preview || blocked || document.hidden) return false;
      if (!video.paused || preview.starting) {
        preview.preference = 'pause';
        if (active === preview) select();
        else video.pause();
        sync();
        return false;
      }
      preview.preference = 'play';
      // Reselect synchronously to retain the user gesture after a denied autoplay.
      if (active === preview) select();
      select(preview);
      return true;
    },
  };
}
