import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { CARD, FLAKE_BOX, cardPath, flakePath, fusedPath, fusedTargets } from '../lib/shape';

// y in the reference is a text baseline; convert to a CSS top for a line box.
const top = (baseline, fs, lh) => baseline - (lh + 0.73 * fs) / 2;

const L = {
  title: 15.3,
  sub: 55,
  label1: top(145, 11, 14),
  field1: 158,
  label2: top(211, 11, 14),
  field2: 224,
  row: 275 - 7,
  cta: 293,
  or: top(347, 10, 12),
  social: 363,
  foot: top(413, 11, 14),
};

const R = {
  title: 15.3,
  sub: 55,
  label1: top(90, 11, 14),
  field1: 105,
  label2: top(156, 11, 14),
  field2: 170,
  labelPw: top(222, 11, 14),
  fieldPw: 235,
  row: 286 - 7,
  cta: 305,
  or: top(358, 10, 12),
  social: 375,
  foot: top(427, 11, 14),
};

const item = {
  hidden: { opacity: 0, filter: 'blur(8px)', y: 8 },
  show: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const cardD = `path("${cardPath()}")`;
const tlD = flakePath('tl');
const brD = flakePath('br');
const fusedD = fusedPath(80, 18);
const targets = fusedTargets();

function Flake({ side }) {
  const d = side === 'tl' ? tlD : brD;
  const box = FLAKE_BOX[side];
  return (
    <motion.div
      className={`flake flake-${side}`}
      style={{
        left: box.left,
        top: box.top,
        transformOrigin: side === 'tl' ? '0 0' : '100% 100%',
      }}
    >
      <div className="flake-glass" style={{ clipPath: `path("${d}")` }}>
        <svg className="flake-border" viewBox="0 0 70 70" style={{ clipPath: `path("${d}")` }}>
          <path d={d} fill="none" stroke="rgba(200,225,255,.22)" strokeWidth="2" />
        </svg>
      </div>
      <div className="flake-solid" style={{ clipPath: `path("${d}")` }} />
    </motion.div>
  );
}

function Field({ left = 34, width = 412, icon, error, top: topPx, ...rest }) {
  return (
    <div className={`field${error ? ' err' : ''}`} style={{ left, width, top: topPx }}>
      <span className="ico">{icon}</span>
      <input {...rest} aria-invalid={error ? 'true' : undefined} />
    </div>
  );
}

export default function AuthCard({ initialMode, setup }) {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState(initialMode === 'register' ? 'register' : 'login');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState(null); // { text, tone: 'error' | 'info' }
  const busyRef = useRef(false);

  const [login, setLogin] = useState({ email: '', password: '', remember: true });
  const [reg, setReg] = useState({ name: '', email: '', password: '', confirm: '', agree: false });
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegPw2, setShowRegPw2] = useState(false);
  const [errs, setErrs] = useState({});

  const [scope, animate] = useAnimate();
  const stageRef = useRef(null);

  // ---- responsive scale: card stays 480x440 internally, scaled as one unit
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const s = Math.min(1, (w - 32) / CARD.W, (h - 96) / CARD.H);
      setScale(Math.max(0.4, s));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // ---- tilt 3D
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 170, damping: 20, mass: 0.5 });
  const sry = useSpring(ry, { stiffness: 170, damping: 20, mass: 0.5 });

  const onMove = (e) => {
    if (reduce || busyRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(Math.max(-4, Math.min(4, px * 8)));
    rx.set(Math.max(-4, Math.min(4, -py * 8)));
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  // ---- 1.3s mode transition
  const switchTo = useCallback(
    async (next) => {
      if (busyRef.current || next === mode) return;
      busyRef.current = true;
      setBusy(true);
      setHint(null);
      setErrs({});

      if (reduce) {
        setMode(next);
        busyRef.current = false;
        setBusy(false);
        return;
      }

      const { a, b } = targets;

      // 0-230: form fades + blurs out, both flakes go solid blue
      animate('.form-layer', { opacity: 0, filter: 'blur(8px)' }, { duration: 0.23, ease: 'easeOut' });
      animate('.flake-solid', { opacity: 1 }, { duration: 0.23, ease: 'easeOut' });
      animate(
        '.flake',
        { filter: 'drop-shadow(0 0 18px rgba(92,200,250,0.95))' },
        { duration: 0.23, ease: 'easeOut' }
      );
      await wait(230);

      // 230-530: flakes slide diagonally into the card centre
      animate('.flake-tl', { x: a.x, y: a.y, scale: a.scale }, { duration: 0.3, ease: 'easeInOut' });
      animate('.flake-br', { x: b.x, y: b.y, scale: b.scale }, { duration: 0.3, ease: 'easeInOut' });
      await wait(300);

      // 530-660: fuse into an 80px rounded square with a diagonal gap, glowing
      animate('.fuse-layer', { scale: [1, 1.08, 1] }, { duration: 0.13, ease: 'easeInOut' });
      animate('.fused-glow', { opacity: [0, 1, 0.65] }, { duration: 0.13, ease: 'easeInOut' });
      await wait(130);

      // 660-800: concentric rings + radial glow radiate (rings finish at 1100)
      animate('.burst-glow', { opacity: [0, 1, 0], scale: [0.4, 1.15] }, { duration: 0.44, ease: 'easeOut' });
      for (let i = 0; i < 3; i++) {
        animate(
          `.ring-${i + 1}`,
          { scale: 4.5, opacity: [0, 0.95, 0] },
          { duration: 0.44, delay: i * 0.03, ease: 'easeOut', times: [0, 0.12, 1] }
        );
      }
      await wait(140);

      // 800-950: flakes split, fly back to their corners, turn back to glass
      animate('.flake-tl', { x: 0, y: 0, scale: 1 }, { duration: 0.15, ease: 'easeOut' });
      animate('.flake-br', { x: 0, y: 0, scale: 1 }, { duration: 0.15, ease: 'easeOut' });
      animate('.flake-solid', { opacity: 0 }, { duration: 0.15, ease: 'easeOut' });
      animate('.flake', { filter: 'drop-shadow(0 0 0px rgba(92,200,250,0))' }, { duration: 0.15 });
      animate('.fused-glow', { opacity: 0 }, { duration: 0.15 });
      await wait(50);

      // 850-1300: new form staggers in (title, inputs, button, social, footer)
      setMode(next);
      animate('.form-layer', { opacity: 1, filter: 'blur(0px)' }, { duration: 0 });
      await wait(450);

      // tidy the burst layers so the next switch starts clean
      animate('.ring', { scale: 1, opacity: 0 }, { duration: 0 });
      busyRef.current = false;
      setBusy(false);
    },
    [animate, mode, reduce, targets]
  );

  // keep the URL honest when arriving via /login or /register
  useEffect(() => {
    const path = `/${mode}`;
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path);
    }
  }, [mode]);

  useEffect(() => {
    if (setup && mode === 'login') {
      setHint({ tone: 'info', text: 'Belum ada owner. Daftar akun pertama lewat Sign Up.' });
    }
  }, [setup, mode]);

  // ---- submit
  const doLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    const bad = {};
    if (!login.email.trim()) bad.email = true;
    if (!login.password) bad.password = true;
    setErrs(bad);
    if (Object.keys(bad).length) return;
    setLoading(true);
    setHint(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: login.email.trim(),
          password: login.password,
          remember: login.remember,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHint({ tone: 'error', text: data.error || 'Login gagal' });
        return;
      }
      window.location.href = '/admin';
    } catch (err) {
      setHint({ tone: 'error', text: 'Tidak bisa menghubungi server.' });
    } finally {
      setLoading(false);
    }
  };

  const doRegister = async (e) => {
    e.preventDefault();
    if (loading) return;
    const bad = {};
    if (!reg.name.trim()) bad.name = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email.trim())) bad.email = true;
    if (reg.password.length < 6) bad.password = true;
    if (reg.confirm !== reg.password || !reg.confirm) bad.confirm = true;
    if (!reg.agree) bad.agree = true;
    setErrs(bad);
    if (Object.keys(bad).length) {
      if (bad.password && reg.password.length && reg.password.length < 6) {
        setHint({ tone: 'error', text: 'Password minimal 6 karakter.' });
      } else if (bad.confirm) {
        setHint({ tone: 'error', text: 'Konfirmasi password tidak sama.' });
      } else if (bad.agree) {
        setHint({ tone: 'error', text: 'Centang persetujuan Terms & Privacy Policy.' });
      }
      return;
    }
    setLoading(true);
    setHint(null);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: reg.email.trim(), password: reg.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setHint({ tone: 'error', text: data.error || 'Pendaftaran gagal' });
        return;
      }
      window.location.href = '/admin';
    } catch (err) {
      setHint({ tone: 'error', text: 'Tidak bisa menghubungi server.' });
    } finally {
      setLoading(false);
    }
  };

  const social = (name) => () =>
    setHint({ tone: 'info', text: `Masuk dengan ${name} belum aktif — pakai email & password.` });

  const isLogin = mode === 'login';

  return (
    <div className="auth-root">
      <img className="bg" src="/bg.jpg" alt="" aria-hidden="true" draggable="false" />
      <div className="bg-veil" />

      <div
        className="stage"
        ref={stageRef}
        style={{ width: CARD.W * scale, height: CARD.H * scale }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <div className="tilt" style={{ transform: `scale(${scale})` }}>
          <motion.div
            className="card3d"
            ref={scope}
            style={{ rotateX: srx, rotateY: sry, transformPerspective: 1200 }}
          >
            {/* card glass + border */}
            <div className="card-glow">
              <div className="card-glass" style={{ clipPath: cardD }} />
            </div>
            <svg className="card-border" viewBox="0 0 480 440" style={{ clipPath: cardD }}>
              <defs>
                <linearGradient id="lightGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#bde9ff" />
                  <stop offset="45%" stopColor="#5CC8FA" />
                  <stop offset="100%" stopColor="#1CA1E8" />
                </linearGradient>
              </defs>
              <path className="border-base" d={cardPath()} />
              <path className="border-run" d={cardPath()} pathLength="100" />
            </svg>

            {/* burst layers */}
            <div className="burst-layer">
              <motion.div className="burst-glow" />
              <svg className="ring-svg" viewBox="0 0 360 360">
                <motion.circle className="ring ring-1" cx="180" cy="180" r="40" />
                <motion.circle className="ring ring-2" cx="180" cy="180" r="40" />
                <motion.circle className="ring ring-3" cx="180" cy="180" r="40" />
              </svg>
              <div className="fused-glow" style={{ clipPath: `path("${fusedD}")` }} />
            </div>

            {/* flakes */}
            <div className="fuse-layer">
              <Flake side="tl" />
              <Flake side="br" />
            </div>

            {/* form */}
            <div className="form-layer" style={{ pointerEvents: busy ? 'none' : 'auto' }}>
              <motion.form
                key={mode}
                className="form"
                variants={container}
                initial="hidden"
                animate="show"
                onSubmit={isLogin ? doLogin : doRegister}
                noValidate
              >
                <motion.div className="grp" variants={item}>
                  <span className="title-icon" style={{ top: L.title + 3.5 }}>
                    {isLogin ? <ShieldCheck size={13} /> : <Sparkles size={13} />}
                  </span>
                  <h1 className="form-title" style={{ top: isLogin ? L.title : R.title }}>
                    {isLogin ? (
                      <>
                        Welcome <span className="hl">Back</span>
                      </>
                    ) : (
                      <>
                        Create <span className="hl">Account</span>
                      </>
                    )}
                  </h1>
                  <p className="form-sub" style={{ top: isLogin ? L.sub : R.sub }}>
                    {isLogin
                      ? 'Enter your credentials to access your secure account'
                      : 'Join us today to access your secure workspace'}
                  </p>
                </motion.div>

                {isLogin ? (
                  <>
                    <motion.div className="grp" variants={item}>
                      <p className="form-label" style={{ top: L.label1 }}>
                        Email Address
                      </p>
                      <Field
                        top={L.field1}
                        icon={<Mail size={14} />}
                        type="text"
                        name="email"
                        autoComplete="username"
                        placeholder="name@domain.com"
                        value={login.email}
                        error={!!errs.email}
                        onChange={(e) => setLogin({ ...login, email: e.target.value })}
                      />
                      <p className="form-label" style={{ top: L.label2 }}>
                        Password
                      </p>
                      <div className="field" style={{ top: L.field2 }}>
                        <span className="ico">
                          <Lock size={14} />
                        </span>
                        <input
                          type={showLoginPw ? 'text' : 'password'}
                          name="password"
                          autoComplete="current-password"
                          placeholder="••••••••"
                          value={login.password}
                          onChange={(e) => setLogin({ ...login, password: e.target.value })}
                        />
                        <button
                          type="button"
                          className="eye"
                          aria-label={showLoginPw ? 'Sembunyikan password' : 'Tampilkan password'}
                          onClick={() => setShowLoginPw((v) => !v)}
                        >
                          {showLoginPw ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <div className="row-check" style={{ top: L.row }}>
                        <label className="check">
                          <input
                            type="checkbox"
                            checked={login.remember}
                            onChange={(e) => setLogin({ ...login, remember: e.target.checked })}
                          />
                          <span className="box">
                            <Check size={10} strokeWidth={3.2} />
                          </span>
                          Remember me
                        </label>
                        <button
                          type="button"
                          className="link-quiet"
                          onClick={() =>
                            setHint({
                              tone: 'info',
                              text: 'Reset password lewat owner panel (ganti password setelah login).',
                            })
                          }
                        >
                          Forgot password?
                        </button>
                      </div>
                      <button type="submit" className="cta" style={{ top: L.cta }} disabled={loading}>
                        {loading ? 'Signing in…' : 'Sign In'}
                        <ArrowRight size={14} strokeWidth={2.6} className="arrow" />
                      </button>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <div className="or-line" style={{ top: L.or }}>
                        Or continue with
                      </div>
                      <div className="social" style={{ top: L.social }}>
                        <button type="button" onClick={social('Google')}>
                          <GoogleMark />
                          Google
                        </button>
                        <button type="button" onClick={social('Apple')}>
                          <AppleMark />
                          Apple
                        </button>
                      </div>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <p className="form-foot" style={{ top: L.foot }}>
                        Don't have an account?
                        <button
                          type="button"
                          className="switch"
                          disabled={busy}
                          onClick={() => switchTo('register')}
                        >
                          Sign Up
                        </button>
                      </p>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.div className="grp" variants={item}>
                      <p className="form-label" style={{ top: R.label1 }}>
                        Full Name
                      </p>
                      <Field
                        top={R.field1}
                        icon={<User size={14} />}
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="Alex Johnson"
                        value={reg.name}
                        error={!!errs.name}
                        onChange={(e) => setReg({ ...reg, name: e.target.value })}
                      />
                      <p className="form-label" style={{ top: R.label2 }}>
                        Email Address
                      </p>
                      <Field
                        top={R.field2}
                        icon={<Mail size={14} />}
                        type="text"
                        name="email"
                        autoComplete="username"
                        placeholder="name@domain.com"
                        value={reg.email}
                        error={!!errs.email}
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
                      />
                      <p className="form-label" style={{ top: R.labelPw }}>
                        Password
                      </p>
                      <div className="field" style={{ top: R.fieldPw, width: 201 }}>
                        <span className="ico">
                          <Lock size={14} />
                        </span>
                        <input
                          type={showRegPw ? 'text' : 'password'}
                          name="password"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={reg.password}
                          onChange={(e) => setReg({ ...reg, password: e.target.value })}
                        />
                        <button
                          type="button"
                          className="eye"
                          aria-label={showRegPw ? 'Sembunyikan password' : 'Tampilkan password'}
                          onClick={() => setShowRegPw((v) => !v)}
                        >
                          {showRegPw ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                      <p className="form-label" style={{ top: R.labelPw, left: 245 }}>
                        Confirm Password
                      </p>
                      <div className="field" style={{ top: R.fieldPw, left: 245, width: 201 }}>
                        <span className="ico">
                          <Lock size={14} />
                        </span>
                        <input
                          type={showRegPw2 ? 'text' : 'password'}
                          name="confirm"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={reg.confirm}
                          onChange={(e) => setReg({ ...reg, confirm: e.target.value })}
                        />
                        <button
                          type="button"
                          className="eye"
                          aria-label={showRegPw2 ? 'Sembunyikan password' : 'Tampilkan password'}
                          onClick={() => setShowRegPw2((v) => !v)}
                        >
                          {showRegPw2 ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <div className="row-check" style={{ top: R.row, justifyContent: 'flex-start' }}>
                        <label className="check">
                          <input
                            type="checkbox"
                            checked={reg.agree}
                            onChange={(e) => setReg({ ...reg, agree: e.target.checked })}
                          />
                          <span className="box">
                            <Check size={10} strokeWidth={3.2} />
                          </span>
                          I agree to the Terms &amp; Privacy Policy
                        </label>
                      </div>
                      <button type="submit" className="cta" style={{ top: R.cta }} disabled={loading}>
                        {loading ? 'Creating…' : 'Create Account'}
                        <ArrowRight size={14} strokeWidth={2.6} className="arrow" />
                      </button>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <div className="or-line" style={{ top: R.or }}>
                        Or continue with
                      </div>
                      <div className="social" style={{ top: R.social }}>
                        <button type="button" onClick={social('Google')}>
                          <GoogleMark />
                          Google
                        </button>
                        <button type="button" onClick={social('Apple')}>
                          <AppleMark />
                          Apple
                        </button>
                      </div>
                    </motion.div>

                    <motion.div className="grp" variants={item}>
                      <p className="form-foot" style={{ top: R.foot }}>
                        Already have an account?
                        <button
                          type="button"
                          className="switch"
                          disabled={busy}
                          onClick={() => switchTo('login')}
                        >
                          Sign In
                        </button>
                      </p>
                    </motion.div>
                  </>
                )}
              </motion.form>

              {hint && (
                <div className={`hint${hint.tone === 'info' ? ' info' : ''}`} role="alert">
                  {hint.text}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41.4 35.6 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 384 512" aria-hidden="true">
      <path
        fill="currentColor"
        d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
      />
    </svg>
  );
}
