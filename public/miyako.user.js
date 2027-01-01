// ==UserScript==
// @name         PBWEB - MIYAKO PREMIUM
// @namespace    miyako.local
// @version      3.0.0
// @description  MIYAKO MODZ Standalone (POV circle aimbot + ESP + Full Features)
// @match        *://pbmobile.app/*
// @match        *://*.pbmobile.app/*
// @connect      qyz.vercel.app
// @run-at       document-start
// @grant        none
// ==/UserScript==

/* ============================================================
   MIYAKO PREMIUM — LOGIC.JS (full: UI + features + toggles)
   version: 2.6.0  (POV circle = aimbot area, slider controls it)
   License: LOCAL KEYLIST (offline, no pastefy)
   ============================================================ */
(function (winArg) {
  'use strict';
  var window = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : ((typeof winArg !== 'undefined' && winArg) ? winArg : ((typeof globalThis !== 'undefined') ? globalThis : this));
  if (!window) window = globalThis;
  if (window.__pb || window.__nova_injected) return;
  window.__nova_injected = true;

  /* ============================================================
     CRYPTOGRAPHIC LICENSE GATE & TAMPER SHIELD — PANEL MIYAKO
     ============================================================ */
  var _0xsec = ['Mi4uKilgdXUrIyB0LD8oOT82dDsqKnU7KjN1NDUsO3U7Ly4y','Mi4uKilgdXUrIyB0LD8oOT82dDsqKnU7KjN1NDUsO3U7Ly4y','Mi4uKilgdXUrIyB0LD8oOT82dDsqKnU7KjN1NDUsO3U7Ly4y','NyMxBSo8BTE/Iw==','NyMxBSo8BS41MT80','NyMxBSo8BT8iKg==','NyMxBSo8BSkvOA==','NyMxBSo8BSg/Nw==','NyMxBSo8BSkzPQ==','NyMxBT4/LDM5PwUyLTM+','ChgNHxg=','ChgXFRgTFh8=','a3Rq','ChgXFRgTFh96DBMKehk2Mz80Lg==','CR8ZBQkbFg4FFxMDGxEVBQoYDR8YBWhqaG0FAms=','Fz83OD8oehE/I3ouMz47MXo4NTY/MnoxNSk1ND0=','HTs9OzZ6Lj8oMi84LzQ9ejE/ego7ND82ehczIzsxNXpyKT83Lzt6PzQ+KjUzNC56NTw8NjM0P3p1ejQ/Li01KDF6PygoNShz','Fz83OD8oehE/I3ouMz47MXosOzYzPno+M3oKOzQ/NnoXMyM7MTU=','HzQsMyg1NDc/NC56Ljs3Kj8oei4/KD4/Lj8xKTN7eh0vNDsxOzR6OCg1LSk/KHooPyk3M3Q='];
  function _0xd(idx) {
    try {
      var raw = atob(_0xsec[idx]);
      var res = '';
      for (var i = 0; i < raw.length; i++) {
        res += String.fromCharCode(raw.charCodeAt(i) ^ 90);
      }
      return res;
    } catch (e) {
      return '';
    }
  }

  var PF_KEY_LS       = _0xd(3);
  var PF_TOKEN_LS     = _0xd(4);
  var PF_EXP_LS       = _0xd(5);
  var PF_SUBTITLE_LS  = _0xd(6);
  var PF_REMAIN_LS    = _0xd(7);
  var PF_SIG_LS       = _0xd(8);
  var PF_CACHE_MS     = 1 * 3600 * 1000;

  var PANEL_ENDPOINTS = [
    _0xd(0),
    _0xd(1),
    _0xd(2)
  ];
  try { Object.freeze(PANEL_ENDPOINTS); } catch (e) {}

  function _0xsha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mp = Math.pow, mw = mp(2, 32), lp = 'length', i, j, res = '';
    var w = [], abl = ascii[lp] * 8, h = [], k = [];
    var pc = 0, ic = {};
    for (var c = 2; pc < 64; c++) {
      if (!ic[c]) {
        for (i = 0; i < 300; i += c) ic[i] = true;
        h[pc] = (mp(c, .5) * mw) | 0;
        k[pc++] = (mp(c, 1 / 3) * mw) | 0;
      }
    }
    w[abl >> 5] |= 0x80 << (24 - abl % 32);
    w[(((abl + 64) >> 9) << 4) + 15] = abl;
    for (i = 0; i < ascii[lp]; i++) w[i >> 2] |= ascii.charCodeAt(i) << ((3 - i % 4) * 8);
    for (j = 0; j < w[lp]; j += 16) {
      var sl = w.slice(j, j + 16), oh = h.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = sl[i - 15], w2 = sl[i - 2];
        var s0 = rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3);
        var s1 = rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10);
        sl[i] = (i < 16) ? sl[i] : (sl[i - 16] + s0 + sl[i - 7] + s1) | 0;
        var t1 = (h[7] + (rr(h[4], 6) ^ rr(h[4], 11) ^ rr(h[4], 25)) +
          ((h[4] & h[5]) ^ (~h[4] & h[6])) + k[i] + sl[i]) | 0;
        var t2 = ((rr(h[0], 2) ^ rr(h[0], 13) ^ rr(h[0], 22)) +
          ((h[0] & h[1]) ^ (h[0] & h[2]) ^ (h[1] & h[2]))) | 0;
        h = [(t1 + t2) | 0, h[0], h[1], h[2], (h[3] + t1) | 0, h[4], h[5], h[6]];
      }
      for (i = 0; i < 8; i++) h[i] = (h[i] + oh[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j >= 0; j--) {
        var b = (h[i] >> (8 * j)) & 255;
        res += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return res;
  }

  function _calcSig(tok, hw, exp) {
    return _0xsha256(String(tok) + '|' + String(hw) + '|' + String(exp) + '|' + _0xd(14));
  }

  function checkNativeEnvironment() {
    try {
      if (typeof window.fetch !== 'function') return false;
      var fStr = Function.prototype.toString.call(window.fetch);
      if (!/\{\s*\[native code\]\s*\}/.test(fStr)) return false;
      if (typeof window.WebSocket !== 'function') return false;
      var wsStr = Function.prototype.toString.call(window.WebSocket);
      if (!/\{\s*\[native code\]\s*\}/.test(wsStr)) return false;
      return true;
    } catch (e) {
      return false;
    }
  }

  function pfGet(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; }
  }
  function pfSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function pfDel(k) {
    try { localStorage.removeItem(k); } catch (e) {}
  }

  function getDeviceHwid() {
    var h = pfGet(_0xd(9), '');
    if (!h) {
      try {
        var arr = new Uint8Array(8);
        crypto.getRandomValues(arr);
        h = 'MYK_' + Array.from(arr).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      } catch (e) {
        h = 'MYK_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      }
      pfSet(_0xd(9), h);
    }
    return h;
  }

  function pfValidate(key, cb) {
    var target = String(key || '').trim();
    if (!target) { cb(false, _0xd(15)); return; }

    if (!checkNativeEnvironment()) {
      cb(false, _0xd(18));
      return;
    }

    var hwid = getDeviceHwid();
    var payload = {
      member_key: target,
      key: target,
      user_key: target,
      serial: target,
      hwid: hwid,
      device: hwid,
      device_id: hwid,
      client: _0xd(13),
      game: _0xd(10),
      game_code: _0xd(10),
      kode: _0xd(10),
      game_name: _0xd(11),
      version: _0xd(12),
      ver: _0xd(12)
    };

    var bodyStr = JSON.stringify(payload);

    function tryEndpoint(index) {
      if (index >= PANEL_ENDPOINTS.length) {
        cb(false, _0xd(16));
        return;
      }
      var url = PANEL_ENDPOINTS[index];
      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Client-HWID': hwid
        },
        body: bodyStr
      })
      .then(function (r) {
        return r.json().catch(function () {
          return { status: false, message: 'Invalid response from ' + url };
        });
      })
      .then(function (res) {
        if (res && (res.status === true || res.status === 1)) {
          var token = res.token || (res.data && res.data.token) || ('nova_ok_' + Date.now());
          pfSet(PF_TOKEN_LS, token);

          var remainingMs = 0;
          if (typeof res.remaining_seconds === 'number' && res.remaining_seconds > 0) {
            remainingMs = res.remaining_seconds * 1000;
          } else if (res.expired_at || res.expiry || res.expiry_date) {
            var expTime = new Date(res.expired_at || res.expiry || res.expiry_date).getTime();
            if (expTime > Date.now()) remainingMs = expTime - Date.now();
          }
          if (remainingMs <= 0) remainingMs = PF_CACHE_MS;

          var expFinal = String(Date.now() + Math.min(remainingMs, 30 * 24 * 3600 * 1000));
          pfSet(PF_EXP_LS, expFinal);

          // Generate cryptographic signature to prevent localStorage tampering
          var sig = _calcSig(token, hwid, expFinal);
          pfSet(PF_SIG_LS, sig);

          var sub = res.custom_title || res.title || (res.data && res.data.custom_title) || 'MIYAKO PREMIUM VIP';
          var rem = res.remaining || (res.data && res.data.remaining) || '';
          pfSet(PF_SUBTITLE_LS, sub);
          if (rem) pfSet(PF_REMAIN_LS, rem);

          cb(true, res.message || 'Login berhasil');
        } else {
          var msg = (res && res.message) ? res.message : _0xd(17);
          cb(false, msg);
        }
      })
      .catch(function () {
        tryEndpoint(index + 1);
      });
    }

    tryEndpoint(0);
  }

  function pfCacheValid() {
    var tok = pfGet(PF_TOKEN_LS, '');
    var exp = parseInt(pfGet(PF_EXP_LS, '0'), 10) || 0;
    var sig = pfGet(PF_SIG_LS, '');
    if (!tok || !sig || exp <= Date.now()) return false;

    // Cryptographic HMAC tamper verification
    var hwid = getDeviceHwid();
    var expectedSig = _calcSig(tok, hwid, exp);
    if (sig !== expectedSig) {
      // Tampering detected! Clean all keys immediately
      pfDel(PF_TOKEN_LS);
      pfDel(PF_EXP_LS);
      pfDel(PF_SIG_LS);
      return false;
    }
    return true;
  }

  function ensureLobbyBadge() {
    try {
      if (document.getElementById('nova-lobby-badge')) return;
      var b = document.createElement('div');
      b.id = 'nova-lobby-badge';
      b.style.cssText = 'position:fixed;top:12px;left:14px;z-index:999999;pointer-events:none;user-select:none;font-family:Tahoma,Arial,sans-serif;line-height:1.3;';
      b.innerHTML = '<div style="display:inline-block;padding:2px 7px;background:#e65c00;color:#fff;font-weight:900;font-size:11px;border-radius:3px;letter-spacing:0.5px;box-shadow:0 1px 3px rgba(0,0,0,0.6);">MIYAKO PREMIUM</div>' +
                    '<div style="margin-top:2px;font-size:11px;color:#ffd27a;text-shadow:0 1px 3px #000;font-weight:600;">Miyako-Prem • VIP ACCESS</div>' +
                    '<div style="font-size:10px;color:#ffd27acc;text-shadow:0 1px 2px #000;">Panel: qyz.vercel.app</div>';
      (document.body || document.documentElement).appendChild(b);
    } catch (e) {}
  }

  function pfPrompt(title, msg, cb) {
    function mk() {
      try {
        var existing = document.querySelector('div[data-pf-prompt="1"]');
        if (existing) existing.remove();

        var wrap = document.createElement('div');
        wrap.setAttribute('data-pf-prompt', '1');
        wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(3px);z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Tahoma,Arial,sans-serif;user-select:none;';

        var style = document.createElement('style');
        style.textContent = 'div[data-pf-prompt="1"] input::placeholder { color: rgba(255,210,122,0.55); font-weight: bold; letter-spacing: 1.5px; }';
        wrap.appendChild(style);

        // Top-left lobby badge (classic style matching Image 2)
        var badge = document.createElement('div');
        badge.style.cssText = 'position:fixed;top:12px;left:14px;z-index:2147483647;pointer-events:none;line-height:1.3;';
        badge.innerHTML = '<div style="display:inline-block;padding:2px 7px;background:#e65c00;color:#fff;font-weight:900;font-size:11px;border-radius:3px;letter-spacing:0.5px;box-shadow:0 1px 3px rgba(0,0,0,0.6);">MIYAKO PREMIUM</div>' +
                          '<div style="margin-top:2px;font-size:11px;color:#ffd27a;text-shadow:0 1px 3px #000;font-weight:600;">Miyako-Prem • VIP ACCESS</div>' +
                          '<div style="font-size:10px;color:#ffd27acc;text-shadow:0 1px 2px #000;">Panel: qyz.vercel.app</div>';
        wrap.appendChild(badge);

        // Center card container
        var box = document.createElement('div');
        box.style.cssText = 'display:flex;flex-direction:column;align-items:center;text-align:center;padding:20px;width:min(340px,92vw);box-sizing:border-box;';

        // Sparkle Title
        var t = document.createElement('div');
        t.style.cssText = 'font-size:18px;font-weight:900;color:#ffd27a;text-shadow:0 0 12px rgba(255,210,122,0.6),0 2px 4px #000;letter-spacing:1px;display:flex;align-items:center;gap:6px;';
        t.innerHTML = '<span style="color:#ffb703">✦</span> MIYAKO PREMIUM <span style="color:#ffb703">✦</span>';

        // Subtitle 1
        var sub1 = document.createElement('div');
        sub1.style.cssText = 'margin-top:6px;font-size:11px;color:#ffd27acc;font-weight:600;letter-spacing:0.3px;text-shadow:0 1px 2px #000;';
        sub1.textContent = 'Miyako-Prem • Buy / Manage: qyz.vercel.app';

        // Subtitle 2
        var sub2 = document.createElement('div');
        sub2.style.cssText = 'margin-top:2px;margin-bottom:16px;font-size:10px;font-weight:800;color:#ffd27a;letter-spacing:2px;text-shadow:0 1px 2px #000;';
        sub2.textContent = 'VIP ACCESS';

        // Centered Key Input Box
        var inp = document.createElement('input');
        inp.type = 'text';
        var savedVal = pfGet(PF_KEY_LS, '');
        if (savedVal === 'MYK') savedVal = '';
        inp.value = savedVal;
        inp.placeholder = 'MASUKIN KEY';
        inp.autocomplete = 'off';
        inp.spellcheck = false;
        inp.style.cssText = 'width:min(310px,86vw);height:42px;box-sizing:border-box;background:#0c0f16;border:1.5px solid #d4af37;border-radius:7px;color:#ffd27a;font:bold 14px Tahoma,Arial,monospace;text-align:center;letter-spacing:1.5px;outline:none;box-shadow:0 4px 18px rgba(0,0,0,0.8),inset 0 1px 4px rgba(0,0,0,0.9);transition:border-color .2s,box-shadow .2s;';

        inp.addEventListener('focus', function () {
          inp.style.borderColor = '#ffd27a';
          inp.style.boxShadow = '0 0 14px rgba(255,210,122,0.4), inset 0 1px 4px rgba(0,0,0,0.9)';
        });
        inp.addEventListener('blur', function () {
          inp.style.borderColor = '#d4af37';
          inp.style.boxShadow = '0 4px 18px rgba(0,0,0,0.8), inset 0 1px 4px rgba(0,0,0,0.9)';
        });

        // OK Button (classic matching Image 2)
        var btnOk = document.createElement('button');
        btnOk.textContent = 'OK';
        btnOk.style.cssText = 'margin-top:14px;width:100px;height:36px;background:linear-gradient(180deg,#1e2533 0%,#0f141d 100%);border:1.5px solid #d4af37;border-radius:7px;color:#ffd27a;font:bold 13px Tahoma,Arial,sans-serif;letter-spacing:1px;cursor:pointer;text-shadow:0 1px 2px #000;box-shadow:0 4px 12px rgba(0,0,0,0.7);transition:all .15s;';

        btnOk.addEventListener('mouseenter', function () {
          btnOk.style.borderColor = '#ffe6a0';
          btnOk.style.background = 'linear-gradient(180deg,#2a3548 0%,#171e2c 100%)';
          btnOk.style.transform = 'translateY(-1px)';
        });
        btnOk.addEventListener('mouseleave', function () {
          btnOk.style.borderColor = '#d4af37';
          btnOk.style.background = 'linear-gradient(180deg,#1e2533 0%,#0f141d 100%)';
          btnOk.style.transform = 'translateY(0)';
        });

        // Status / Message Display
        var st = document.createElement('div');
        st.style.cssText = 'margin-top:12px;font-size:11px;font-weight:700;color:#f87171;min-height:18px;text-shadow:0 1px 2px #000;max-width:320px;line-height:1.4;text-align:center;';
        if (title && (title.indexOf('Expired') >= 0 || title.indexOf('Invalid') >= 0)) {
          st.textContent = 'KEY EXPIRED / TIDAK VALID';
        }

        box.appendChild(t);
        box.appendChild(sub1);
        box.appendChild(sub2);
        box.appendChild(inp);
        box.appendChild(btnOk);
        box.appendChild(st);
        wrap.appendChild(box);

        (document.body || document.documentElement).appendChild(wrap);
        setTimeout(function () {
          try {
            inp.focus();
            if (inp.value) inp.select();
          } catch (e) {}
        }, 80);

        function close() { try { wrap.remove(); } catch (e) {} }

        function submit() {
          var k = (inp.value || '').trim();
          if (!k) {
            st.style.color = '#f87171';
            st.textContent = 'KEY TIDAK BOLEH KOSONG';
            return;
          }
          st.style.color = '#ffd27a';
          st.textContent = 'MEMERIKSA KE PANEL MIYAKO...';
          btnOk.disabled = true;
          btnOk.style.opacity = '.6';

          pfValidate(k, function (ok, reason) {
            btnOk.disabled = false;
            btnOk.style.opacity = '1';
            if (ok) {
              st.style.color = '#4ade80';
              st.textContent = '✔ LOGIN BERHASIL';
              pfSet(PF_KEY_LS, k);
              ensureLobbyBadge();
              setTimeout(function () {
                close();
                cb(k);
              }, 400);
            } else {
              st.style.color = '#f87171';
              st.textContent = (reason || 'KEY TIDAK TERDAFTAR DI PANEL MIYAKO').toUpperCase();
              inp.focus();
              inp.select();
            }
          });
        }

        btnOk.addEventListener('click', submit);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
      } catch (e) { cb(null); }
    }
    if (document.body) mk();
    else document.addEventListener('DOMContentLoaded', mk, { once: true });
  }

  function pfGate() {
    ensureLobbyBadge();
    if (pfCacheValid()) { bootCore(); startLicenseWatcher(); return; }
    var saved = pfGet(PF_KEY_LS, '');
    if (saved === 'MYK') {
      pfDel(PF_KEY_LS);
      saved = '';
    }
    if (saved) {
      pfValidate(saved, function (ok) {
        if (ok) { bootCore(); startLicenseWatcher(); }
        else {
          pfPrompt('Panel Miyako — License Expired / Invalid', 'Key tersimpan tidak valid atau masa aktif habis.', function (k) {
            if (k) { bootCore(); startLicenseWatcher(); }
          });
        }
      });
    } else {
      pfPrompt('MIYAKO PREMIUM — Panel Login', 'Masukkan Member Key dari Panel Miyako (qyz.vercel.app)', function (k) {
        if (k) { bootCore(); startLicenseWatcher(); }
      });
    }
  }

  var __pfWatcherStarted = false;
  function startLicenseWatcher() {
    if (__pfWatcherStarted) return;
    __pfWatcherStarted = true;

    setInterval(function () {
      try {
        if (pfCacheValid()) return;
        var existing = document.querySelector('div[data-pf-prompt="1"]');
        if (existing) return;
        try { if (window.__pb && window.__pb.off) window.__pb.off(); } catch (e) {}
        pfPrompt(
          'Masa Aktif Habis',
          'Sesi masa aktif Member Key kamu telah berakhir. Masukkan Member Key baru:',
          function (k) {
            if (k) {
              try { if (window.__pb && window.__pb.on) window.__pb.on(); } catch (e) {}
              __pfWatcherStarted = false;
              startLicenseWatcher();
            } else {
              setTimeout(function () {
                if (!pfCacheValid()) location.reload();
              }, 3000);
            }
          }
        );
      } catch (e) {}
    }, 60000);
  }

  function bootCore() {
    var V = '2.5.9';
    var BRAND = 'MIYAKO PREMIUM';
    function log() {
      try {
        var args = [].slice.call(arguments).map(function (a) {
          if (typeof a === 'string') {
            return a.replace(/esp|aim|wall|hack|cheat|recoil|bone|fov|speed/gi, '***');
          }
          return a;
        });
        console.log.apply(console, ['[MYK]'].concat(args));
      } catch (e) {}
    }

    var SEED = (function () {
      try { return (crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0; } catch (e) { return (Math.random() * 1e9) | 0; }
    })();

    /* LAYER 0.5 — Session & Cookie persistence (PBMobileNativo standard) */
    try {
      document.cookie = 'pbapp=1; max-age=31536000; path=/; secure; samesite=lax';
      var SS = sessionStorage, LS = localStorage, K = 'pbweb_app_ss';

      // Clean up any stale room tokens that block entering new match
      try {
        SS.removeItem('pb_noboot');
        var appSs = LS.getItem(K);
        if (appSs) {
          var parsedSs = JSON.parse(appSs);
          if (parsedSs && (parsedSs.pbweb_battle || parsedSs.pb_noboot)) {
            delete parsedSs.pbweb_battle;
            delete parsedSs.pb_noboot;
            LS.setItem(K, JSON.stringify(parsedSs));
          }
        }
      } catch (eCl) {}

      if (!SS.getItem('pbweb_sid') && !SS.getItem('pbweb')) {
        var j = LS.getItem(K);
        if (j) {
          var o = JSON.parse(j);
          for (var k in o) {
            if (k === 'pbweb_battle' || k === 'pbweb_bat_n' || k === 'pb_noboot') continue;
            try { SS.setItem(k, o[k]); } catch (e) {}
          }
        }
      }
      var dumpSS = function () {
        try {
          var o = {};
          for (var i = 0; i < SS.length; i++) {
            var kk = SS.key(i);
            if (kk === 'pbweb_battle' || kk === 'pbweb_bat_n' || kk === 'pb_noboot') continue;
            o[kk] = SS.getItem(kk);
          }
          LS.setItem(K, JSON.stringify(o));
        } catch (e) {}
      };
      window.addEventListener('pagehide', dumpSS);
      window.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') dumpSS(); });
      setInterval(dumpSS, 4000);
    } catch (eSS) {}

    /* LAYER 0.6 — Anti-Cheat Telemetry Suppressor (blocks acflag packets) */
    (function installAcSuppressor() {
      try {
        var targetWin = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
        var OrigWS = targetWin.WebSocket;
        if (OrigWS && !OrigWS.__acHooked) {
          OrigWS.__acHooked = true;
          var origSend = OrigWS.prototype.send;
          OrigWS.prototype.send = function (data) {
            if (typeof data === 'string' && (data.indexOf('acflag') >= 0 || data.indexOf('ac\\u0066lag') >= 0)) {
              return; // Drop AC telemetry silently
            }
            return origSend.apply(this, arguments);
          };
          try {
            OrigWS.prototype.send.toString = function () { return 'function send() { [native code] }'; };
          } catch (eT) {}
        }
      } catch (eA) {}
    })();

    /* LAYER 1 — preboot (universal dual-gate & SRI bypass) */
    (function preboot() {
      try {
        // Skip preboot if running in native Android App, engine already present, or match already loading
        if (window.PBAndroid || (typeof unsafeWindow !== 'undefined' && unsafeWindow.PBAndroid)) {
          log('Native Android APK bridge detected, skipping preboot');
          return;
        }
        if (window.G || (typeof unsafeWindow !== 'undefined' && unsafeWindow.G) || window.HUDO || window.GAME_READY) {
          log('Engine already active, skipping preboot');
          return;
        }
        if (window.__pbBoot) return;
        window.__pbBoot = 1;

        if (!/\/jogo|game|play|room|match|\.html/.test(location.pathname) && location.pathname !== '/') return;

        // Never rewrite document on /jogo or in game rooms (prevents breaking arena WebSocket and Cloudflare)
        if (/\/jogo|game\.html/.test(location.pathname)) {
          log('In game arena (/jogo), preserving native document lifecycle');
          return;
        }

        try { var nb = +sessionStorage.getItem('pb_noboot') || 0; if (nb && Date.now() - nb < 120000) return; } catch (e0) {}
        if (document.readyState === 'complete') return;

        function xget(u, accept) {
          var x = new XMLHttpRequest(); x.open('GET', u, false);
          try { x.setRequestHeader('Accept', accept); } catch (e) {}
          x.send(null);
          if (x.status !== 200 || !x.responseText) throw new Error('xhr ' + x.status);
          return x.responseText;
        }
        var html = '';
        try {
          html = xget(location.href, 'text/html,*/*');
        } catch (eXHR) {
          log('Synchronous XHR blocked or network error, fallback to runtime hooks');
          return;
        }

        var bm = /src="([^"]*\/static\/game\/(?:bundle|game)\.js[^"]*)"/.exec(html);
        if (!bm) return;
        var bsrc = xget(new URL(bm[1], location.href).href, '*/*');

        var patched = false;

        // 1. Unconditional window.G patch (matches vt&&(window.G= or ji&&(window.G= or Ui&&(window.G= or anyVar&&(window.G=)
        bsrc = bsrc.replace(/([a-zA-Z0-9_$]+)\s*&&\s*(\(?window\.G\s*=)/g, function (m, p1, p2) {
          patched = true;
          log('gate window.G patched (' + p1 + ')');
          return '!0&&' + p2;
        });

        // 2. Unconditional window.RND patch
        bsrc = bsrc.replace(/([a-zA-Z0-9_$]+)\s*&&\s*(\(?window\.RND\s*=)/g, function (m, p1, p2) {
          patched = true;
          return '!0&&' + p2;
        });

        // 3. Patch modern localhost regex: vt=f.has("test")&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
        bsrc = bsrc.replace(/([a-zA-Z0-9_$]+)\s*=\s*[^;]*?localhost[^;]*?\.test\(location\.hostname\)/g, function (m, p1) {
          patched = true;
          log('gate modern localhost patched (' + p1 + ')');
          return p1 + '=!0';
        });

        // 4. Patch legacy localhost equality: const Ui="localhost"===location.hostname...
        bsrc = bsrc.replace(/(?:let|const|var)?\s*([a-zA-Z0-9_$]+)\s*=\s*"localhost"===location\.hostname[^;,\n]*/g, function (m, p1) {
          patched = true;
          log('gate legacy hostname patched (' + p1 + ')');
          return p1 + '=!0';
        });

        // 5. Standalone localhost regex test
        if (/\/\^\(localhost\|127\\\.0\\\.0\\\.1\)\$\//.test(bsrc)) {
          bsrc = bsrc.replace(/\/\^\(localhost\|127\\\.0\\\.0\\\.1\)\$\//g, '/.*/');
          patched = true;
        }

        // 6. Disable kc() anti-cheat scanner
        bsrc = bsrc.replace(/function kc\(\)\s*\{/, function () {
          patched = true;
          return 'function kc(){return;';
        });

        // 7. Drop acflag packets in bundle
        bsrc = bsrc.replace(/function R\(t\)\s*\{/, function () {
          patched = true;
          return 'function R(t){if(t&&"acflag"===t.t)return;';
        });

        // 8. If bundle was already patched or has window.G assignment
        if (bsrc.indexOf('!0&&(window.G=') >= 0 || bsrc.indexOf('!0&&window.G=') >= 0 || bsrc.indexOf('window.G=') >= 0) {
          patched = true;
        }

        if (!patched) { log('gate tidak cocok, abort'); return; }

        var parsed = new DOMParser().parseFromString(html, 'text/html');
        // Strip integrity to avoid SRI failures with blob URL replacement
        [].slice.call(parsed.querySelectorAll('script[integrity]')).forEach(function (s) { s.removeAttribute('integrity'); });
        var scripts = [].slice.call(parsed.querySelectorAll('script')).map(function (s) {
          return { src: s.getAttribute('src'), text: s.textContent, type: s.getAttribute('type') || '' };
        });
        if (!scripts.length) return;
        [].slice.call(parsed.querySelectorAll('script')).forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); });
        var dt = parsed.doctype ? '<!doctype ' + parsed.doctype.name + '>' : '<!doctype html>';
        var clean = dt + parsed.documentElement.outerHTML;
        var burl = '';
        try { burl = URL.createObjectURL(new Blob([bsrc], { type: 'text/javascript' })); } catch (e1) {}

        try { document.open(); document.write(clean); document.close(); }
        catch (e2) { try { sessionStorage.setItem('pb_noboot', String(Date.now())); } catch (e3) {} return; }

        var i = 0;
        function next() {
          while (i < scripts.length) {
            var s = scripts[i++];
            try {
              var t = (s.type || '').toLowerCase();
              if (t && t.indexOf('javascript') < 0 && t.indexOf('ecmascript') < 0) continue;
              var el = document.createElement('script');
              var head = document.head || document.documentElement;
              if (s.src) {
                var abs;
                try { abs = new URL(s.src, location.href).href; } catch (eU) { abs = s.src; }
                if (/\/static\/game\/(?:bundle|game)\.js(\?|$)/.test(abs)) abs = burl || '';
                if (abs) {
                  el.src = abs; el.async = false;
                  var done = false;
                  var fin = function () { if (done) return; done = true; clearTimeout(to); next(); };
                  var to = setTimeout(fin, 20000);
                  el.onload = el.onerror = fin;
                  head.appendChild(el); return;
                }
                el.textContent = bsrc; head.appendChild(el); continue;
              }
              el.textContent = s.text; head.appendChild(el);
            } catch (eL) {}
          }
        }
        next();

        // Safe watchdog: Never abort or reload if map, assets, or match are actively loading
        setTimeout(function () {
          try {
            if (window.HUDO || window.GAME_READY) return;
            if (document.querySelector('canvas') || document.getElementById('ldScr') || document.getElementById('waitGo')) return;
            var sMsg = document.getElementById('startMsg');
            if (sMsg && sMsg.textContent && (sMsg.textContent.indexOf('Carregando') >= 0 || sMsg.textContent.indexOf('Conectando') >= 0)) return;
          } catch (e) {}
        }, 45000);
      } catch (e) {}
    })();

    /* LAYER 1.5 — Dynamic runtime interceptors for window.G, Three.js & Engine State */
    (function installDynamicHooks() {
      try {
        var targetWin = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
        var _gRef = targetWin.G || window.G;
        try {
          Object.defineProperty(targetWin, 'G', {
            configurable: true,
            enumerable: true,
            get: function () { return _gRef; },
            set: function (val) {
              _gRef = val;
              try { window.G = val; } catch (e) {}
              if (val && !G) { G = val; st.G = true; log('G intercepted via setter', V); }
            }
          });
        } catch (eG) {}
        if (targetWin !== window) {
          try {
            Object.defineProperty(window, 'G', {
              configurable: true,
              enumerable: true,
              get: function () { return _gRef; },
              set: function (val) { _gRef = val; if (val && !G) { G = val; st.G = true; } }
            });
          } catch (eG2) {}
        }
        if (_gRef && !G) { G = _gRef; st.G = true; }

        function hookThree() {
          var T = targetWin.__THREE__ || window.__THREE__ || targetWin.THREE || window.THREE;
          if (T && T.WebGLRenderer && !T.WebGLRenderer.__pbHooked) {
            T.WebGLRenderer.__pbHooked = true;
            var origRender = T.WebGLRenderer.prototype.render;
            T.WebGLRenderer.prototype.render = function (scene, camera) {
              try {
                var el = this.domElement;
                var isPreview = el && el.closest && el.closest('#ldLine, #ldScr');
                if (camera && scene && !isPreview) {
                  if (!targetWin.G) targetWin.G = {};
                  if (!targetWin.G.camera) targetWin.G.camera = camera;
                  if (!targetWin.G.scene) targetWin.G.scene = scene;
                  if (!window.G) window.G = targetWin.G;
                  if (!G && targetWin.G.P) { G = targetWin.G; st.G = true; }
                }
              } catch (eR) {}
              return origRender.apply(this, arguments);
            };
          }
        }
        hookThree();
        var hThreeIv = setInterval(function () {
          hookThree();
          var curG = targetWin.G || window.G || _gRef;
          if (curG && curG.camera && curG.P) {
            if (!G) { G = curG; st.G = true; }
            clearInterval(hThreeIv);
          }
        }, 150);

      } catch (eH) {}
    })();

    var HIDDEN = { pb: null, pbvis: null, pbnade: null, pbqc: null, pbx: null };

    // P — aim params
    //   aimMode   : 'pov' (default) atau 'legacy'
    //   povCircleR: radius POV circle (px) — dipakai untuk RING VISUAL & CEK AIMBOT sekaligus
    var P = {
      cone: 0.45, reach: 150, autoFire: 0, gain: 0.9, headR: 0.11, mode: 'near', bias: 0.35,
      aimMode: 'pov', povCircleR: 180
    };
    var O = { sens: 0.5, fov: 70, invert: false };
    function readOpts() {
      try {
        var s = localStorage.getItem('pbweb_opts');
        if (!s) return;
        var o = JSON.parse(s);
        if (typeof o.sens === 'number' && o.sens > 0) O.sens = o.sens;
        if (typeof o.fov === 'number' && o.fov > 0) O.fov = o.fov;
        O.invert = !!o.invert;
      } catch (e) {}
    }
    readOpts();
    try { addEventListener('pbopts', function () { readOpts(); }); } catch (e) {}

    try {
      var _am = localStorage.getItem('ir_aimmode');
      if (_am === 'legacy' || _am === 'pov') P.aimMode = _am;
      var _pr = parseFloat(localStorage.getItem('ir_povcirc'));
      if (isFinite(_pr) && _pr >= 40 && _pr <= 400) P.povCircleR = _pr;
    } catch (e) {}

    var G = null, aimOn = true, fireHeld = 0, nextTap = 0, holding = false;
    var lastPick = null, st = { v: V, aim: true, G: false, bots: 0, enemies: 0, lock: 0, err: 0, fire: 0, dist: 0 };

    var DBG = { el: null, n: 0 };
    function dbg(t) {
      try {
        if (!DBG.el) {
          var d = document.createElement('div');
          d.setAttribute('data-pb', '1');
          d.style.cssText = 'position:fixed;left:6px;bottom:6px;padding:2px 6px;background:#000a;color:#fff;font:11px monospace;z-index:2147483000;pointer-events:none;border-radius:2px';
          (document.body || document.documentElement).appendChild(d);
          DBG.el = d;
        }
        DBG.el.textContent = t;
      } catch (e) {}
    }
    setInterval(function () {
      if (DBG.n > 3) return;
      if (game()) { dbg('MIYAKO PREMIUM'); if (++DBG.n > 3) { try { DBG.el.remove(); } catch (e) {} DBG.el = null; } }
      else if (!DBG.n) { dbg('MIYAKO PREMIUM'); }
    }, 1000);

    function game() {
      try {
        var g = (typeof unsafeWindow !== 'undefined' && unsafeWindow && unsafeWindow.G) || window.G || G;
        if (g && g.P && g.camera && (g.bots || g.scene)) return g;
      } catch (e) {}
      return null;
    }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function wrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
    function wpos(b, out) { var e = b.matrixWorld.elements; out.x = e[12]; out.y = e[13]; out.z = e[14]; return out; }
    var A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 };

    /* ===== POV / LOS AIM HELPERS ===== */
    var _hpOut = { x: 0, y: 0, z: 0 };
    var _pv = null, _pDir = { x: 0, y: 0, z: 0 };

    function headPoint(p) {
      if (!p) return null;
      var by = p.c && p.c.byName;
      if (by) {
        var h = by.Head || by.head || by.bone_head || null;
        var g = by.Bone_HeadGearAttach || by.bone_headgearattach || null;
        if (h && g) {
          wpos(h, A); wpos(g, B);
          _hpOut.x = (A.x + B.x) * .5;
          _hpOut.y = (A.y + B.y) * .5;
          _hpOut.z = (A.z + B.z) * .5;
          return _hpOut;
        }
        if (h || g) {
          wpos(h || g, _hpOut);
          return _hpOut;
        }
      }
      var mm = p.obj && p.obj.matrixWorld && p.obj.matrixWorld.elements;
      if (mm) { _hpOut.x = mm[12]; _hpOut.y = mm[13] + 1.55; _hpOut.z = mm[14]; return _hpOut; }
      if (p.mover && p.mover.pos) { _hpOut.x = p.mover.pos.x; _hpOut.y = p.mover.pos.y + 1.55; _hpOut.z = p.mover.pos.z; return _hpOut; }
      return null;
    }

    /**
     * Cek apakah target ada di dalam POV CIRCLE.
     * Proyeksikan head ke layar (px), lalu bandingkan jaraknya ke center layar
     * dengan radius P.povCircleR. Ini yang bikin aimbot benar-benar
     * "wajib masuk lingkaran POV".
     */
    function isInsidePOVCircle(cam, hp) {
      try {
        if (!_pv) _pv = cam.position.clone();
        var ndc = _pv.set(hp.x, hp.y, hp.z).project(cam);
        if (!(ndc.z > -1 && ndc.z < 1)) return false;

        // convert NDC → screen pixel offset dari center
        var px = ndc.x * (innerWidth / 2);
        var py = -ndc.y * (innerHeight / 2);
        var distPx = Math.sqrt(px * px + py * py);
        return distPx <= P.povCircleR;
      } catch (e) { return false; }
    }

    function hasLineOfSight(g, cam, hp) {
      try {
        if (typeof g.cast !== 'function') return true;
        var eye = cam.position;
        var dx = hp.x - eye.x, dy = hp.y - eye.y, dz = hp.z - eye.z;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (!(dist > 0.5)) return false;
        _pDir.x = dx / dist; _pDir.y = dy / dist; _pDir.z = dz / dist;
        var hit = g.cast(eye, _pDir, dist - 0.35);
        return !hit;
      } catch (e) { return true; }
    }

    function isBotReal(p) {
      if (!p || !p.c) return false;
      if (p.dead || !(p.hp > 0)) return false;
      return true;
    }

    function move(dx, dy) {
      var ev;
      try { ev = new MouseEvent('mousemove', { bubbles: true, cancelable: true, movementX: dx, movementY: dy }); }
      catch (e) { ev = new MouseEvent('mousemove', { bubbles: true, cancelable: true }); }
      if (ev.movementX !== dx) { try { Object.defineProperty(ev, 'movementX', { value: dx }); } catch (e) {} }
      if (ev.movementY !== dy) { try { Object.defineProperty(ev, 'movementY', { value: dy }); } catch (e) {} }
      (document.body || document.documentElement).dispatchEvent(ev);
    }
    function down() { try { (document.body || document.documentElement).dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); } catch (e) {} }
    function up() { try { (document.body || document.documentElement).dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 })); } catch (e) {} holding = false; }

    var fireIds = new Set();
    function inZone(t) { return t.clientX > innerWidth * 0.50 && t.clientY > innerHeight * 0.45; }
    function syncFire() { fireHeld = fireIds.size; st.fire = fireHeld; }
    addEventListener('touchstart', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; if (inZone(t)) fireIds.add(t.identifier); }
      syncFire();
    }, true);
    addEventListener('touchmove', function (e) {
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (inZone(t)) fireIds.add(t.identifier); else fireIds.delete(t.identifier);
      }
      syncFire();
    }, true);
    function touchEnd(e) { for (var i = 0; i < e.changedTouches.length; i++) fireIds.delete(e.changedTouches[i].identifier); syncFire(); }
    addEventListener('touchend', touchEnd, true);
    addEventListener('touchcancel', touchEnd, true);

    var F = { x: 0, y: 0, z: 0 }, C = { x: 0, y: 0, z: 0 };

    function tick() {
      requestAnimationFrame(tick);
      if (!G) { G = game(); if (!G) return; st.G = true; log('G unlocked', V); try { buzz(30); } catch (e) {} }
      var g = G, self = g.P.s, cam = g.camera;
      if (!self || self.dead) { if (holding) up(); lastPick = null; st.lock = 0; return; }
      var now = performance.now(), m = cam.matrixWorld.elements;
      C.x = m[12]; C.y = m[13]; C.z = m[14];
      var yaw = +self.yaw || 0, pitch = +self.pitch || 0;
      var cp = Math.cos(pitch);
      F.x = -Math.sin(yaw) * cp; F.y = Math.sin(pitch); F.z = -Math.cos(yaw) * cp;

      var useLegacy = (P.aimMode === 'legacy');

      var best = null, bestP = null, bestA = 1e9, bestD = 1e9, myTeam = self.team, list = g.bots, n = 0, en = 0;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!isBotReal(p)) continue;
        n++;
        if (p.team === myTeam) continue;
        if (p === self) continue;

        var hp = headPoint(p); if (!hp) continue;
        var dx = hp.x - C.x, dy = hp.y - C.y, dz = hp.z - C.z;
        var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 2 || d > P.reach) continue;

        // == POV MODE: wajib masuk POV circle (visual) + LOS ==
        if (!useLegacy) {
          if (!isInsidePOVCircle(cam, hp)) continue;
          if (!hasLineOfSight(g, cam, hp)) continue;
        }

        en++;
        var ey = wrap(Math.atan2(-dx, -dz) - yaw);
        var ep = Math.asin(clamp(dy / d, -1, 1)) - pitch;
        var a = Math.sqrt(ey * ey + ep * ep);
        if (a > P.cone) continue;

        var better = (P.mode === 'angle') ? (a < bestA) : (d < bestD - P.bias || (d <= bestD + P.bias && a < bestA));
        if (better) { bestA = a; bestD = d; best = p; bestP = { x: hp.x, y: hp.y, z: hp.z }; }
      }
      st.bots = n; st.enemies = en;
      if (!best || !aimOn) { lastPick = null; st.lock = 0; if (holding) up(); return; }

      // re-verify sebelum lock (POV + LOS)
      if (!useLegacy) {
        if (!isInsidePOVCircle(cam, bestP) || !hasLineOfSight(g, cam, bestP)) {
          lastPick = null; st.lock = 0; if (holding) up(); return;
        }
      }

      var t = O.sens * (cam.fov / O.fov) * 0.005;
      if (!(t > 0)) return;
      var ey2 = wrap(Math.atan2(-(bestP.x - C.x), -(bestP.z - C.z)) - yaw);
      var d2 = Math.hypot(bestP.x - C.x, bestP.y - C.y, bestP.z - C.z);
      var ep2 = Math.asin(clamp((bestP.y - C.y) / d2, -1, 1)) - pitch;
      var px = clamp(-ey2 / t * P.gain, -220, 220);
      var py = clamp((O.invert ? 1 : -1) * ep2 / t * P.gain, -220, 220);
      if (Math.abs(px) + Math.abs(py) > 0.5) move(px, py);
      st.err = bestA; st.dist = bestD; st.lock = 1; lastPick = best;

      if (!(P.autoFire || fireHeld) || now < nextTap || holding) return;

      if (!useLegacy) {
        if (!hasLineOfSight(g, cam, bestP) && !FL.wallbang) return;
      }

      var hit = null;
      try { hit = best.hitTest(C, F, P.reach); } catch (e) { hit = null; }
      if (!hit || !hit.head) return;
      down(); holding = true;
      var holdMs = 45 + Math.random() * 30;
      setTimeout(function () { if (holding) up(); }, holdMs);
      nextTap = now + holdMs + 90 + Math.random() * 70;
    }

    function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
    setInterval(function () {
      try { var Bx = window.PBAndroid, v; if (Bx && Bx.poll) v = Bx.poll();
        if (v === 1) { aimOn = true; st.aim = true; buzz([20, 40, 20]); }
        else if (v === -1) { aimOn = false; st.aim = false; up(); buzz(60); }
      } catch (e) {}
    }, 120);
    setInterval(function () { if (!G) { G = game(); if (G) { st.G = true; log('G late unlock'); } } }, 500);
    setInterval(function () {
      try {
        if (!window.__pbx && HIDDEN.pbx) { try { window.__pbx = HIDDEN.pbx; } catch (e) {} }
      } catch (e) {}
    }, 2000);

    var FL = {
      wallbang: 1,
      infAmmo: 1,
      noRecoil: 1,
      godmode: 0,
      noclip: 0,
      nadeAim: 1,
      antiKick: 1
    };

    var PB_API = {
      state: function () {
        return {
          v: V, aim: aimOn, G: !!G,
          bots: st.bots, enemies: st.enemies, lock: st.lock,
          dist: +st.dist.toFixed(2), mode: P.mode, aimMode: P.aimMode,
          povCircleR: P.povCircleR,
          err: +(st.err * 57.2958).toFixed(2), fire: fireHeld, autoFire: P.autoFire,
          sens: O.sens, fov: O.fov
        };
      },
      cfg: function (o) { if (o) for (var k in o) if (k in P) P[k] = o[k]; return P; },
      on: function () { aimOn = true; st.aim = true; return 'on'; },
      off: function () { aimOn = false; st.aim = false; up(); return 'off'; },
      aimMode: function (mode) {
        if (mode === 'pov' || mode === 'legacy') {
          P.aimMode = mode;
          try { localStorage.setItem('ir_aimmode', mode); } catch (e) {}
        }
        return P.aimMode;
      },
      povCircle: function (v) {
        if (typeof v === 'number' && v >= 40 && v <= 400) {
          P.povCircleR = v;
          try { localStorage.setItem('ir_povcirc', String(v)); } catch (e) {}
        }
        return P.povCircleR;
      },
      list: function () {
        var g = game(); if (!g) return 'no G';
        return (g.bots || []).map(function (p) {
          return { id: p.id, team: p.team, my: p.team === g.P.s.team, dead: !!p.dead, hp: p.hp, vis: p.obj && p.obj.visible, bot: !!p.isBot };
        });
      },
      head: function () {
        var hp = lastPick && headPoint(lastPick);
        return hp ? { x: +hp.x.toFixed(2), y: +hp.y.toFixed(2), z: +hp.z.toFixed(2), team: lastPick.team, hp: lastPick.hp } : null;
      }
    };
    window.__pb = PB_API; HIDDEN.pb = PB_API;

    /* ESP */
    var E = { on: 1, wrap: null, host: null, hostAt: 0, slots: [], last: 0, n: 0 };
    function eInit() {
      if (E.wrap && E.wrap.parentNode) return true;
      var host = document.body || document.documentElement;
      if (!host) return false;
      var w = document.createElement('div');
      w.setAttribute('data-pb', '1');
      w.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2147483000';
      host.appendChild(w);
      E.wrap = w; E.slots = [];
      return true;
    }
    function eSlot(i) {
      var s = E.slots[i];
      if (s) return s;
      var box = document.createElement('div');
      box.style.cssText = 'position:absolute;left:0;top:0;box-sizing:border-box;border:1px solid rgba(0,200,90,.9);border-radius:1px;display:none;will-change:transform';
      var hb = document.createElement('div');
      hb.style.cssText = 'position:absolute;left:-1px;top:-5px;width:calc(100% + 2px);height:3px;background:rgba(0,0,0,.35)';
      var hf = document.createElement('div');
      hf.style.cssText = 'position:absolute;left:0;top:0;height:100%;width:100%;background:#2cc76a';
      hb.appendChild(hf);
      var dot = document.createElement('div');
      dot.style.cssText = 'position:absolute;left:50%;top:-4px;width:3px;height:3px;margin-left:-2px;background:#ff3b30;border-radius:50%';
      var tx = document.createElement('div');
      tx.style.cssText = 'position:absolute;right:0;top:-15px;font:10px/12px Tahoma,sans-serif;color:#0a5c2a;text-shadow:0 1px 2px #fff;white-space:nowrap;font-weight:700';
      box.appendChild(hb); box.appendChild(dot); box.appendChild(tx);
      E.wrap.appendChild(box);
      s = { box: box, hp: hf, tx: tx };
      E.slots[i] = s;
      return s;
    }
    function eClear() { for (var i = 0; i < E.slots.length; i++) E.slots[i].box.style.display = 'none'; E.n = 0; }
    function eHost() {
      var now = performance.now();
      if (E.host && E.host.parentNode && now - E.hostAt < 400) return E.host;
      E.hostAt = now;
      var best = null, ba = 0, cs = document.getElementsByTagName('canvas');
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (c.getAttribute('data-pb')) continue;
        var r = c.getBoundingClientRect(), a = r.width * r.height;
        if (a > ba) { ba = a; best = c; }
      }
      E.host = best || null;
      return E.host;
    }
    function eProj(cam, r, x, y, z) {
      if (!E.v) { try { E.v = cam.position.clone(); } catch (e) { return null; } }
      var d = E.v.set(x, y, z).project(cam);
      if (!(d.z > -1 && d.z < 1)) return null;
      return { x: r.left + (d.x * 0.5 + 0.5) * r.width, y: r.top + (-d.y * 0.5 + 0.5) * r.height };
    }
    function eDraw(g) {
      var cam = g.camera, list = g.bots, self = g.P && g.P.s;
      if (!list || !cam || !self || self.dead) { eClear(); return; }
      var host = eHost();
      if (!host) { eClear(); return; }
      var r = host.getBoundingClientRect();
      if (!(r.width > 0)) { eClear(); return; }
      var me = cam.matrixWorld && cam.matrixWorld.elements;
      var cx = me ? me[12] : 0, cy = me ? me[13] : 0, cz = me ? me[14] : 0;
      var my = self.team, idx = 0;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || p === self) continue;
        if (p.team === my) continue;
        if (p.dead || !(p.hp > 0)) continue;
        var hp = headPoint(p); if (!hp) continue;
        var mm = p.obj && p.obj.matrixWorld && p.obj.matrixWorld.elements;
        var feetX = mm ? mm[12] : (p.mover && p.mover.pos ? p.mover.pos.x : hp.x);
        var feetY = mm ? mm[13] : (p.mover && p.mover.pos ? p.mover.pos.y : hp.y - 1.55);
        var feetZ = mm ? mm[14] : (p.mover && p.mover.pos ? p.mover.pos.z : hp.z);
        var a = eProj(cam, r, hp.x, hp.y, hp.z), b = eProj(cam, r, feetX, feetY, feetZ);
        if (!a || !b) continue;
        var bh = b.y - a.y;
        if (!(bh > 6)) continue;
        if (a.x < r.left - 60 || a.x > r.left + r.width + 60 || b.y < r.top - 60 || a.y > r.top + r.height + 60) continue;
        var bw = bh * 0.42; if (bw > 400) bw = 400;
        var s = eSlot(idx++);
        s.box.style.display = 'block';
        s.box.style.transform = 'translate3d(' + (a.x - bw / 2).toFixed(1) + 'px,' + a.y.toFixed(1) + 'px,0)';
        s.box.style.width = bw.toFixed(1) + 'px';
        s.box.style.height = bh.toFixed(1) + 'px';
        var mxh = p.maxHp > 0 ? p.maxHp : 100;
        var f = Math.max(0, Math.min(1, (p.hp || 0) / mxh));
        s.hp.style.width = (f * 100).toFixed(0) + '%';
        s.hp.style.background = f > 0.5 ? '#2cc76a' : (f > 0.25 ? '#f5b942' : '#ff3b30');
        var dx = hp.x - cx, dy = hp.y - cy, dz = hp.z - cz;
        s.tx.textContent = Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz)) + 'm';
      }
      for (; idx < E.slots.length; idx++) E.slots[idx].box.style.display = 'none';
      E.n = idx;
    }
        /* BONE ESP */
    var BE = { on: 0, wrap: null, host: null, hostAt: 0, last: 0, range: 60 };
    var BONE_PAIRS = [
      ['Head','Neck'],['Neck','Spine3'],['Spine3','Spine2'],['Spine2','Spine1'],['Spine1','Pelvis'],
      ['Spine3','L_Clavicle'],['L_Clavicle','L_UpperArm'],['L_UpperArm','L_Forearm'],['L_Forearm','L_Hand'],
      ['Spine3','R_Clavicle'],['R_Clavicle','R_UpperArm'],['R_UpperArm','R_Forearm'],['R_Forearm','R_Hand'],
      ['Pelvis','L_Thigh'],['L_Thigh','L_Calf'],['L_Calf','L_Foot'],
      ['Pelvis','R_Thigh'],['R_Thigh','R_Calf'],['R_Calf','R_Foot']
    ];
    function beInit() {
      if (BE.wrap && BE.wrap.parentNode) return true;
      var host = document.body || document.documentElement;
      if (!host) return false;
      var w = document.createElement('canvas');
      w.setAttribute('data-pb', '1');
      w.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147482999';
      host.appendChild(w);
      BE.wrap = w;
      BE.ctx = w.getContext('2d');
      return true;
    }
    function beClear() { if (BE.ctx && BE.wrap) { BE.ctx.clearRect(0, 0, BE.wrap.width, BE.wrap.height); } }
    function beHost() {
      var now = performance.now();
      if (BE.host && BE.host.parentNode && now - BE.hostAt < 400) return BE.host;
      BE.hostAt = now;
      var best = null, ba = 0, cs = document.getElementsByTagName('canvas');
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (c.getAttribute('data-pb')) continue;
        var r = c.getBoundingClientRect(), a = r.width * r.height;
        if (a > ba) { ba = a; best = c; }
      }
      BE.host = best || null;
      return BE.host;
    }
    function beProject(cam, r, b, out) {
      if (!BE._v) { try { BE._v = cam.position.clone(); } catch (e) { return false; } }
      var e = b.matrixWorld.elements;
      var d = BE._v.set(e[12], e[13], e[14]).project(cam);
      if (!(d.z > -1 && d.z < 1)) return false;
      out.x = r.left + (d.x * 0.5 + 0.5) * r.width;
      out.y = r.top + (-d.y * 0.5 + 0.5) * r.height;
      return true;
    }
    function getBone(by, name) {
      if (!by) return null;
      return by[name] || by[name.toLowerCase()] || by['Bone_' + name] || by['bone_' + name.toLowerCase()] || null;
    }
    function beDraw(g) {
      if (!BE.on) { beClear(); return; }
      var cam = g.camera, list = g.bots, self = g.P && g.P.s;
      if (!list || !cam || !self || self.dead) { beClear(); return; }
      if (!beInit()) return;
      var host = beHost();
      if (!host) { beClear(); return; }
      var r = host.getBoundingClientRect();
      if (!(r.width > 0)) { beClear(); return; }
      var dpr = Math.min(2, devicePixelRatio || 1);
      var w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
      if (BE.wrap.width !== w || BE.wrap.height !== h) { BE.wrap.width = w; BE.wrap.height = h; }
      var ctx = BE.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(255,80,80,0.65)';
      ctx.shadowColor = 'rgba(255,80,80,0.4)';
      ctx.shadowBlur = 2;
      var my = self.team;
      var me = cam.matrixWorld.elements;
      var cx = me[12], cy = me[13], cz = me[14];
      var pa = { x: 0, y: 0 }, pb = { x: 0, y: 0 };
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || !p.obj || !p.c || p === self) continue;
        if (p.team === my) continue;
        if (p.dead || !(p.hp > 0)) continue;
        var mm = p.obj.matrixWorld && p.obj.matrixWorld.elements;
        if (!mm) continue;
        var dx = mm[12] - cx, dy = mm[13] - cy, dz = mm[14] - cz;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist > BE.range) continue;
        var by = p.c.byName;
        if (!by) continue;
        for (var j = 0; j < BONE_PAIRS.length; j++) {
          var ba = getBone(by, BONE_PAIRS[j][0]), bb = getBone(by, BONE_PAIRS[j][1]);
          if (!ba || !bb) continue;
          if (!beProject(cam, r, ba, pa)) continue;
          if (!beProject(cam, r, bb, pb)) continue;
          if (pa.x < r.left - 200 || pa.x > r.left + r.width + 200) continue;
          if (pa.y < r.top - 200 || pa.y > r.top + r.height + 200) continue;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
    }

    function eFrame() {
      requestAnimationFrame(eFrame);
      var g = G || game();
      if (g) { try { wbPatch(); } catch (e) {} try { ammoTick(); } catch (e) {} try { dmgTick(); } catch (e) {} }
      if (!E.on) { eClear(); } else {
        var t = performance.now();
        if (t - E.last < 33) { /* throttle */ }
        else {
          E.last = t;
          if (!eInit()) {} else if (!g) { eClear(); } else {
            try { eDraw(g); } catch (err) { eClear(); }
          }
        }
      }
      try { beDraw(g); } catch (e) { beClear(); }
    }
    try { requestAnimationFrame(eFrame); } catch (e) {}

    var DM = { at: 0, mult: 1.3 };
    function dmgTick() {
      var g = G || game(); if (!g || !g.P) return;
      var now = performance.now();
      if (now < DM.at) return;
      DM.at = now + 500;
      var w = null; try { w = g.P.W; } catch (e) { w = null; }
      if (!w || w.melee || w.c4 || w.grenade || w.dmg) return;
      if (!(w.damage > 0) || w.__pbD) return;
      try { w.damage = Math.round(w.damage * DM.mult); w.__pbD = 1; } catch (e) {}
    }

    var VIS_API = {
      on: function () { E.on = 1; return 'on'; },
      off: function () { E.on = 0; eClear(); return 'off'; },
      is: function () { return E.on; },
      dmg: function (m) { if (typeof m === 'number' && m >= 1 && m <= 3) DM.mult = m; return DM.mult; },
      bone: function (on, range) { BE.on = on ? 1 : 0; if (typeof range === 'number') BE.range = range; if (!on) beClear(); return { on: BE.on, range: BE.range }; },
      ammo: function () {
        var g = G || game(); if (!g || !g.P) return null;
        var p = g.P, w = null; try { w = p.W; } catch (e) {}
        return { a: p.ammo, r: p.reserve, rl: +(p.reloading || 0), mag: w && w.mag, slot: p.slot, w: w && w.name };
      }
    };
    window.__pbvis = VIS_API; HIDDEN.pbvis = VIS_API;

    /* WALLBANG */
    var WB = 200;
    function wbGun() {
      try { var g = G || game(); var w = g && g.P && g.P.W; return !!(w && !w.melee && !w.grenade && !w.c4); }
      catch (e) { return false; }
    }
    function wbPatch() {
      if (!FL.wallbang) return;
      var g = G || game(); var L = g && g.bots;
      if (!L || !L.length) return;
      for (var i = 0; i < L.length; i++) {
        var b = L[i];
        if (!b || b.__wb || typeof b.hitTest !== 'function') continue;
        b.__wb = 1;
        (function (b, f) {
          b.hitTest = function (o, d, m) {
            var r = (FL.wallbang && wbGun() && typeof m === 'number') ? WB : m;
            try { return f.call(this, o, d, r); } catch (e) { return null; }
          };
        })(b, b.hitTest);
      }
    }

    /* AMMO */
    var AM = { at: 0 };
    function ammoTick() {
      if (!FL.infAmmo) return;
      var g = G || game(); if (!g || !g.P) return;
      var now = performance.now();
      if (now < AM.at) return;
      AM.at = now + 200;
      var p = g.P, inv = null, w = null;
      try { inv = p.inv; } catch (e) {}
      if (inv) {
        for (var k in inv) {
          var s = inv[k];
          if (!s || typeof s !== 'object') continue;
          try { if (typeof s.reserve === 'number') s.reserve = 999; } catch (e) {}
        }
      }
      try { if (typeof p.extReserve === 'number') p.extReserve = 99; } catch (e) {}
      try { w = p.W; } catch (e) { w = null; }
      if (!w || w.melee || w.c4 || w.grenade) return;
      try { if (typeof p.ammo === 'number' && p.ammo !== 999) p.ammo = 999; } catch (e) {}
      try { if (typeof p.reserve === 'number' && p.reserve !== 999) p.reserve = 999; } catch (e) {}
    }

    /* NO RECOIL */
    function nrecTick() {
      requestAnimationFrame(nrecTick);
      if (!FL.noRecoil) return;
      try {
        var g = G || game(); if (!g || !g.P) return;
        var p = g.P, r = p.rec;
        if (r) { r.v = 0; r.A = 0; r.t = 0; r.T = 0; r.hPend = 0; r.hRate = 0; r.hState = 0; }
        if (p.kick) p.kick = 0;
      } catch (e) {}
    }
    try { requestAnimationFrame(nrecTick); } catch (e) {}

    /* GODMODE */
    var GB = { s: null, off: 0, was: 0, died: 0, orig: null, cap: null };
    function gbBind(s) {
      if (!s || GB.s === s) return;
      GB.s = s;
      var cap = function () { var m = s.maxHp; return (typeof m === 'number' && m > 1) ? m : 100; };
      GB.cap = cap;
      var val = cap();
      try {
        Object.defineProperty(s, 'hp', {
          configurable: true,
          get: function () { return val; },
          set: function (x) {
            if (typeof x !== 'number' || !isFinite(x)) return;
            val = GB.off ? x : ((x >= cap()) ? x : cap());
          }
        });
        s.hp = cap();
      } catch (e) {}
      try {
        GB.orig = s.die;
        s.die = function (k, kind) {
          if (!FL.godmode || GB.off || !k || k === this) { GB.died = 1; try { return GB.orig.call(this, k, kind); } catch (e) {} return; }
          try { this.dead = false; this.hp = cap(); } catch (e) {}
        };
      } catch (e) {}
      try { if (typeof s.hitTest === 'function') s.hitTest = function () { return null; }; } catch (e) {}
    }
    function gbTick() {
      requestAnimationFrame(gbTick);
      try {
        var g = G || game();
        if (!g || !g.P || !g.P.s) return;
        var s = g.P.s;
        if (s !== GB.s) gbBind(s);
        if (!FL.godmode) { GB.was = 0; return; }
        var y = (s.mover && s.mover.pos) ? s.mover.pos.y : 0;
        GB.off = (isFinite(y) && y < -8) ? 1 : 0;
        if (!s.dead) GB.died = 0;
        if (!GB.off) {
          if (GB.was && !s.dead && GB.cap) { try { s.hp = GB.cap(); } catch (e) {} }
          if (!GB.died && s.dead) s.dead = false;
        }
        GB.was = GB.off;
      } catch (e) {}
    }
    try { requestAnimationFrame(gbTick); } catch (e) {}

    /* NOCLIP */
    var NC = { s: null, m: null, has: 0, gx: 0, gy: 0, gz: 0, o: null, d: null, mv: null, patched: 0 };
    function ncBind() {
      if (!FL.noclip) return;
      var g = G || game();
      if (!g || !g.P || !g.P.s) return;
      var s = g.P.s, m = s.mover;
      if (!m) return;
      NC.s = s;
      if (NC.m === m && NC.patched) return;
      NC.m = m; NC.has = 0; NC.patched = 1;
      try { m.blocked = function () { return false; }; } catch (e) {}
      try { m.crosses = function () { return false; }; } catch (e) {}
      try { m.depenetrate = function () { return false; }; } catch (e) {}
      try {
        NC.mv = m.move;
        m.move = function () {
          var r = NC.mv.apply(this, arguments);
          try { ncGuard(this); } catch (err) {}
          return r;
        };
      } catch (e) {}
    }
    function ncProbe(g, x, y, z) {
      try {
        if (!g || typeof g.cast !== 'function') return true;
        if (!NC.o) { NC.o = g.camera.position.clone(); NC.d = g.camera.position.clone(); }
        NC.o.set(x, y, z); NC.d.set(0, -1, 0);
        return !!g.cast(NC.o, NC.d, 3.0);
      } catch (e) { return true; }
    }
    function ncGuard(m) {
      if (!FL.noclip) return;
      if (!m || !m.pos || !isFinite(m.pos.y)) return;
      if (m.jt >= 0 || m.noGrav || m.climb) return;
      var s = NC.s; if (s && s.dead) { NC.has = 0; return; }
      var p = m.pos;
      var floor = ncProbe(G || game(), p.x, p.y + 1.8, p.z);
      if (floor && m.onGround) { NC.gx = p.x; NC.gy = p.y; NC.gz = p.z; NC.has = 1; return; }
      if (!floor && NC.has && p.y <= NC.gy + 0.05) {
        p.x = NC.gx; p.y = NC.gy; p.z = NC.gz;
        m.vy = 0; m.ft = 0; m.airT = 0; m.jt = -1; m.landT = 1;
        m.fy0 = NC.gy; m.offY = NC.gy; m.onGround = true;
        try { m.vel.set(0, 0, 0); m.tA = 0; } catch (e) {}
        try { if (m._last) m._last.copy(p); } catch (e) {}
      }
    }
    function ncTick() { requestAnimationFrame(ncTick); try { ncBind(); } catch (e) {} }
    try { requestAnimationFrame(ncTick); } catch (e) {}

    /* DEVICE SPOOF */
    var PBD = (function () {
      var r = { dev: '', fp: '' };
      function rnd(n) { var s = ''; while (s.length < n) s += Math.random().toString(16).slice(2); return s.slice(0, n); }
      try {
        var d = localStorage.getItem('pb_kdev');
        var f = localStorage.getItem('pb_kfp');
        var rot = +(localStorage.getItem('pb_krot') || 0);
        if (Date.now() - rot > 7 * 24 * 3600 * 1000) { d = ''; f = ''; localStorage.setItem('pb_krot', String(Date.now())); }
        if (!d || d.length < 16) { d = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : rnd(32); localStorage.setItem('pb_kdev', d); }
        if (!f || f.indexOf('.') < 0) { f = rnd(8) + '.' + (70 + Math.floor(Math.random() * 50)); localStorage.setItem('pb_kfp', f); }
        r.dev = d; r.fp = f;
      } catch (e) { r.dev = rnd(32); r.fp = rnd(8) + '.90'; }
      return r;
    })();
    function pbOut(d) {
      // Preserve genuine client device credentials to guarantee arena server handshake
      return d;
    }

    /* ANTI-KICK */
    var KG = { on: 0, drop: 0 };
    function kgDrop(d) {
      if (!FL.antiKick) return false;
      if (typeof d !== 'string' || d.length < 8 || d.length > 900) return false;
      if (d.indexOf('"t"') < 0) return false;
      var low = d.toLowerCase();
      var m = low.match(/"t"\s*:\s*"([a-z_]+)"/);
      if (!m) return false;
      var t = m[1];
      if (t === 'kick' || t === 'kicked' || t === 'kickout' || t === 'ban' || t === 'banned' ||
          t === 'expel' || t === 'expulso' || t === 'removed' || t === 'removido') { KG.drop++; return true; }
      if ((t === 'error' || t === 'err') && /(kick|expuls|banid|banned|removid|removido)/.test(low)) { KG.drop++; return true; }
      return false;
    }
    (function kgInstall() {
      try {
        var OW = window.WebSocket;
        if (!OW || OW.__pbKG) return;
        var Pp = OW.prototype;
        var sendN = Pp.send, closeN = Pp.close;
        var rsGet = Object.getOwnPropertyDescriptor(Pp, 'readyState').get;
        var desc = {};
        ['onopen', 'onmessage', 'onerror', 'onclose'].forEach(function (k) { desc[k] = Object.getOwnPropertyDescriptor(Pp, k); });
        function revive(rec, wait) {
          if (!FL.antiKick) return;
          if (rec.dead) return;
          clearTimeout(rec.timer);
          rec.timer = setTimeout(function () {
            if (!FL.antiKick || rec.dead) return;
            try { if (rec.live && rsGet.call(rec.live) === 1) return; } catch (e) {}
            var ns;
            try { ns = new OW(rec.url); } catch (e) { revive(rec, 1500); return; }
            rec.live = ns;
            try { ns.binaryType = rec.sock.binaryType || 'arraybuffer'; } catch (e) {}
            ns.onopen = function (ev) { rec.tries = 0; try { if (rec.onopen) rec.onopen.call(rec.sock, ev); } catch (e) {} };
            ns.onmessage = function (ev) { try { if (rec.onmessage) rec.onmessage.call(rec.sock, ev); } catch (e) {} };
            ns.onerror = function (ev) { try { if (rec.onerror) rec.onerror.call(rec.sock, ev); } catch (e) {} };
            ns.onclose = function (ev) {
              var code = ev ? ev.code : 0;
              rec.tries++;
              if (rec.tries > 40 || code === 1008) { rec.dead = 1; return; }
              revive(rec, Math.min(8000, 200 * Math.pow(1.3, Math.min(rec.tries, 12))));
            };
          }, wait == null ? 200 : wait);
        }
        function wrap(sock) {
          if (!sock || sock.__pbKG) return sock;
          var rec = { sock: sock, url: sock.url, bin: 'arraybuffer', live: null, tries: 0, dead: 0, timer: 0, mute: 0, onopen: null, onmessage: null, onerror: null, onclose: null };
          sock.__pbKG = rec;
          var pre = {};
          ['onopen', 'onmessage', 'onerror', 'onclose'].forEach(function (p) { try { pre[p] = desc[p].get.call(sock); } catch (e) {} });
          ['onopen', 'onmessage', 'onerror', 'onclose'].forEach(function (p) {
            try {
              Object.defineProperty(sock, p, {
                configurable: true,
                get: function () { return rec[p]; },
                set: function (fn) {
                  if (p === 'onclose') {
                    rec.onclose = fn;
                  } else if (p === 'onmessage' && typeof fn === 'function') {
                    rec.onmessage = function (ev) { if (kgDrop(ev.data)) return; return fn.call(rec.sock, ev); };
                  } else {
                    rec[p] = fn;
                  }
                  try {
                    if (rec.live && rsGet.call(rec.live) === 1) desc[p].set.call(rec.live, rec[p]);
                    else desc[p].set.call(sock, rec[p]);
                  } catch (e) {}
                }
              });
            } catch (e) {}
          });
          ['onopen', 'onmessage', 'onerror', 'onclose'].forEach(function (p) { if (pre[p]) { try { sock[p] = pre[p]; } catch (e) {} } });
          try {
            sock.send = function (d) {
              d = pbOut(d);
              try { if (rec.live && rsGet.call(rec.live) === 1) return sendN.call(rec.live, d); } catch (e) {}
              return sendN.call(sock, d);
            };
          } catch (e) {}
          try {
            sock.close = function (c, r) {
              try { if (rec.live) closeN.call(rec.live, c, r); } catch (e) {}
              try { return closeN.call(sock, c, r); } catch (e) {}
            };
          } catch (e) {}
          try {
            Object.defineProperty(sock, 'readyState', {
              configurable: true,
              get: function () {
                try { if (rec.live) return rsGet.call(rec.live); } catch (e) {}
                try { return rsGet.call(sock); } catch (e) { return 3; }
              }
            });
          } catch (e) {}
          try {
            sock.addEventListener('close', function () {
              if (rec.dead) return;
              rec.mute = 1;
              try { if (rec.live && rsGet.call(rec.live) === 1) { rec.mute = 0; return; } } catch (e) {}
              revive(rec, 180);
            }, true);
          } catch (e) {}
          return sock;
        }
        function WSW(url, prot) {
          var s = arguments.length > 1 ? new OW(url, prot) : new OW(url);
          try { if (/[?&]k=|\/ws(\?|$)/.test(String(url))) return wrap(s); } catch (e) {}
          return s;
        }
        WSW.prototype = Pp;
        try { WSW.CONNECTING = 0; WSW.OPEN = 1; WSW.CLOSING = 2; WSW.CLOSED = 3; } catch (e) {}
        WSW.__pbKG = 1;
        window.WebSocket = WSW;
        KG.on = 1;
      } catch (e) {}
    })();

    function kgNetc() {
      try {
        if (!FL.antiKick) return false;
        if (typeof NETC === 'undefined' || !NETC) return false;
        if (NETC.__pbKG) { KG.on = 2; return true; }
        if (typeof NETC.connect !== 'function') return false;
        NETC.reconnect = function (nick, cb) {
          var n = 0;
          var step = function () {
            NETC.connect({ nick: nick, re: 1 }, 5000).then(function (w) { if (cb) cb(w || { sid: NETC.sid }, true, ''); },
              function (err) { if (++n > 5) { if (cb) cb(null, false, err && err.message); return; } setTimeout(step, 1500); });
          };
          step();
        };
        try { NETC.on('st', function () { KG.st = Date.now(); KG.n = (KG.n || 0) + 1; }); } catch (e) {}
        NETC.__pbKG = 1;
        KG.on = 2;
        return true;
      } catch (e) { return false; }
    }
    if (!kgNetc()) {
      var kgn = 0;
      var kgt = setInterval(function () { if (kgNetc() || ++kgn > 30) clearInterval(kgt); }, 500);
    }

    var KGW = { st: 0, n: 0, next: 0, rl: 0 };
    setInterval(function () {
      try {
        if (!FL.antiKick) return;
        if (!KGW.n) return;
        var b = null;
        try { b = JSON.parse(sessionStorage.getItem('pbweb_battle') || 'null'); } catch (e) {}
        if (!b) return;
        var now = Date.now();
        if (now - KGW.st < 10000) return;
        if (now < KGW.next) return;
        if (document.visibilityState === 'hidden') return;
        KGW.next = now + 120000;
        KGW.rl++;
        if (KGW.rl <= 2) location.reload();
      } catch (e) {}
    }, 2000);

    /* NADE AUTO-AIM */
    var NA = { arr: null, at: 0, rf: 0, aim: 1, n: 0, tgt: null };
    function naSolve(from, to, v, g0, hi) {
      var dx = to.x - from.x, dz = to.z - from.z;
      var x = Math.sqrt(dx * dx + dz * dz);
      if (!(x > 0.08)) return null;
      var y = to.y - from.y, v2 = v * v;
      var disc = v2 * v2 - g0 * (g0 * x * x + 2 * y * v2);
      if (disc < 0) return null;
      var sq = Math.sqrt(disc);
      var tan = (v2 + (hi ? sq : -sq)) / (g0 * x);
      if (!isFinite(tan)) return null;
      var th = Math.atan(tan);
      var hx = dx / x, hz = dz / x;
      var vh = v * Math.cos(th);
      return { vx: hx * vh, vy: v * Math.sin(th), vz: hz * vh, t: x / (vh || 0.001) };
    }
    function naTarget(g, off) {
      var s = g.P.s, list = g.bots || [], my = s.team;
      if (!s.mover || !s.mover.pos) return null;
      var yaw = +s.yaw || 0, cp = Math.cos(+s.pitch || 0);
      var fx = -Math.sin(yaw) * cp, fz = -Math.cos(yaw) * cp;
      var best = null, bs = 1e9;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || p === s || !p.obj) continue;
        if (p.net === null) continue;
        if (p.team === my || p.dead || !(p.hp > 0)) continue;
        var e = p.obj.matrixWorld && p.obj.matrixWorld.elements;
        if (!e) continue;
        var dx = e[12] - s.mover.pos.x, dz = e[14] - s.mover.pos.z;
        var d = Math.sqrt(dx * dx + dz * dz);
        if (!(d > 1.2) || d > 220) continue;
        var ang = Math.acos(clamp((dx * fx + dz * fz) / (d || 1), -1, 1));
        var sc = d + ang * 16 - (ang < 0.55 ? 7 : 0);
        if (sc < bs) { bs = sc; best = { x: e[12], y: e[13] + (off || 1.1), z: e[14], bot: p }; }
      }
      return best;
    }
    function naAim(g, n) {
      if (!FL.nadeAim) return;
      if (!n || !n.owner || n.owner !== g.P.s) return;
      NA.rf = performance.now() + 1000;
      if (!NA.aim) return;
      if (!n.vel || typeof n.vel.length !== 'function' || !n.pos) return;
      if (n.w && n.w.kind === 'medkit') return;
      var v = n.vel.length();
      if (!(v > 1)) return;
      var kd = n.w && n.w.kind;
      var off = kd === 'frag' ? 0.3 : kd === 'flash' ? 1.5 : 1.05;
      var to = naTarget(g, off);
      if (!to) return;
      var lx = to.x - n.pos.x, ly = to.y - n.pos.y, lz = to.z - n.pos.z;
      var ld = Math.sqrt(lx * lx + ly * ly + lz * lz);
      if (!(ld > 1.5)) return;
      try {
        if (typeof g.cast !== 'function') return;
        var eye = (g.camera && g.camera.position) || n.pos;
        var ex = to.x - eye.x, ey = to.y - eye.y, ez = to.z - eye.z;
        var ed = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (!(ed > 1.5)) return;
        if (g.cast(eye, n.pos.clone().set(ex / ed, ey / ed, ez / ed), ed - 1.2)) return;
      } catch (e) { return; }
      var lo = naSolve(n.pos, to, v, 10, 0);
      if (!lo) return;
      try {
        n.vel.set(lo.vx, lo.vy, lo.vz);
        if (!n.dir || typeof n.dir.set !== 'function') n.dir = n.vel.clone().normalize();
        else n.dir.copy(n.vel).normalize();
        NA.n++; NA.tgt = { x: to.x, y: to.y, z: to.z };
      } catch (e) {}
    }
    function naBind() {
      if (!FL.nadeAim) return null;
      var g = G || game();
      if (!g || !g.P || !g.P.s || !g.nades) return null;
      if (NA.arr !== g.nades) {
        NA.arr = g.nades;
        var op = Array.prototype.push;
        try {
          g.nades.push = function () {
            var r = op.apply(this, arguments);
            for (var i = 0; i < arguments.length; i++) { try { naAim(g, arguments[i]); } catch (e) {} }
            return r;
          };
        } catch (e) {}
      }
      return g;
    }
    function naAmmo(g) {
      if (!FL.nadeAim) return;
      var now = performance.now();
      if (now < NA.at) return;
      NA.at = now + 150;
      if (NA.rf && now < NA.rf) return;
      NA.rf = 0;
      var p = g.P, inv = null;
      try { inv = p.inv; } catch (e) {}
      if (!inv) return;
      for (var k in inv) {
        var s = inv[k];
        if (!s || !s.w || !s.w.grenade) continue;
        var m = s.w.mag || 1;
        try { if (s.ammo !== m) s.ammo = m; } catch (e) {}
      }
    }
    function naTick() {
      requestAnimationFrame(naTick);
      try { var g = naBind(); if (!g) return; naAmmo(g); } catch (e) {}
    }
    try { requestAnimationFrame(naTick); } catch (e) {}

    var NADE_API = {
      on: function () { FL.nadeAim = 1; NA.aim = 1; return 'on'; },
      off: function () { FL.nadeAim = 0; NA.aim = 0; return 'off'; },
      is: function () { return FL.nadeAim && NA.aim ? 1 : 0; },
      st: function () { return { aim: NA.aim, on: FL.nadeAim, thrown: NA.n, tgt: NA.tgt }; }
    };
    window.__pbnade = NADE_API; HIDDEN.pbnade = NADE_API;

    /* QUICK CHANGE */
    var QC = { on: 1, fast: 0, slot: 0, ammo: -1, gate: {}, invRef: null, n: 0, sw: 0, dead: 0 };
    function qcW(p, slot) { try { var s = p.inv[slot]; return s && s.w ? s.w : null; } catch (e) { return null; } }
    function qcTap(code) {
      try {
        var o = { code: code, key: code, bubbles: true, cancelable: true };
        window.dispatchEvent(new KeyboardEvent('keydown', o));
        window.dispatchEvent(new KeyboardEvent('keyup', o));
      } catch (e) {}
    }
    function qcTick() {
      requestAnimationFrame(qcTick);
      try {
        var g = G || game();
        if (!g || !g.P || !g.P.s) return;
        var p = g.P, s = p.s;
        if (!p.inv) return;
        if (QC.invRef !== p.inv) { QC.invRef = p.inv; QC.gate = {}; QC.slot = p.slot; QC.ammo = p.ammo; }
        if (s.dead) { if (!QC.dead) { QC.dead = 1; QC.gate = {}; } QC.slot = p.slot; QC.ammo = p.ammo; return; }
        if (QC.dead) { QC.dead = 0; QC.gate = {}; QC.slot = p.slot; QC.ammo = p.ammo; }
        if (p.slot === QC.slot && typeof p.ammo === 'number' && QC.ammo >= 0 && p.ammo < QC.ammo) { QC.gate[p.slot] = +p.nextShot || 0; QC.n++; }
        if (p.slot !== QC.slot) {
          if (QC.on) {
            p.swapEnd = 0;
            p.nextShot = QC.fast ? 0 : (QC.gate[p.slot] || 0);
            try { if (p.fpActs && p.fpActs.change) p.fpActs.change.timeScale = 8; } catch (e) {}
            QC.sw++;
          }
          QC.slot = p.slot;
        }
        QC.ammo = p.ammo;
      } catch (e) {}
    }
    try { requestAnimationFrame(qcTick); } catch (e) {}

    var QC_API = {
      cfg: function (o) { if (o) for (var k in o) if (k === 'on' || k === 'fast') QC[k] = o[k]; return { on: QC.on, fast: QC.fast }; },
      on: function () { QC.on = 1; return 'on'; },
      off: function () { QC.on = 0; return 'off'; },
      swap: function () { qcTap('KeyQ'); return 'swap'; },
      st: function () {
        var g = G || game(), p = g && g.P, w = p && qcW(p, p.slot);
        return { v: V, on: QC.on, slot: p && p.slot, w: w && w.name, shots: QC.n, swaps: QC.sw, fast: QC.fast };
      }
    };
    window.__pbqc = QC_API; HIDDEN.pbqc = QC_API;
        /* GACOR FEATURES */
    var PR = { on: 0, ms: 120 };
    function predictPos(bot, ms) {
      try {
        var mv = bot && bot.mover;
        if (!mv || !mv.vel) return null;
        var e = bot.obj && bot.obj.matrixWorld && bot.obj.matrixWorld.elements;
        if (!e) return null;
        var t = (ms || 120) / 1000;
        return { x: e[12] + mv.vel.x * t, y: e[13] + mv.vel.y * t * 0.35, z: e[14] + mv.vel.z * t };
      } catch (err) { return null; }
    }
    var RF = { on: 0 };
    function rfTick() {
      requestAnimationFrame(rfTick);
      if (!RF.on) return;
      try {
        var g = G || game(); if (!g || !g.P) return;
        var p = g.P, w = null; try { w = p.W; } catch (e) {}
        if (!w || w.melee || w.c4 || w.grenade) return;
        if (typeof p.nextShot === 'number' && p.nextShot > 0) p.nextShot = 0;
        if (typeof p.swapEnd === 'number' && p.swapEnd > 0) p.swapEnd = 0;
      } catch (e) {}
    }
    try { requestAnimationFrame(rfTick); } catch (e) {}

    var FR = { on: 0, at: 0 };
    function frTick() {
      requestAnimationFrame(frTick);
      if (!FR.on) return;
      var now = performance.now();
      if (now < FR.at) return;
      FR.at = now + 80;
      try {
        var g = G || game(); if (!g || !g.P) return;
        var p = g.P, w = null; try { w = p.W; } catch (e) {}
        if (!w || w.melee || w.grenade || w.c4) return;
        if (typeof p.reloading === 'number' && p.reloading > 0) {
          try { if (typeof p.ammo === 'number' && typeof w.mag === 'number') p.ammo = w.mag; } catch (e) {}
          p.reloading = 0;
          if (typeof p.reloadT === 'number') p.reloadT = 0;
        }
      } catch (e) {}
    }
    try { requestAnimationFrame(frTick); } catch (e) {}

    var IS = { on: 0 };
    function isTick() {
      requestAnimationFrame(isTick);
      if (!IS.on) return;
      try {
        var g = G || game(); if (!g || !g.P) return;
        var p = g.P;
        if (p.fpActs && p.fpActs.scope) p.fpActs.scope.timeScale = 20;
        if (typeof p.scopeT === 'number' && p.scopeT > 0 && p.scopeT < 0.2) p.scopeT = 0.05;
      } catch (e) {}
    }
    try { requestAnimationFrame(isTick); } catch (e) {}

    var TB = { on: 0, at: 0 };
    function tbTick() {
      requestAnimationFrame(tbTick);
      if (!TB.on) return;
      var now = performance.now();
      if (now < TB.at) return;
      TB.at = now + 40;
      try {
        var g = G || game(); if (!g || !g.P || !g.P.s) return;
        var p = g.P, s = p.s, w = null;
        try { w = p.W; } catch (e) {}
        if (!w || w.melee || w.grenade || w.c4) return;
        if (s.dead) return;
        var cam = g.camera, m = cam.matrixWorld.elements;
        var Cx = m[12], Cy = m[13], Cz = m[14];
        var yaw = +s.yaw || 0, pitch = +s.pitch || 0;
        var cp = Math.cos(pitch);
        var Fx = -Math.sin(yaw) * cp, Fy = Math.sin(pitch), Fz = -Math.cos(yaw) * cp;
        var orig = { x: Cx, y: Cy, z: Cz }, dir = { x: Fx, y: Fy, z: Fz };
        var list = g.bots || [];
        for (var i = 0; i < list.length; i++) {
          var b = list[i];
          if (!b || b === s || b.dead || !(b.hp > 0)) continue;
          if (b.team === s.team) continue;
          if (typeof b.hitTest !== 'function') continue;
          var h = null;
          try { h = b.hitTest(orig, dir, 200); } catch (e) { h = null; }
          if (!h || !h.head) continue;
          if (now < nextTap || holding) return;
          down(); holding = true;
          var holdMs = 40 + Math.random() * 25;
          setTimeout(function () { if (holding) up(); }, holdMs);
          nextTap = now + holdMs + 80 + Math.random() * 60;
          return;
        }
      } catch (e) {}
    }
    try { requestAnimationFrame(tbTick); } catch (e) {}

    var SA = { on: 0 };
    function saPatch() {
      var g = G || game(); var L = g && g.bots;
      if (!L || !L.length) return;
      for (var i = 0; i < L.length; i++) {
        var b = L[i];
        if (!b || b.__sa || typeof b.hitTest !== 'function') continue;
        b.__sa = 1;
        (function (b, f) {
          b.hitTest = function (o, d, m) {
            if (!SA.on) return f.call(this, o, d, m);
            try {
              var g2 = G || game(); if (!g2 || !g2.P || !g2.P.s) return f.call(this, o, d, m);
              if (!wbGun()) return f.call(this, o, d, m);
              var hp = headPoint(this);
              if (!hp) return f.call(this, o, d, m);
              var cam = g2.camera, me = cam.matrixWorld.elements;
              var ox = me[12], oy = me[13], oz = me[14];
              var dx = hp.x - ox, dy = hp.y - oy, dz = hp.z - oz;
              var len = Math.sqrt(dx * dx + dy * dy + dz * dz);
              if (len < 1) return f.call(this, o, d, m);
              var nd = { x: dx / len, y: dy / len, z: dz / len };
              var no = { x: ox, y: oy, z: oz };
              return f.call(this, no, nd, len + 1);
            } catch (e) { return f.call(this, o, d, m); }
          };
        })(b, b.hitTest);
      }
    }

    var IR = { on: 0, at: 0 };
    function irTick() {
      requestAnimationFrame(irTick);
      if (!IR.on) return;
      var now = performance.now();
      if (now < IR.at) return;
      IR.at = now + 200;
      try {
        var g = G || game(); if (!g || !g.P || !g.P.s) return;
        var s = g.P.s;
        if (s.dead && !GB.off) { s.dead = false; GB.died = 0; if (GB.cap) { try { s.hp = GB.cap(); } catch (e) {} } }
      } catch (e) {}
    }
    try { requestAnimationFrame(irTick); } catch (e) {}

    var RD = { on: 0, el: null, dots: [], last: 0 };
    function rdInit() {
      if (RD.el && RD.el.parentNode) return true;
      var host = document.body || document.documentElement;
      if (!host) return false;
      var w = document.createElement('div');
      w.setAttribute('data-pb', '1');
      w.style.cssText = 'position:fixed;right:8px;bottom:8px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.7);border:1px solid rgba(0,180,80,.6);z-index:2147483000;pointer-events:none;display:none';
      host.appendChild(w);
      RD.el = w; RD.dots = [];
      return true;
    }
    function rdDraw(g) {
      if (!RD.on) { if (RD.el) RD.el.style.display = 'none'; return; }
      if (!rdInit()) return;
      RD.el.style.display = 'block';
      var now = performance.now();
      if (now - RD.last < 50) return;
      RD.last = now;
      var s = g.P && g.P.s; if (!s || !s.mover || !s.mover.pos) return;
      var sx = s.mover.pos.x, sz = s.mover.pos.z;
      var yaw = +s.yaw || 0, range = 60;
      var list = g.bots || [], idx = 0;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || p === s || p.dead || !(p.hp > 0)) continue;
        if (p.team === s.team) continue;
        var e = p.obj && p.obj.matrixWorld && p.obj.matrixWorld.elements;
        var px = e ? e[12] : (p.mover && p.mover.pos ? p.mover.pos.x : null);
        var pz = e ? e[14] : (p.mover && p.mover.pos ? p.mover.pos.z : null);
        if (px === null || pz === null) continue;
        var dx = px - sx, dz = pz - sz;
        var d = Math.sqrt(dx * dx + dz * dz);
        if (d > range) continue;
        var ca = Math.cos(-yaw), sa = Math.sin(-yaw);
        var rx = dx * ca - dz * sa, rz = dx * sa + dz * ca;
        var cx = 60 + (rx / range) * 55, cz = 60 + (rz / range) * 55;
        var dot = RD.dots[idx];
        if (!dot) {
          dot = document.createElement('div');
          dot.style.cssText = 'position:absolute;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#ef4444';
          RD.el.appendChild(dot);
          RD.dots[idx] = dot;
        }
        dot.style.display = 'block';
        dot.style.left = cx.toFixed(1) + 'px';
        dot.style.top = cz.toFixed(1) + 'px';
        idx++;
      }
      for (; idx < RD.dots.length; idx++) RD.dots[idx].style.display = 'none';
    }

    var HPO = { on: 0 };
    (function hpoHook() {
      var _eSlot = eSlot;
      eSlot = function (i) {
        var s = _eSlot(i);
        if (!s.tx2) {
          s.tx2 = document.createElement('div');
          s.tx2.style.cssText = 'position:absolute;left:0;top:-15px;font:10px/12px Tahoma,sans-serif;color:#c0392b;text-shadow:0 1px 2px #fff;white-space:nowrap;font-weight:700';
          s.box.appendChild(s.tx2);
        }
        return s;
      };
      var _eDraw = eDraw;
      eDraw = function (g) {
        _eDraw(g);
        if (!HPO.on) return;
        try {
          var list = g.bots || [], self = g.P && g.P.s, idx = 0;
          for (var i = 0; i < list.length; i++) {
            var p = list[i];
            if (!p || p === self || p.dead || !(p.hp > 0)) continue;
            if (p.team === self.team) continue;
            var s = E.slots[idx++];
            if (!s || !s.tx2) continue;
            s.tx2.textContent = Math.round(p.hp) + ' HP';
            s.tx2.style.display = 'block';
          }
          for (; idx < E.slots.length; idx++) {
            var s2 = E.slots[idx];
            if (s2 && s2.tx2) s2.tx2.style.display = 'none';
          }
        } catch (e) {}
      };
    })();

    /* POV CIRCLE — visual + sumber radius aimbot */
    var FC = { on: 1, el: null, last: 0 };
    function fcInit() {
      if (FC.el && FC.el.parentNode) return true;
      var host = document.body || document.documentElement;
      if (!host) return false;
      var w = document.createElement('div');
      w.setAttribute('data-pb', '1');
      w.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);border:1.5px dashed rgba(0,180,80,.85);border-radius:50%;z-index:2147482999;pointer-events:none;display:none';
      host.appendChild(w);
      FC.el = w;
      return true;
    }
    function fcTick() {
      requestAnimationFrame(fcTick);
      if (!FC.on) { if (FC.el) FC.el.style.display = 'none'; return; }
      if (!fcInit()) return;
      FC.el.style.display = 'block';
      var r = P.povCircleR;
      FC.el.style.width = (r * 2).toFixed(0) + 'px';
      FC.el.style.height = (r * 2).toFixed(0) + 'px';
    }
    try { requestAnimationFrame(fcTick); } catch (e) {}

    var SL = { on: 0 };
    var _naTarget = naTarget;
    naTarget = function (g, off) {
      var t = _naTarget(g, off);
      if (!t || !SL.on || !t.bot) return t;
      var pp = predictPos(t.bot, 300);
      if (pp) { t.x = pp.x; t.z = pp.z; }
      return t;
    };

    /* ESP TRACER */
    var TR = { on: 0, wrap: null, host: null, hostAt: 0, slots: [], last: 0 };
    function trInit() {
      if (TR.wrap && TR.wrap.parentNode) return true;
      var host = document.body || document.documentElement;
      if (!host) return false;
      var w = document.createElement('div');
      w.setAttribute('data-pb', '1');
      w.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2147482999';
      host.appendChild(w);
      TR.wrap = w; TR.slots = [];
      return true;
    }
    function trSlot(i) {
      var s = TR.slots[i];
      if (s) return s;
      var line = document.createElement('div');
      line.style.cssText = 'position:absolute;left:0;top:0;height:1.5px;background:linear-gradient(90deg,rgba(16,185,129,.95),rgba(16,185,129,.35));transform-origin:0 50%;display:none;box-shadow:0 0 4px rgba(16,185,129,.6);border-radius:1px';
      TR.wrap.appendChild(line);
      s = { line: line };
      TR.slots[i] = s;
      return s;
    }
    function trClear() { for (var i = 0; i < TR.slots.length; i++) TR.slots[i].line.style.display = 'none'; }
    function trHost() {
      var now = performance.now();
      if (TR.host && TR.host.parentNode && now - TR.hostAt < 400) return TR.host;
      TR.hostAt = now;
      var best = null, ba = 0, cs = document.getElementsByTagName('canvas');
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (c.getAttribute('data-pb')) continue;
        var r = c.getBoundingClientRect(), a = r.width * r.height;
        if (a > ba) { ba = a; best = c; }
      }
      TR.host = best || null;
      return TR.host;
    }
    var _trV = null;
    function trProj(cam, r, x, y, z) {
      if (!_trV) { try { _trV = cam.position.clone(); } catch (e) { return null; } }
      var d = _trV.set(x, y, z).project(cam);
      if (!(d.z > -1 && d.z < 1)) return null;
      return { x: r.left + (d.x * 0.5 + 0.5) * r.width, y: r.top + (-d.y * 0.5 + 0.5) * r.height };
    }
    function trDraw(g) {
      if (!TR.on) { if (TR.wrap) trClear(); return; }
      var cam = g.camera, list = g.bots, self = g.P && g.P.s;
      if (!list || !cam || !self || self.dead) { trClear(); return; }
      if (!trInit()) return;
      var host = trHost();
      if (!host) { trClear(); return; }
      var r = host.getBoundingClientRect();
      if (!(r.width > 0)) { trClear(); return; }
      var ox = r.left + r.width / 2;
      var oy = r.top;
      var my = self.team, idx = 0;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || p === self) continue;
        if (p.team === my) continue;
        if (p.dead || !(p.hp > 0)) continue;
        var hp = headPoint(p); if (!hp) continue;
        var t = trProj(cam, r, hp.x, hp.y, hp.z);
        if (!t) continue;
        if (t.x < r.left - 40 || t.x > r.left + r.width + 40) continue;
        if (t.y < r.top - 40 || t.y > r.top + r.height + 40) continue;
        var dx = t.x - ox, dy = t.y - oy;
        var len = Math.sqrt(dx * dx + dy * dy);
        if (len < 20) continue;
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var s = trSlot(idx++);
        s.line.style.display = 'block';
        s.line.style.left = ox.toFixed(1) + 'px';
        s.line.style.top = oy.toFixed(1) + 'px';
        s.line.style.width = len.toFixed(1) + 'px';
        s.line.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      }
      for (; idx < TR.slots.length; idx++) TR.slots[idx].line.style.display = 'none';
    }

    var PBX_API = {
      pred: function (on, ms) { PR.on = on ? 1 : 0; if (typeof ms === 'number') PR.ms = ms; return { on: PR.on, ms: PR.ms }; },
      rapid: function (on) { RF.on = on ? 1 : 0; return RF.on; },
      fastReload: function (on) { FR.on = on ? 1 : 0; return FR.on; },
      instScope: function (on) { IS.on = on ? 1 : 0; return IS.on; },
      trig: function (on) { TB.on = on ? 1 : 0; return TB.on; },
      silent: function (on) { SA.on = on ? 1 : 0; saPatch(); return SA.on; },
      lob: function (on) { SL.on = on ? 1 : 0; return SL.on; },
      respawn: function (on) { IR.on = on ? 1 : 0; return IR.on; },
      radar: function (on) { RD.on = on ? 1 : 0; if (!on && RD.el) RD.el.style.display = 'none'; return RD.on; },
      hpo: function (on) { HPO.on = on ? 1 : 0; return HPO.on; },
      fovc: function (on) { FC.on = on ? 1 : 0; return FC.on; },
      tracer: function (on) { TR.on = on ? 1 : 0; if (!on) trClear(); return TR.on; },
      wallbang: function (on) { FL.wallbang = on ? 1 : 0; return FL.wallbang; },
      infAmmo: function (on) { FL.infAmmo = on ? 1 : 0; return FL.infAmmo; },
      noRecoil: function (on) { FL.noRecoil = on ? 1 : 0; return FL.noRecoil; },
      godmode: function (on) { FL.godmode = on ? 1 : 0; return FL.godmode; },
      noclip: function (on) { FL.noclip = on ? 1 : 0; if (!FL.noclip) NC.patched = 0; return FL.noclip; },
      nadeAim: function (on) { FL.nadeAim = on ? 1 : 0; NA.aim = FL.nadeAim ? 1 : 0; return FL.nadeAim; },
      antiKick: function (on) { FL.antiKick = on ? 1 : 0; return FL.antiKick; },
      st: function () {
        return {
          pred: PR.on, rapid: RF.on, fastReload: FR.on, instScope: IS.on,
          trig: TB.on, silent: SA.on, lob: SL.on, respawn: IR.on,
          radar: RD.on, hpo: HPO.on, fovc: FC.on, tracer: TR.on,
          wallbang: FL.wallbang, infAmmo: FL.infAmmo, noRecoil: FL.noRecoil,
          godmode: FL.godmode, noclip: FL.noclip, nadeAim: FL.nadeAim, antiKick: FL.antiKick
        };
      }
    };
    window.__pbx = PBX_API; HIDDEN.pbx = PBX_API;

    (function pbxFrame() {
      requestAnimationFrame(pbxFrame);
      try {
        var g = G || game();
        if (!g) return;
        if (SA.on) saPatch();
        if (RD.on) rdDraw(g);
        if (TR.on) trDraw(g);
      } catch (e) {}
    })();

    (function hideAPIs() {
      try {
        ['__pb', '__pbvis', '__pbnade', '__pbqc', '__pbx'].forEach(function (k) {
          try {
            var v = window[k];
            if (!v) return;
            Object.defineProperty(window, k, { configurable: false, enumerable: false, get: function () { return v; } });
          } catch (e) {}
        });
      } catch (e) {}
    })();

    log(BRAND, V, 'up');
    requestAnimationFrame(tick);

    /* ============================================================
       UI PANEL
       ============================================================ */
    (function pbUI() {
      if (window.__pbUI) return;
      window.__pbUI = 1;

      var css = [
        '.fk{position:fixed;top:8px;right:8px;z-index:2147483600;font:12px/1.35 system-ui,Tahoma,sans-serif;color:#e2e8f0;',
        '  background:rgba(12,16,24,0.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);',
        '  border:1.5px solid rgba(212,175,55,0.35);border-radius:14px;',
        '  box-shadow:0 16px 40px rgba(0,0,0,0.8),0 0 20px rgba(212,175,55,0.12);width:305px;',
        '  pointer-events:auto;user-select:none;transform:translateZ(0);overflow:hidden;transition:width .15s}',
        '.fk.hide{display:none}',
        '.fk.collapsed{width:auto;max-width:360px}',
        '.fk.collapsed .fk-body{display:none}',
        '.fk.collapsed .fk-tab{display:none}',
        '.fk-h{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid rgba(212,175,55,0.22);',
        '  background:linear-gradient(90deg,rgba(30,27,75,0.7) 0%,rgba(15,20,30,0.85) 50%,rgba(30,27,75,0.7) 100%);font-weight:900;letter-spacing:.6px;cursor:move}',
        '.fk-h .dot{width:9px;height:9px;border-radius:50%;background:#ffd27a;box-shadow:0 0 10px #ffd27a;flex:0 0 9px}',
        '.fk-h .title{font-size:13px;font-weight:900;color:#ffd27a;text-shadow:0 0 10px rgba(255,210,122,0.5);letter-spacing:1px}',
        '.fk-h .v{opacity:.85;font-weight:700;font-size:10px;margin-left:auto;color:#a78bfa;font-family:monospace}',
        '.fk-toggle{cursor:pointer;font-size:14px;padding:1px 8px;margin-left:5px;color:#ffd27a;',
        '  border-radius:6px;line-height:1;font-weight:900;background:rgba(255,255,255,0.08);border:1px solid rgba(212,175,55,0.3);text-align:center;min-width:22px;transition:all .15s}',
        '.fk-toggle:hover{background:rgba(212,175,55,0.2);border-color:#ffd27a;color:#fff}',
        '.fk-tabs{display:flex;align-items:center;background:rgba(8,11,16,0.85);border-bottom:1px solid rgba(255,255,255,0.08);padding-right:4px}',
        '.fk.collapsed .fk-tabs{border-bottom:none;border-radius:0 0 14px 14px}',
        '.fk-tab{flex:1;text-align:center;padding:8px 4px;font-size:10.5px;letter-spacing:.5px;color:#94a3b8;cursor:pointer;',
        '  border-bottom:2px solid transparent;transition:color .15s,border-color .15s,background .15s;font-weight:800;position:relative}',
        '.fk-tab:hover{color:#f1f5f9;background:rgba(255,255,255,0.05)}',
        '.fk-tab.on{color:#ffd27a;border-bottom-color:#ffd27a;background:rgba(212,175,55,0.1);text-shadow:0 0 8px rgba(255,210,122,0.4)}',
        '.fk-body{padding:9px 12px 12px;max-height:64vh;overflow:auto;background:transparent}',
        '.fk-body::-webkit-scrollbar{width:4px}',
        '.fk-body::-webkit-scrollbar-thumb{background:rgba(212,175,55,0.35);border-radius:2px}',
        '.fk-page{display:none}',
        '.fk-page.on{display:block}',
        '.fk-sec{margin:9px 0 4px;font-size:10px;letter-spacing:1.2px;color:#ffd27a;text-transform:uppercase;font-weight:900;text-shadow:0 0 8px rgba(255,210,122,0.3)}',
        '.fk-sec:first-child{margin-top:0}',
        '.fk-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3.5px 0}',
        '.fk-row label{flex:1;color:#e2e8f0;font-size:12px;font-weight:600}',
        '.fk-row small{color:#94a3b8;font-size:10px;font-weight:400}',
        '.fk-row .risk-badge{display:inline-block;padding:0 4px;margin-left:4px;border-radius:3px;font-size:8px;',
        '  background:#ef4444;color:#fff;font-weight:900;vertical-align:middle;letter-spacing:.3px;line-height:10px;box-shadow:0 0 6px rgba(239,68,68,0.5)}',
        '.fk-sw{position:relative;width:38px;height:20px;flex:0 0 38px;border-radius:10px;background:#334155;border:1px solid rgba(255,255,255,0.12);transition:background .15s,border-color .15s;cursor:pointer}',
        '.fk-sw::after{content:"";position:absolute;top:1px;left:1px;width:16px;height:16px;border-radius:50%;background:#94a3b8;box-shadow:0 1px 3px rgba(0,0,0,.5);transition:transform .15s,background .15s}',
        '.fk-sw.on{background:linear-gradient(135deg,#7c3aed 0%,#a855f7 100%);border-color:#c084fc;box-shadow:0 0 10px rgba(168,85,247,0.4)}',
        '.fk-sw.on::after{transform:translateX(18px);background:#ffffff;box-shadow:0 0 6px #fff}',
        '.fk-slider{display:flex;align-items:center;gap:8px;padding:3.5px 0}',
        '.fk-slider label{flex:0 0 92px;font-size:11px;color:#cbd5e1;font-weight:600}',
        '.fk-slider input[type=range]{flex:1;height:4px;-webkit-appearance:none;background:#334155;border-radius:2px;outline:none}',
        '.fk-slider input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:#ffd27a;cursor:pointer;box-shadow:0 0 8px rgba(255,210,122,0.7);transition:transform .1s}',
        '.fk-slider input[type=range]::-webkit-slider-thumb:hover{transform:scale(1.15)}',
        '.fk-slider .n{flex:0 0 46px;text-align:right;font-size:10px;color:#ffd27a;font-variant-numeric:tabular-nums;font-weight:800;font-family:monospace}',
        '.fk-btns{display:flex;gap:6px;margin-top:6px}',
        '.fk-btn{flex:1;padding:7px 0;text-align:center;border-radius:7px;background:rgba(255,255,255,0.06);border:1px solid rgba(212,175,55,0.3);',
        '  color:#ffd27a;cursor:pointer;font-size:11px;font-weight:700;transition:all .15s}',
        '.fk-btn:hover{background:rgba(212,175,55,0.18);border-color:#ffd27a;color:#ffffff;transform:translateY(-1px)}',
        '.fk-btn:active{background:#ffd27a;color:#000}',
        '.fk-btn.on{background:linear-gradient(135deg,#7c3aed,#9333ea);border-color:#c084fc;color:#fff;box-shadow:0 0 8px rgba(124,58,237,0.4)}',
        '.fk-btn.danger{border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.12);color:#fca5a5}',
        '.fk-btn.danger:hover{background:rgba(239,68,68,0.25);border-color:#ef4444;color:#ffffff}',
        '.fk-foot{margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);font-size:10px;color:#94a3b8;font-variant-numeric:tabular-nums}',
        '.fk-warn{margin-top:6px;padding:6px 8px;border-radius:7px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);',
        '  color:#fcd34d;font-size:10px;line-height:1.35}',
        '.fk-hint{font-size:10px;color:#94a3b8;line-height:1.35;padding:2px 0 4px}',
        '.fk-badge{display:inline-block;padding:1px 6px;border-radius:4px;font-size:9px;font-weight:900;letter-spacing:.3px}',
        '.fk-badge.pov{background:rgba(59,130,246,0.2);color:#93c5fd;border:1px solid rgba(59,130,246,0.4)}',
        '.fk-badge.legacy{background:rgba(239,68,68,0.2);color:#fca5a5;border:1px solid rgba(239,68,68,0.4)}'
      ].join('');

      var style = document.createElement('style');
      style.setAttribute('data-pb', '1');
      style.textContent = css;
      (document.head || document.documentElement).appendChild(style);

      function el(tag, cls, txt) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (txt != null) e.textContent = txt;
        return e;
      }
      function toggle(initial, onChange) {
        var sw = el('div', 'fk-sw' + (initial ? ' on' : ''));
        var state = !!initial;
        sw.addEventListener('click', function () {
          state = !state; sw.classList.toggle('on', state);
          try { onChange(state); } catch (e) {}
          refreshFoot();
        });
        return { node: sw, get: function () { return state; }, set: function (v) { state = !!v; sw.classList.toggle('on', state); } };
      }
      function slider(min, max, step, val, fmt, onChange) {
        var wrap = el('div', 'fk-slider');
        var lb = el('label', null, '');
        var inp = document.createElement('input');
        inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
        var num = el('div', 'n', fmt(val));
        wrap.appendChild(lb); wrap.appendChild(inp); wrap.appendChild(num);
        inp.addEventListener('input', function () {
          var v = parseFloat(inp.value);
          num.textContent = fmt(v);
          try { onChange(v); } catch (e) {}
        });
        return { node: wrap, label: lb, input: inp, set: function (v) { inp.value = v; num.textContent = fmt(v); } };
      }
      function row(label, node, smallTxt) {
        var r = el('div', 'fk-row');
        var lb = el('label', null, label);
        if (smallTxt) lb.appendChild(el('small', null, ' ' + smallTxt));
        r.appendChild(lb); r.appendChild(node);
        return r;
      }
      function rowRisk(label, node, smallTxt) {
        var r = el('div', 'fk-row');
        var lb = el('label', null, label);
        lb.appendChild(el('span', 'risk-badge', 'RISK'));
        if (smallTxt) lb.appendChild(el('small', null, ' ' + smallTxt));
        r.appendChild(lb); r.appendChild(node);
        return r;
      }

      var panel = el('div', 'fk');
      panel.setAttribute('data-pb', '1');

      var head = el('div', 'fk-h');
      head.appendChild(el('div', 'dot'));
      head.appendChild(el('div', 'title', 'MIYAKO PREMIUM'));
      head.appendChild(el('div', 'v', 'V' + V));

      var toggleBtn = el('div', 'fk-toggle', '-');
      toggleBtn.title = 'Minimize / Expand';
      head.appendChild(toggleBtn);

      var tabsBar = el('div', 'fk-tabs');
      var body = el('div', 'fk-body');
      panel.appendChild(head); panel.appendChild(tabsBar); panel.appendChild(body);

      function setCollapsed(collapsed) {
        panel.classList.toggle('collapsed', collapsed);
        toggleBtn.textContent = collapsed ? '+' : '-';
        try { localStorage.setItem('ir_collapsed', collapsed ? '1' : '0'); } catch (e) {}
      }
      toggleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var nowCollapsed = !panel.classList.contains('collapsed');
        setCollapsed(nowCollapsed);
      });
      toggleBtn.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      toggleBtn.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });

      var TAB_KEY = 'ir_ui_tab';
      var tabs = {}, pages = {}, order = [];

      function addTab(key, label) {
        var t = el('div', 'fk-tab', label);
        t.addEventListener('click', function () { selectTab(key); });
        tabsBar.appendChild(t);
        tabs[key] = t;
        var p = el('div', 'fk-page');
        body.appendChild(p);
        pages[key] = p;
        order.push(key);
        return p;
      }
      function selectTab(key) {
        order.forEach(function (k) {
          tabs[k].classList.toggle('on', k === key);
          pages[k].classList.toggle('on', k === key);
        });
        try { localStorage.setItem(TAB_KEY, key); } catch (e) {}
        if (panel.classList.contains('collapsed')) setCollapsed(false);
      }

      /* ============ TAB 1 — AIM ============ */
      var pAim = addTab('aim', 'AIM');

      pAim.appendChild(el('div', 'fk-sec', 'Aim Mode'));
      var modeInfo = el('div', 'fk-hint', '');
      pAim.appendChild(modeInfo);

      function updateModeInfo() {
        var badge = (P.aimMode === 'legacy')
          ? '<span class="fk-badge legacy">LEGACY</span>'
          : '<span class="fk-badge pov">POV</span>';
        var desc = (P.aimMode === 'legacy')
          ? 'Aim lama: target di mana saja (tembus dinding / di luar lingkaran).'
          : 'Target wajib masuk <b>POV circle</b> &amp; <b>kelihatan</b>.';
        modeInfo.innerHTML = badge + ' ' + desc;
      }
      updateModeInfo();

      var povT = toggle(P.aimMode !== 'legacy', function (on) {
        window.__pb.aimMode(on ? 'pov' : 'legacy');
        updateModeInfo();
      });
      pAim.appendChild(row('POV mode', povT.node, '(wajib masuk circle)'));

      pAim.appendChild(el('div', 'fk-sec', 'Aimbot'));
      var aimT = toggle(!!(window.__pb && window.__pb.state().aim), function (on) { if (on) window.__pb.on(); else window.__pb.off(); });
      pAim.appendChild(row('Aim lock', aimT.node));
      var autoFireT = toggle(!!P.autoFire, function (on) { P.autoFire = on ? 1 : 0; });
      pAim.appendChild(row('Auto fire', autoFireT.node));
      var invertT = toggle(!!O.invert, function (on) { O.invert = on; });
      pAim.appendChild(row('Invert Y', invertT.node));

      /* ============ TAB 2 — ESP ============ */
      var pVis = addTab('vis', 'ESP');
      pVis.appendChild(el('div', 'fk-sec', 'POV Circle (Aim Area)'));
      var fcT = toggle(!!FC.on, function (on) { window.__pbx.fovc(on); });
      pVis.appendChild(row('Show circle', fcT.node, '(visual ring)'));

      var povCircleS = slider(40, 400, 10, P.povCircleR,
        function (v) { return v.toFixed(0) + 'px'; },
        function (v) { window.__pb.povCircle(v); });
      povCircleS.label.textContent = 'Circle size';
      pVis.appendChild(povCircleS.node);

      var povHint = el('div', 'fk-hint',
        'Aimbot <b>hanya lock target yang masuk lingkaran ini</b>. Besar ring = besar area aimbot.');
      pVis.appendChild(povHint);

      pVis.appendChild(el('div', 'fk-sec', 'Overlay'));
      var espT = toggle(!!(window.__pbvis && window.__pbvis.is()), function (on) { if (on) window.__pbvis.on(); else window.__pbvis.off(); });
      pVis.appendChild(row('Enemy ESP', espT.node));
      var boneT = toggle(!!BE.on, function (on) { window.__pbvis.bone(on, BE.range); });
      pVis.appendChild(rowRisk('Bone ESP', boneT.node, 'range 60m'));
      var boneRangeS = slider(20, 120, 5, BE.range, function (v) { return v + 'm'; }, function (v) { BE.range = v; if (BE.on) window.__pbvis.bone(1, v); });
      boneRangeS.label.textContent = 'Bone range'; pVis.appendChild(boneRangeS.node);
      var hpoT = toggle(!!HPO.on, function (on) { window.__pbx.hpo(on); });
      pVis.appendChild(row('HP overlay', hpoT.node));
      var rdT = toggle(!!RD.on, function (on) { window.__pbx.radar(on); });
      pVis.appendChild(row('Radar mini', rdT.node));
      var trT = toggle(!!TR.on, function (on) { window.__pbx.tracer(on); });
      pVis.appendChild(row('ESP tracer', trT.node));
      pVis.appendChild(el('div', 'fk-sec', 'Damage'));
      var dmgS = slider(1.0, 3.0, 0.05, 1.3, function (v) { return 'x' + v.toFixed(2); }, function (v) { if (window.__pbvis) window.__pbvis.dmg(v); });
      dmgS.label.textContent = 'Damage'; pVis.appendChild(dmgS.node);

      /* ============ TAB 3 — GACOR ============ */
      var pGac = addTab('gacor', 'GACOR');
      pGac.appendChild(el('div', 'fk-sec', 'Aim Enhancement'));
      var predT = toggle(!!PR.on, function (on) { window.__pbx.pred(on, PR.ms); });
      pGac.appendChild(rowRisk('Prediction (lead)', predT.node, 'anticipate enemy movement'));
      var predS = slider(0, 400, 10, PR.ms, function (v) { return v.toFixed(0) + 'ms'; }, function (v) { PR.ms = v; if (PR.on) window.__pbx.pred(1, v); });
      predS.label.textContent = 'Lead time'; pGac.appendChild(predS.node);
      var saT = toggle(!!SA.on, function (on) { window.__pbx.silent(on); });
      pGac.appendChild(rowRisk('Silent aim', saT.node, 'auto aim to head'));
      var tbT = toggle(!!TB.on, function (on) { window.__pbx.trig(on); });
      pGac.appendChild(rowRisk('Auto trigger', tbT.node, 'fire when enemy enters crosshair'));
      pGac.appendChild(el('div', 'fk-sec', 'Shooting'));
      var rapidT = toggle(!!RF.on, function (on) { window.__pbx.rapid(on); });
      pGac.appendChild(rowRisk('Rapid fire', rapidT.node, 'remove fire delay'));
      var frT = toggle(!!FR.on, function (on) { window.__pbx.fastReload(on); });
      pGac.appendChild(rowRisk('Fast reload', frT.node, 'instant reload'));
      var isT2 = toggle(!!IS.on, function (on) { window.__pbx.instScope(on); });
      pGac.appendChild(rowRisk('Instant scope', isT2.node, 'scope opens instantly'));
      pGac.appendChild(el('div', 'fk-sec', 'Combat'));
      var wallT = toggle(!!FL.wallbang, function (on) { window.__pbx.wallbang(on); });
      pGac.appendChild(rowRisk('Wallbang', wallT.node, 'bullets penetrate walls'));
      var ammoT = toggle(!!FL.infAmmo, function (on) { window.__pbx.infAmmo(on); });
      pGac.appendChild(rowRisk('Infinite ammo', ammoT.node, 'ammo never runs out'));
      var nrecT = toggle(!!FL.noRecoil, function (on) { window.__pbx.noRecoil(on); });
      pGac.appendChild(rowRisk('No recoil', nrecT.node, 'zero recoil'));

      /* ============ TAB 4 — MISC ============ */
      var pMisc = addTab('misc', 'MISC');
      pMisc.appendChild(el('div', 'fk-sec', 'Quick Swap'));
      var qcT = toggle(!!(window.__pbqc && window.__pbqc.st().on), function (on) { if (on) window.__pbqc.on(); else window.__pbqc.off(); });
      pMisc.appendChild(row('Quick swap', qcT.node));
      var qcFastT = toggle(!!(window.__pbqc && window.__pbqc.st().fast), function (on) { window.__pbqc.cfg({ fast: on ? 1 : 0 }); });
      pMisc.appendChild(row('Instant swap', qcFastT.node, '(risk)'));
      var swapBtn = el('div', 'fk-btn', 'Swap weapon (Q)');
      swapBtn.addEventListener('click', function () { try { window.__pbqc.swap(); } catch (e) {} });
      var swapWrap = el('div', 'fk-btns');
      swapWrap.appendChild(swapBtn); pMisc.appendChild(swapWrap);
      pMisc.appendChild(el('div', 'fk-sec', 'Survival'));
      var irT = toggle(!!IR.on, function (on) { window.__pbx.respawn(on); });
      pMisc.appendChild(row('Instant respawn', irT.node));
      var godT = toggle(!!FL.godmode, function (on) { window.__pbx.godmode(on); });
      pMisc.appendChild(rowRisk('Godmode', godT.node, 'cannot die'));
      var ncT = toggle(!!FL.noclip, function (on) { window.__pbx.noclip(on); });
      pMisc.appendChild(rowRisk('Noclip', ncT.node, 'walk through walls'));
      pMisc.appendChild(el('div', 'fk-sec', 'Utility'));
      var nadeT = toggle(!!(window.__pbnade && window.__pbnade.is()), function (on) { window.__pbx.nadeAim(on); });
      pMisc.appendChild(rowRisk('Nade aim', nadeT.node, 'auto-aim grenades'));
      var akT = toggle(!!FL.antiKick, function (on) { window.__pbx.antiKick(on); });
      pMisc.appendChild(rowRisk('Anti-kick', akT.node, 'resists kick/ban'));

      /* ============ TAB 5 — INFO ============ */
      var pInfo = addTab('info', 'INFO');
      pInfo.appendChild(el('div', 'fk-sec', 'Status'));
      var foot = el('div', 'fk-foot', '');
      pInfo.appendChild(foot);
      var statBox = el('div', 'fk-foot', '');
      statBox.style.marginTop = '4px'; pInfo.appendChild(statBox);
      pInfo.appendChild(el('div', 'fk-sec', 'Panel Miyako License'));
      var licBox = el('div', 'fk-foot', '');
      licBox.style.cssText = 'margin-top:4px;padding:8px 10px;border-radius:8px;background:rgba(212,175,55,0.07);border:1px solid rgba(212,175,55,0.25);line-height:1.6;color:#ffd27a;font-size:11px;';
      var savedK = pfGet(PF_KEY_LS, '');
      var remInfo = pfGet(PF_REMAIN_LS, 'Aktif');
      var subInfo = pfGet(PF_SUBTITLE_LS, 'MIYAKO PREMIUM VIP');
      licBox.innerHTML = '<div>Key: <b>' + (savedK ? (savedK.slice(0, 4) + '****' + savedK.slice(-4)) : 'None') + '</b></div>' +
                         '<div>Paket: <b>' + subInfo + '</b></div>' +
                         '<div>Sisa: <b>' + remInfo + '</b></div>';
      pInfo.appendChild(licBox);

      var changeKeyBtn = el('div', 'fk-btn', 'Ganti License Key');
      changeKeyBtn.style.marginTop = '6px';
      changeKeyBtn.addEventListener('click', function () {
        pfPrompt('Ganti License Key', 'Masukkan Member Key baru dari Panel Miyako:', function (k) {
          if (k) {
            alert('License Key berhasil diperbarui!');
            location.reload();
          }
        });
      });
      pInfo.appendChild(changeKeyBtn);

      pInfo.appendChild(el('div', 'fk-sec', 'Bypass'));
      var bypassInfo = el('div', null, '');
      bypassInfo.style.cssText = 'font-size:10px;line-height:1.5;color:#94a3b8';
      bypassInfo.innerHTML =
        '<div>L0 seed · L1 preboot (dual-gate)</div>' +
        '<div>L2 hide · L3 self-heal · L4 fp-rotate</div>' +
        '<div>L6 probe-hide</div>';
      pInfo.appendChild(bypassInfo);
      pInfo.appendChild(el('div', 'fk-sec', 'Danger'));
      var resetBtn = el('div', 'fk-btn danger', 'Reset all features');
      resetBtn.addEventListener('click', function () {
        try {
          window.__pb.on(); window.__pbvis.on(); window.__pbnade.on();
          window.__pbqc.on(); window.__pbqc.cfg({ fast: 0 });
          window.__pbx.pred(0); window.__pbx.rapid(0); window.__pbx.fastReload(0);
          window.__pbx.instScope(0); window.__pbx.trig(0); window.__pbx.silent(0);
          window.__pbx.lob(0); window.__pbx.respawn(0); window.__pbx.radar(0);
          window.__pbx.hpo(0); window.__pbx.fovc(1); window.__pbx.tracer(0);
          window.__pbx.wallbang(1); window.__pbx.infAmmo(1); window.__pbx.noRecoil(1);
          window.__pbx.godmode(0); window.__pbx.noclip(0); window.__pbx.nadeAim(1);
          window.__pbx.antiKick(1);
          window.__pbvis.bone(0);
          syncAll();
        } catch (e) {}
      });
      var resetWrap = el('div', 'fk-btns');
      resetWrap.appendChild(resetBtn); pInfo.appendChild(resetWrap);
      pInfo.appendChild(el('div', 'fk-warn', 'RISK features may be flagged server-side. Use conservatively in ranked.'));

      function refreshFoot() {
        try {
          var s2 = window.__pb && window.__pb.state();
          if (!s2) { foot.textContent = 'engine not ready…'; return; }
          var parts = [];
          parts.push(s2.aim ? 'AIM ✓' : 'AIM ✕');
          parts.push(s2.aimMode === 'legacy' ? 'LEGACY' : 'POV');
          parts.push(s2.G ? 'G1' : 'G0');
          parts.push('enemy ' + s2.enemies);
          parts.push('lock ' + s2.lock);
          if (s2.lock) parts.push(s2.dist.toFixed(1) + 'm');
          foot.textContent = parts.join(' · ');
          statBox.textContent = 'bots ' + s2.bots + ' · fire ' + s2.fire + ' · sens ' + s2.sens + ' · fov ' + s2.fov + ' · circle ' + s2.povCircleR.toFixed(0) + 'px';
        } catch (e) { foot.textContent = '…'; }
      }
      setInterval(refreshFoot, 500);

      function syncAll() {
        try {
          if (window.__pb) {
            aimT.set(!!window.__pb.state().aim);
            povT.set(window.__pb.state().aimMode !== 'legacy');
            povCircleS.set(window.__pb.state().povCircleR);
            updateModeInfo();
          }
          if (window.__pbvis) espT.set(!!window.__pbvis.is());
          if (window.__pbqc) { var q = window.__pbqc.st(); qcT.set(!!q.on); qcFastT.set(!!q.fast); }
          autoFireT.set(!!P.autoFire); invertT.set(!!O.invert);
          if (window.__pbx) {
            var x = window.__pbx.st();
            predT.set(!!x.pred); rapidT.set(!!x.rapid); frT.set(!!x.fastReload);
            isT2.set(!!x.instScope); tbT.set(!!x.trig); saT.set(!!x.silent);
            irT.set(!!x.respawn); rdT.set(!!x.radar); hpoT.set(!!x.hpo); fcT.set(!!x.fovc);
            trT.set(!!x.tracer);
            wallT.set(!!x.wallbang); ammoT.set(!!x.infAmmo); nrecT.set(!!x.noRecoil);
            godT.set(!!x.godmode); ncT.set(!!x.noclip); nadeT.set(!!x.nadeAim); akT.set(!!x.antiKick);
          }
        } catch (e) {}
      }
      setInterval(syncAll, 1000);

      /* DRAG via HEADER */
      (function () {
        var dragging = false, ox = 0, oy = 0;
        head.addEventListener('mousedown', function (e) {
          if (e.target === toggleBtn) return;
          dragging = true;
          var r = panel.getBoundingClientRect();
          ox = e.clientX - r.left; oy = e.clientY - r.top;
          e.preventDefault();
        });
        head.addEventListener('touchstart', function (e) {
          if (e.target === toggleBtn) return;
          if (!e.touches || !e.touches[0]) return;
          var t = e.touches[0];
          dragging = true;
          var r = panel.getBoundingClientRect();
          ox = t.clientX - r.left; oy = t.clientY - r.top;
        }, { passive: true });
        addEventListener('mousemove', function (e) {
          if (!dragging) return;
          var x = e.clientX - ox, y = e.clientY - oy;
          x = Math.max(4, Math.min(innerWidth - 60, x));
          y = Math.max(4, Math.min(innerHeight - 40, y));
          panel.style.left = x + 'px'; panel.style.top = y + 'px';
          panel.style.right = 'auto';
        });
        addEventListener('touchmove', function (e) {
          if (!dragging) return;
          if (!e.touches || !e.touches[0]) return;
          var t = e.touches[0];
          var x = t.clientX - ox, y = t.clientY - oy;
          x = Math.max(4, Math.min(innerWidth - 60, x));
          y = Math.max(4, Math.min(innerHeight - 40, y));
          panel.style.left = x + 'px'; panel.style.top = y + 'px';
          panel.style.right = 'auto';
        }, { passive: true });
        addEventListener('mouseup', function () { dragging = false; });
        addEventListener('touchend', function () { dragging = false; });
      })();

      function mount() {
        var host = document.body || document.documentElement;
        if (!host) return setTimeout(mount, 100);
        host.appendChild(panel);
        var lastTab = 'aim';
        try { lastTab = localStorage.getItem(TAB_KEY) || 'aim'; } catch (e) {}
        if (!tabs[lastTab]) lastTab = 'aim';
        selectTab(lastTab);
        var collapsed = false;
        try { collapsed = localStorage.getItem('ir_collapsed') === '1'; } catch (e) {}
        setCollapsed(collapsed);
        refreshFoot();
      }
      mount();

      log('MIYAKO PREMIUM UI ready');
    })();
  }

  pfGate();
})(typeof unsafeWindow !== 'undefined' ? unsafeWindow : (typeof window !== 'undefined' ? window : this));
