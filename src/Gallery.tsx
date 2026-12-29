import { useCallback, useEffect, useRef, useState } from "react";

const programs = [
  { unit: "鹰之扬腰鼓社、薪火合唱社", title: "《满堂红》", type: "舞蹈" },
  { unit: "广播站", title: "《如愿》", type: "朗诵" },
  { unit: "国旗护卫队", title: "《当那一天来临》", type: "合唱" },
  { unit: "院青年志愿者协会", title: "《报菜名》", type: "相声" },
  { unit: "大学生艺术团", title: "《我乘着风飞过来》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《Crazy》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《我们的爱》", type: "歌曲" },
  { unit: "院社团管理部", title: "《华韵和鸣》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《歌曲串烧》", type: "歌曲" },
  { unit: "院学生会", title: "《若是月亮还没来》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《赴新·国潮序》", type: "模特走秀" },
  { unit: "大学生艺术团", title: "《花腰傣》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《Vortex 涡旋》", type: "舞蹈" },
  { unit: "大学生艺术团", title: "《谁》", type: "歌曲" },
  { unit: "大学生艺术团", title: "《大石碎胸口》", type: "乐队" },
  { unit: "大学生艺术团", title: "《兰亭序》", type: "乐队" },
  { unit: "大学生艺术团", title: "《你要跳舞吗》", type: "乐队" },
  { unit: "大学生艺术团", title: "《相亲相爱》", type: "歌伴舞" }
];

const totalPages = 20;
const base = import.meta.env.BASE_URL;
const coverPoster = `${base}poster.png`;
const bgmSrc = `${base}bgm.mp3`;

/** 节目艺术图路径：public/art/01 … 18 */
const artSrc = (index: number) => `${base}art/${String(index + 1).padStart(2, "0")}.webp`;

