import { useEffect, useRef } from 'react';
import { biz } from './config.js';

const colors = ['#c8141c', '#f5b800', '#1f7a8c', '#e8682c', '#2e8b57', '#2f5d9f'];
// deterministic "random" city lights, server aur browser mein same
const lights = Array.from({ length: 220 }, (_, i) => [((i * 137) % 1400) - 400, ((i * 89) % 760) - 80, 1 + (i % 3)])
  .filter(([x]) => x < 215 || x > 385);

function SideTruck() {
  return (
    <g data-k="truck">
      <rect x="60" y="270" width="300" height="150" rx="8" fill="#3a3f4f" />
      {[0, 1, 2].map(n => (
        <g key={n} data-k={`box${n}`}>
          <rect x={70 + n * 96} y="322" width="88" height="92" rx="4" fill={colors[[3, 1, 0][n]]} />
          <path d={`M${70 + n * 96} 345h88M${114 + n * 96} 322v23`} stroke="#0004" strokeWidth="5" fill="none" />
        </g>
      ))}
      <g data-k="door">
        <rect x="60" y="270" width="300" height="150" rx="8" fill="#c8141c" />
        <text x="210" y="358" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="42">SWASTIK</text>
      </g>
      <rect x="55" y="420" width="420" height="16" fill="#22252f" />
      <path d="M368 300h70l52 62v60H368z" fill="#f5b800" />
      <path d="M382 314h48l36 44h-84z" fill="#cfeaff" />
      {[110, 180, 432].map(x => (
        <g key={x} transform={`translate(${x} 440)`}>
          <circle r="32" fill="#14161c" /><circle r="13" fill="#c9ccd4" />
          <path data-k="spoke" d="M-13 0h26M0-13v26" stroke="#555" strokeWidth="4" />
        </g>
      ))}
    </g>
  );
}

function TopTruck() {
  // centre 0,0; aage ki taraf -y
  return (
    <g>
      {[-62, 28, 52].map(y => <path key={y} d={`M-36 ${y}h72`} stroke="#000" strokeWidth="18" />)}
      <rect x="-30" y="-82" width="60" height="40" rx="12" fill="#f5b800" />
      <rect x="-23" y="-74" width="46" height="13" rx="4" fill="#cfeaff" />
      <rect x="-32" y="-38" width="64" height="118" rx="5" fill="#c8141c" />
      <g data-k="cargo">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-27 + (i % 2) * 28} y={-33 + Math.floor(i / 2) * 22} width="26" height="20" rx="2" fill={colors[i % 6]} stroke="#fff6" />
        ))}
      </g>
    </g>
  );
}

