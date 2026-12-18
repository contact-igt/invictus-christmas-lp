/**
 * Page-level playback coordinator.
 *
 * Each video stage (the hero laptop, the portfolio gallery) registers its element.
 * The coordinator grants playback to at most one stage at a time: the most visible one,
 * and none while the tab is hidden or a dialog is open. Stages own their own clips,
 * sequencing and user preferences; they only play while they hold the grant.
 */
type Stage = { element:Element; ratio:number; granted:boolean; onGrant:(granted:boolean)=>void };

const startAt = .42;  // a stage must be this visible to take playback
const holdAt = .18;   // the current stage keeps playback until it drops below this

export function createPlayback() {
  const stages = new Map<Element, Stage>();
  let observer: IntersectionObserver | undefined;
  let blocked = false;
  let connected = false;

  function grant(next?: Stage) {
    for (const stage of stages.values()) {
      const granted = stage === next;
      if (stage.granted !== granted) {
        stage.granted = granted;
        stage.onGrant(granted);
      }
    }
  }

  function sync() {
    if (!connected || blocked || document.hidden) return grant();
    const current = [...stages.values()].find(stage => stage.granted);
    if (current && current.ratio >= holdAt) {
      // Hand over only when another stage is clearly more visible.
      const rival = [...stages.values()].find(stage => stage !== current && stage.ratio >= startAt && stage.ratio > current.ratio + .25);
      return grant(rival ?? current);
    }
    let best: Stage | undefined;
    for (const stage of stages.values()) {
      if (stage.ratio >= startAt && (!best || stage.ratio > best.ratio)) best = stage;
    }
    grant(best);
  }

  const thresholds = [0, .1, holdAt, .3, startAt, .55, .7, .85, 1];

  return {
    connect() {
      connected = true;
      document.addEventListener('visibilitychange', sync);
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            const stage = stages.get(entry.target);
            if (stage) stage.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          }
          sync();
        }, {threshold:thresholds});
        for (const element of stages.keys()) observer.observe(element);
      } else {
        for (const stage of stages.values()) stage.ratio = 1;
        sync();
      }
      return () => {
        observer?.disconnect();
        observer = undefined;
        connected = false;
        document.removeEventListener('visibilitychange', sync);
        grant();
      };
    },
    register(element: Element, onGrant: (granted:boolean)=>void) {
      stages.set(element, {element, ratio:observer ? 0 : connected ? 1 : 0, granted:false, onGrant});
      observer?.observe(element);
      sync();
      return () => {
        observer?.unobserve(element);
        const stage = stages.get(element);
        stages.delete(element);
        if (stage?.granted) stage.onGrant(false);
        sync();
      };
    },
    setBlocked(value: boolean) {
      blocked = value;
      sync();
    },
  };
}