export function Gallery() {
  const [page, setPage] = useState(0);
  const [artFailed, setArtFailed] = useState<Record<number, boolean>>({});
  const [artLoaded, setArtLoaded] = useState<Record<number, boolean>>({});
  const [playing, setPlaying] = useState(false);
  const [tapHint, setTapHint] = useState(false);
  const [swipeTip, setSwipeTip] = useState(false);
  const swipeTipShown = useRef(false);
  const [musicBlocked, setMusicBlocked] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; dx: number; dy: number; size: number; delay: number; dur: number }>>([]);
  const particleId = useRef(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const startedRef = useRef(false);
  const stoppedRef = useRef(false);
  const pageRef = useRef(0);
  const targetRef = useRef(0);

  const ensurePlaying = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;
    if (stoppedRef.current) return;   // 切屏停过之后，靠用户点 ♪ 才重新起播
    audio.volume = 0.72;
    audio.play()
      .then(() => { setPlaying(true); setMusicBlocked(false); startedRef.current = true; })
      .catch(() => { setPlaying(false); setMusicBlocked(true); });
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      stoppedRef.current = false;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  /** 金色粒子：随翻页方向喷散（dir: 1 向下/前进，-1 向上/后退） */
  const burst = useCallback((dir: 1 | -1) => {
    const now = Date.now();
    const batch = Array.from({ length: 16 }, () => ({
      id: particleId.current++,
      x: 8 + Math.random() * 84,
      y: dir > 0 ? 12 + Math.random() * 22 : 66 + Math.random() * 22,
      dx: (Math.random() - 0.5) * 90,
      dy: (dir > 0 ? -1 : 1) * (90 + Math.random() * 240),
      size: 2 + Math.random() * 5,
      delay: Math.random() * 160,
      dur: 700 + Math.random() * 600
    }));
    setParticles(prev => [...prev.slice(-32), ...batch]);
    window.setTimeout(() => setParticles(prev => prev.filter(p => p.id >= particleId.current - 16)), 1500 + 260);
  }, []);

  /** 纵向滚动到指定页（scroll-snap 负责对齐） */
  const goTo = useCallback((index: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const target = Math.max(0, Math.min(totalPages - 1, index));
    if (target !== targetRef.current) burst(target > targetRef.current ? 1 : -1);
    targetRef.current = target;
    scroller.scrollTo({ top: target * scroller.clientHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const onScroll = () => {
      const height = scroller.clientHeight || 1;
      const offset = scroller.scrollTop / height;
      const index = Math.max(0, Math.min(totalPages - 1, Math.round(offset)));
      if (Math.abs(offset - index) > 0.18) return;   // 未对齐（还在滑/回弹）先不换页，防止停下重播动画
      if (targetRef.current !== pageRef.current && index !== targetRef.current) return; // 程序化滚动途中只认终点页
      if (index !== pageRef.current) {
        burst(index > pageRef.current ? 1 : -1);
        pageRef.current = index;
        targetRef.current = index;
        setPage(index);
      }
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [burst]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(event.key)) {
        event.preventDefault();
        goTo(targetRef.current + 1);
        ensurePlaying();
      }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) {
        event.preventDefault();
        goTo(targetRef.current - 1);
      }
      if (event.key === "Home") goTo(0);
      if (event.key === "End") goTo(totalPages - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, ensurePlaying]);

  // 进页面即自动播放：多次重试 + 静音起播后自动开声 + 微信 JSBridge 解锁，不等用户点击
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.72;
    let live = true;
    const timers: number[] = [];

    const startUnmuted = () => {
      if (!live || stoppedRef.current || !audio.paused) return;
      audio.muted = false;
      audio.volume = 0.72;
      audio.play()
        .then(() => { setPlaying(true); setMusicBlocked(false); startedRef.current = true; })
        .catch(() => undefined);
    };

    const startMutedThenUnmute = () => {
      if (!live || stoppedRef.current || !audio.paused) return;
      audio.muted = true;
      audio.play()
        .then(() => {
          startedRef.current = true;
          setPlaying(true);
          // 先静音起播，再自动开声（安卓 Chrome / 部分内置浏览器可行）
          timers.push(window.setTimeout(() => { audio.muted = false; }, 200));
        })
        .catch(() => setMusicBlocked(true));
    };

    startUnmuted();
    [120, 400, 900, 1600].forEach(ms => timers.push(window.setTimeout(startUnmuted, ms)));
    timers.push(window.setTimeout(() => { if (audio.paused) startMutedThenUnmute(); }, 350));

    audio.addEventListener("canplay", startUnmuted);
    audio.addEventListener("canplaythrough", startUnmuted);

    // 微信内置浏览器：用 WeixinJSBridge 解锁“带声自动播放”
    type Bridge = { invoke: (n: string, a: object, cb: () => void) => void };
    const unlock = () => {
      const w = (window as unknown as { WeixinJSBridge?: Bridge }).WeixinJSBridge;
      if (!w) return;
      w.invoke("getNetworkType", {}, () => { stoppedRef.current = false; startUnmuted(); });
    };
    unlock();
    document.addEventListener("WeixinJSBridgeReady", unlock, { once: true });

    return () => {
      live = false;
      timers.forEach(clearTimeout);
      audio.removeEventListener("canplay", startUnmuted);
      audio.removeEventListener("canplaythrough", startUnmuted);
      document.removeEventListener("WeixinJSBridgeReady", unlock);
    };
  }, []);

  // 切屏（切到别的 App / 锁屏 / 换标签页 / 离开页面）立刻停音乐，回来不自动续播
  useEffect(() => {
    const stop = () => {
      const audio = audioRef.current;
      stoppedRef.current = true;
      if (!audio) { setPlaying(false); return; }
      audio.pause();
      audio.currentTime = 0;
      setPlaying(false);
    };
    const onVisibility = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", stop);
    window.addEventListener("beforeunload", stop);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("beforeunload", stop);
    };
  }, []);

  // 浏览器拦了带声自动播放时，给出“轻触屏幕”提示（一有声音即隐藏）
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const a = audioRef.current;
      if (a && a.paused) setTapHint(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (playing) setTapHint(false); }, [playing]);

  // 首页停留超过 5 秒 → 顶部气泡「滑动查看更多」，显示 4.5 秒后消失（每次访问仅一次）
  useEffect(() => {
    if (page !== 0 || swipeTipShown.current) return;
    let hideTimer = 0;
    const showTimer = window.setTimeout(() => {
      swipeTipShown.current = true;
      setSwipeTip(true);
      hideTimer = window.setTimeout(() => setSwipeTip(false), 4500);
    }, 5000);
    return () => { window.clearTimeout(showTimer); window.clearTimeout(hideTimer); };
  }, [page]);

  // 任意首次交互都尝试起播
  useEffect(() => {
    const start = () => {
      const audio = audioRef.current;
      if (!audio) return;
      stoppedRef.current = false;   // 用户主动点/滑/触，允许重新起播（切屏停过也能恢复）
      if (audio.muted) { audio.muted = false; if (audio.paused) audio.play().catch(() => undefined); setPlaying(true); return; }
      if (!startedRef.current || audio.paused) ensurePlaying();
    };
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart", "touchend", "click", "scroll"];
    events.forEach(name => window.addEventListener(name, start, { passive: true }));
    const wx = (window as unknown as { WeixinJSBridge?: { invoke: (n: string, a: object, cb: () => void) => void } }).WeixinJSBridge;
    if (wx) wx.invoke("getNetworkType", {}, () => ensurePlaying());
    else document.addEventListener("WeixinJSBridgeReady", ensurePlaying, { once: true });
    return () => events.forEach(name => window.removeEventListener(name, start));
  }, [ensurePlaying]);

  const previous = () => goTo(targetRef.current - 1);
  const next = () => { goTo(targetRef.current + 1); ensurePlaying(); };

  /** 横向滑动/拖拽也翻页（纵向滚动交给原生） */
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragStart.current = { x: event.clientX, y: event.clientY, t: Date.now() };
    };
    const onUp = (event: PointerEvent) => {
      const start = dragStart.current;
      dragStart.current = null;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) < 55 || Date.now() - start.t > 900) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (dx < 0) goTo(targetRef.current + 1);
      else goTo(targetRef.current - 1);
    };
    const onCancel = () => { dragStart.current = null; };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, [goTo]);

  return (
    <main className="gallery">
      <audio ref={audioRef} src={bgmSrc} loop preload="auto" autoPlay />

      <div className="particle-layer" aria-hidden="true">
        {particles.map(p => (
          <span
            key={p.id}
            className="particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}ms`,
              animationDuration: `${p.dur}ms`,
              ["--dx" as string]: `${p.dx}px`,
              ["--dy" as string]: `${p.dy}px`
            } as React.CSSProperties}
          />
        ))}
      </div>

      <header className="gallery-header">
        <span className="header-org">
          <span>烟台工程职业技术学院</span>
          <img className="header-logo" src={`${base}logo.png`} alt="大学生艺术团团徽" width={26} height={26} />
          <span>大学生艺术团</span>
        </span>
        <span className="header-right">
          <span>2027 · NEW YEAR GALA</span>
          <button
            type="button"
            className={`music-toggle${playing ? " is-playing" : ""}${musicBlocked ? " is-blocked" : ""}`}
            onClick={toggleMusic}
            aria-label={playing ? "暂停背景音乐" : "播放背景音乐"}
            aria-pressed={playing}
          >
            <span className="music-note">♪</span>
          </button>
        </span>
        {!playing && <span className="music-hint" aria-hidden="true">点 ♪ 开音乐</span>}
      </header>

      <div className="scroller" ref={scrollerRef}>
        <section className={`sheet${page === 0 ? " is-active" : ""}`} aria-label="封面">
          <article className="cover-page">
            <div className="cover-poster-button">
              <img
                className="cover-poster"
                src={coverPoster}
                alt="2027 元旦晚会 · 大学生艺术团 封面海报"
                width={1024}
                height={1536}
              />
            </div>
            <p className="cover-tip">向下滑动看节目</p>
          </article>
        </section>

        {programs.map((item, index) => {
          const pageNo = index + 1;
          const titleCqw = Math.min(14, 88 / Math.max(item.title.length, 4) / 1.05);
          return (
            <section
              key={item.title}
              className={`sheet${page === pageNo ? " is-active" : ""}`}
              aria-label={`第 ${pageNo} 个节目`}
            >
              <article className="program-page">
                <div className={`program-index${artFailed[index] || !artLoaded[index] ? "" : " sr-only"}`}>{String(pageNo).padStart(2, "0")} <span>/ 18</span></div>
                <div className={`program-copy${artFailed[index] || !artLoaded[index] ? "" : " sr-only"}`}>
                  <p className="program-type">{item.type}</p>
                  <h2 style={{ fontSize: `${titleCqw.toFixed(2)}cqw` }}>{item.title}</h2>
                  <div className="unit-label">演 出 单 位</div>
                  <p className="program-unit">{item.unit}</p>
                  <p className="program-caption">2027 · NEW YEAR CELEBRATION</p>
                </div>
                {artFailed[index] ? (
                  <div className="art-placeholder" aria-label="节目视觉待生成">
                    <span className="shape shape-one" /><span className="shape shape-two" /><span className="shape shape-three" />
                    <span className="art-note">原创抽象几何主题视觉</span>
                  </div>
                ) : (
                  <img
                    className={`art-image${artLoaded[index] ? " is-ready" : ""}`}
                    src={artSrc(index)}
                    alt={`${item.title} 节目主题视觉`}
                    width={1500}
                    height={2400}
                    loading={Math.abs(index + 1 - page) <= 1 ? "eager" : "lazy"}
                    decoding="async"
                    onLoad={() => setArtLoaded(state => ({ ...state, [index]: true }))}
                    onError={() => setArtFailed(state => ({ ...state, [index]: true }))}
                  />
                )}
              </article>
            </section>
          );
        })}

        <section className={`sheet${page === totalPages - 1 ? " is-active" : ""}`} aria-label="结束页">
          <article className="finale-page">
            <p className="eyebrow">2027 · NEW YEAR CELEBRATION</p>
            <div className="finale-mark">✦</div>
            <p className="finale-org">大学生艺术团</p>
            <h1>今夜同心<br /><em>明日同行</em></h1>
            <p className="finale-copy">感谢每一位登上舞台的你，<br />也感谢每一位在台下见证这一刻的你。</p>
            <div className="finale-list"><span>今晚的 18 个节目</span><p>{programs.map((program, index) => <span key={program.title}>{String(index + 1).padStart(2, "0")} {program.title}</span>)}</p></div>
            <p className="finale-school">烟台工程职业技术学院 · 2027 元旦迎新晚会</p>
            <p className="finale-wish">愿新的一年，热爱有回响，奔赴皆有光。</p>
            <button className="primary-action" onClick={() => goTo(0)}>回到开场 ↑</button>
          </article>
        </section>
      </div>

      {swipeTip && page === 0 && (
        <div className="swipe-tip" role="status">滑动查看更多</div>
      )}

      {tapHint && !playing && (
        <div className="tap-hint" aria-hidden="true">轻触屏幕 · 播放音乐</div>
      )}

      <footer className="nav-glass" data-page={page + 1} data-total={totalPages} aria-label="画廊页码导航">
        <span className="nav-page">{String(page + 1).padStart(2, "0")}<i> / {totalPages}</i></span>
        <span className="nav-sep" aria-hidden="true" />
        <span className="nav-progress" aria-hidden="true">
          <span className="nav-progress-fill" style={{ width: `${((page + 1) / totalPages) * 100}%` }}>
            <i className="nav-progress-knob" />
          </span>
        </span>
        <span className="nav-sep" aria-hidden="true" />
        <span className="nav-remain">
          {page === totalPages - 1 ? "已抵达终点" : `距尾 ${totalPages - page - 1} 页`}
        </span>
        <nav className="nav-buttons" aria-label="画廊翻页">
          <button aria-label="上一页" disabled={page === 0} onClick={previous}>↑</button>
          <button aria-label="下一页" disabled={page === totalPages - 1} onClick={next}>↓</button>
        </nav>
      </footer>
    </main>
  );
}