export default function Journey({ quoteHref }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    el.classList.add('live');
    const q = k => [...el.querySelectorAll(`[data-k="${k}"]`)];
    const one = k => q(k)[0];
    const path = one('path'), len = path.getTotalLength();
    const clamp = v => Math.min(1, Math.max(0, v));
    const seg = (p, a, b) => clamp((p - a) / (b - a));
    const ease = t => t * t * (3 - 2 * t);
    const starts = [0, .22, .4, .62, .82];
    let frame = 0, shown = -1, target = 0, start = 0;
    const draw = () => {
      const p = shown;
      const scene = starts.filter(s => p >= s).length - 1;
      el.dataset.scene = scene;
      el.style.setProperty('--j', p);
      // 1. loading, 2. departure
      [0, 1, 2].forEach(n => {
        const t = ease(seg(p, .02 + n * .055, .08 + n * .055));
        one(`box${n}`).setAttribute('transform', `translate(${(1 - t) * (650 + n * 20)} 0)`);
      });
      one('door').setAttribute('transform', `translate(0 ${(1 - ease(seg(p, .2, .26))) * -160})`);
      const drive = seg(p, .26, .4);
      one('truck').setAttribute('transform', `translate(${drive * drive * 1100} 0)`);
      q('spoke').forEach(s => s.setAttribute('transform', `rotate(${drive * 1440})`));
      // 3. highway ka mod
      const d = ease(seg(p, .4, .61)) * len;
      const a = path.getPointAtLength(d), b = path.getPointAtLength(Math.min(len, d + 3)), c = path.getPointAtLength(Math.max(0, d - 3));
      one('turning').setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI + 90})`);
      // 4. raat ka safar
      const night = seg(p, .62, .82);
      one('lights').setAttribute('transform', `translate(0 ${night * 90})`);
      one('lane').style.strokeDashoffset = -night * 1400;
      one('cargo').style.opacity = 1;
      one('night').setAttribute('transform', `translate(300 ${420 - ease(night) * 120}) scale(${1.25 - night * .2})`);
      // 5. subah
      const dawn = ease(seg(p, .82, .97));
      one('sun').setAttribute('transform', `translate(0 ${(1 - dawn) * 150})`);
      one('front').setAttribute('transform', `translate(300 ${400 + dawn * 50}) scale(${.3 + dawn * .8})`);
    };
    // Smoothly move the visible position behind the scroll progress
    const tick = () => {
      shown += (target - shown) * .14;
      if (Math.abs(target - shown) < .0005) shown = target;
      draw();
      frame = shown === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      const r = el.getBoundingClientRect(), stage = el.firstElementChild;
      target = clamp((start - r.top) / Math.max(1, r.height - stage.offsetHeight));
      if (shown < 0) shown = target;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const resize = () => { start = document.querySelector('.nav').offsetHeight; onScroll(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    resize();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', resize); el.classList.remove('live'); };
  }, []);

  return (
    <header id="home" className="journey" ref={ref} data-scene="0">
      <div className="stage">
        <div className="captions">
          <div className="cap c0">
            <h1>{biz.name}<em>Care for every box, from start to finish.</em></h1>
            <p>Goods transport in {biz.city}. Scroll to follow the journey ↓</p>
          </div>
          <div className="cap c1"><h2>Loaded and ready.<br />Your journey begins.</h2><p>Choose full truck load or part load based on your shipment needs.</p></div>
          <div className="cap c2"><h2>Support at every<br />turn.</h2><p>Clear pickup and delivery updates.</p></div>
          <div className="cap c3"><h2>Day or night,<br />your goods are cared for.</h2><p>Goods Transport · Full Truck Load · Part Load · All India Service</p></div>
          <div className="cap c4">
            <h2>Delivery trust,<br />connecting India.</h2>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#quote">Get a quote ↗</a>
              <a className="btn btn-outline" href={quoteHref} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
        <svg className="world" viewBox="0 0 600 600" aria-hidden="true">
          <g className="s side">
            <circle cx="300" cy="330" r="250" fill="#fff" opacity=".05" />
            <rect x="-2000" y="472" width="4600" height="900" fill="#14161c" />
            <path d="M-2000 510h4600" stroke="#f5b800" strokeWidth="6" strokeDasharray="50 40" />
            <SideTruck />
          </g>
          <g className="s turn">
            <path data-k="path" d="M-500 430H170C270 430 300 380 300 290V-500" fill="none" stroke="#14161c" strokeWidth="170" />
            <path d="M-500 430H170C270 430 300 380 300 290V-500" fill="none" stroke="#f5b800" strokeWidth="4" strokeDasharray="30 24" />
            <g data-k="turning"><TopTruck /></g>
          </g>
          <g className="s night">
            <g data-k="lights">
              {lights.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * 1.4} fill="#ffc861" opacity={.35 + (i % 5) * .13} />)}
              <path d="M-600 90H1200M-600 330H1200M-600 560H1200M60-300V900M540-300V900" stroke="#ffb63d" strokeWidth="3" strokeDasharray="2 14" />
            </g>
            <rect x="220" y="-900" width="160" height="2400" fill="#0b0d14" />
            <path data-k="lane" d="M235-900V1500M365-900V1500" stroke="#ddd" strokeWidth="4" strokeDasharray="34 30" />
            <g data-k="night"><TopTruck /></g>
          </g>
          <g className="s dawn">
            <g data-k="sun"><circle cx="300" cy="330" r="140" fill="#ffd36b" /></g>
            <path d="M-2000 360q1150-60 1500-10t550-30q200-50 300 10t400-10t1900 30v900H-2000z" fill="#4d6172" />
            <path d="M270 360h60l330 700H-60z" fill="#1b1e27" />
            <path d="M300 370v700" stroke="#f5b800" strokeWidth="6" strokeDasharray="14 22" />
            <g data-k="front">
              <rect x="-90" y="-150" width="180" height="170" rx="18" fill="#c8141c" />
              <rect x="-72" y="-105" width="144" height="65" rx="8" fill="#cfeaff" />
              <text y="-118" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="800">SWASTIK</text>
              <rect x="-96" y="20" width="192" height="26" rx="8" fill="#f5b800" />
              <circle cx="-62" cy="-8" r="13" fill="#fff6c2" /><circle cx="62" cy="-8" r="13" fill="#fff6c2" />
              <path d="M-68 46v30M68 46v30" stroke="#111" strokeWidth="38" />
            </g>
          </g>
        </svg>
        <div className="meter" aria-hidden="true"><i /></div>
      </div>
    </header>
  );
}
