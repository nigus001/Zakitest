// ═══════════════════════════════
//  MUSK VAPY — app.js
// ═══════════════════════════════

// ── CANVAS BACKGROUND ──
(function () {
  var c = document.getElementById('cv');
  var ctx = c.getContext('2d');
  var W, H;
  function sz() { W = c.width = innerWidth; H = c.height = innerHeight; }
  sz();
  window.addEventListener('resize', sz);
  var pts = [];
  for (var i = 0; i < 5; i++) {
    pts.push({
      x: Math.random() * 1200, y: Math.random() * 900,
      vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2,
      r: 80 + Math.random() * 110,
      h: i % 2 ? '0,229,255' : '255,185,56',
      o: .016 + Math.random() * .022
    });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,229,255,0.022)'; ctx.lineWidth = 1;
    for (var x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (var y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -p.r) p.x = W + p.r; if (p.x > W + p.r) p.x = -p.r;
      if (p.y < -p.r) p.y = H + p.r; if (p.y > H + p.r) p.y = -p.r;
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, 'rgba(' + p.h + ',' + p.o + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── STATE ──
var S = {
  scr: 'auth',
  at: 'login',
  tab: 'calc',
  user: null,
  flavors: [],
  recipes: [],
  calc: {
    vol: 30, pg: 30, vg: 70,
    useNic: true, nicT: 3, nicB: 100, nicBPG: 100, nicBVG: 0,
    useSw: false, swType: 'Sucralose', swPct: 0.5,
    useCool: false, coolPct: 0.5,
    fls: []
  },
  res: null,
  steep: { prof: 0, el: 0 }
};

// ── STORAGE ──
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function lsJson(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

function loadData() {
  var u = lsJson('mv_user'), f = lsJson('mv_fl'), r = lsJson('mv_rc');
  if (u) { S.user = u; S.scr = 'app'; }
  if (f) S.flavors = f;
  if (r) S.recipes = r;
}
function saveData() {
  if (S.user) lsSet('mv_user', S.user);
  lsSet('mv_fl', S.flavors);
  lsSet('mv_rc', S.recipes);
}

// ── HELPERS ──
function ge(id) { return document.getElementById(id); }
function gv(id) { var e = ge(id); return e ? e.value : ''; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function h(str) { return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function toast(msg, dur) {
  var el = ge('notif');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(function () { el.classList.remove('on'); }, dur || 2600);
}

// ── RENDER ──
function render() {
  var app = ge('app');
  var cs = ge('cstick');
  if (!app) return;
  if (cs) cs.style.display = (S.scr === 'app' && S.tab === 'calc') ? 'block' : 'none';
  app.innerHTML = S.scr === 'auth' ? rAuth() : rApp();
}

function setTab(t) { S.tab = t; S.res = null; render(); }

// ── AUTH ──
function getUsers() { return lsJson('mv_users') || []; }
function setUsers(u) { lsSet('mv_users', u); }

function doLogin() {
  var em = gv('lem'), pw = gv('lpw');
  if (!em || !pw) { toast('Fill email and password'); return; }
  var users = getUsers(), u = null;
  for (var i = 0; i < users.length; i++) { if (users[i].email === em) { u = users[i]; break; } }
  if (!u) { toast('Account not found'); return; }
  if (u.pw !== btoa(pw)) { toast('Wrong password'); return; }
  S.user = u; S.scr = 'app'; saveData();
  toast('Welcome ' + u.first + '!');
  render();
}

function doReg() {
  var f = gv('rf'), l = gv('rl'), em = gv('rem'), ph = gv('rph'), pw = gv('rpw');
  if (!f || !l || !em || !ph || !pw) { toast('Fill all fields'); return; }
  if (em.indexOf('@') < 0) { toast('Invalid email'); return; }
  if (pw.length < 6) { toast('Password min 6 chars'); return; }
  var users = getUsers();
  for (var i = 0; i < users.length; i++) { if (users[i].email === em) { toast('Email already used'); return; } }
  var u = { id: uid(), first: f, last: l, email: em, phone: ph, pw: btoa(pw) };
  users.push(u); setUsers(users);
  toast('Account created — sign in!', 3000);
  S.at = 'login'; render();
}

function doLogout() {
  S.user = null; S.scr = 'auth';
  try { localStorage.removeItem('mv_user'); } catch (e) { }
  render();
}

function svgLogo(sz) {
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 40 40">'
    + '<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0%" stop-color="#00E5FF"/><stop offset="100%" stop-color="#FFB938"/>'
    + '</linearGradient></defs>'
    + '<path d="M11 31 Q15 10 20 17 Q25 24 29 7" stroke="url(#lg)" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    + '<circle cx="20" cy="17" r="2.5" fill="url(#lg)" opacity=".8"/>'
    + '<circle cx="11" cy="31" r="2" fill="#00E5FF" opacity=".6"/>'
    + '<circle cx="29" cy="7" r="2" fill="#FFB938" opacity=".6"/>'
    + '</svg>';
}

function rAuth() {
  var isLogin = (S.at === 'login');
  var form = '';
  if (isLogin) {
    form = '<div class="gs">'
      + '<div><label class="lbl">Email</label>'
      + '<input id="lem" class="inp" type="email" placeholder="your@email.com"/></div>'
      + '<div><label class="lbl">Password</label>'
      + '<input id="lpw" class="inp" type="password" placeholder="..."/></div>'
      + '<div style="margin-top:6px"><button class="bp" onclick="doLogin()">SIGN IN</button></div>'
      + '<p style="text-align:center;font-size:12px;color:var(--dm)">No account?'
      + ' <span style="color:var(--c);cursor:pointer;text-decoration:underline" onclick="S.at=\'register\';render()">Register</span></p>'
      + '</div>';
  } else {
    form = '<div class="gs">'
      + '<div class="g2">'
      + '<div><label class="lbl">First Name</label><input id="rf" class="inp" placeholder="First"/></div>'
      + '<div><label class="lbl">Last Name</label><input id="rl" class="inp" placeholder="Last"/></div>'
      + '</div>'
      + '<div><label class="lbl">Email</label><input id="rem" class="inp" type="email" placeholder="your@email.com"/></div>'
      + '<div><label class="lbl">Phone</label><input id="rph" class="inp" type="tel" placeholder="+213..."/></div>'
      + '<div><label class="lbl">Password (min 6)</label><input id="rpw" class="inp" type="password" placeholder="..."/></div>'
      + '<div style="margin-top:6px"><button class="bp" onclick="doReg()">CREATE ACCOUNT</button></div>'
      + '</div>';
  }
  return '<div class="aw">'
    + '<div style="text-align:center;margin-bottom:28px">'
    + svgLogo(44)
    + '<div style="font-family:Orbitron,monospace;font-size:22px;font-weight:900;letter-spacing:.18em;background:linear-gradient(135deg,#00E5FF,#FFB938);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-top:8px">MUSK VAPY</div>'
    + '<div style="font-size:10px;color:var(--dm);letter-spacing:.28em;margin-top:4px">AI FLAVOR LABORATORY</div>'
    + '</div>'
    + '<div class="ac">'
    + '<div class="ats">'
    + '<button class="at ' + (isLogin ? 'on' : '') + '" onclick="S.at=\'login\';render()">SIGN IN</button>'
    + '<button class="at ' + (!isLogin ? 'on' : '') + '" onclick="S.at=\'register\';render()">REGISTER</button>'
    + '</div>'
    + form
    + '</div>'
    + '<p style="font-size:10px;color:var(--dm);opacity:.3;margin-top:20px">MUSK VAPY 2025</p>'
    + '</div>';
}

// ── APP SHELL ──
function rApp() {
  var TABS = [
    { id: 'calc', icon: '&#9881;', lbl: 'MIXER' },
    { id: 'flavors', icon: '&#9879;', lbl: 'FLAVORS' },
    { id: 'recipes', icon: '&#128230;', lbl: 'RECIPES' },
    { id: 'steep', icon: '&#9201;', lbl: 'STEEP' }
  ];
  var nav = '';
  for (var i = 0; i < TABS.length; i++) {
    var t = TABS[i];
    nav += '<button class="nb ' + (S.tab === t.id ? 'on' : '') + '" onclick="setTab(\'' + t.id + '\')">'
      + '<span class="nbi">' + t.icon + '</span>' + t.lbl + '</button>';
  }
  var content = '';
  if (S.tab === 'calc') content = rCalc();
  else if (S.tab === 'flavors') content = rFlavors();
  else if (S.tab === 'recipes') content = rRecipes();
  else content = rSteep();

  return '<div>'
    + '<header>' + svgLogo(24)
    + '<span class="hlogo">MUSK VAPY</span>'
    + '<span style="font-family:Orbitron,monospace;font-size:10px;color:var(--dm)">'
    + (S.user ? S.user.first.toUpperCase() : '') + '</span>'
    + '<button class="bgh" onclick="doLogout()">EXIT</button>'
    + '</header>'
    + '<nav><div class="navi">' + nav + '</div></nav>'
    + '<main>' + content + '</main>'
    + '</div>';
}

// ── CALCULATOR ──
var CHIP_COLS = ['#00E5FF', '#FFB938', '#00E5A0', '#FF4466', '#9B59FF', '#FF8C42', '#42B3FF'];

function rCalc() {
  var c = S.calc;
  var fTot = 0;
  for (var i = 0; i < c.fls.length; i++) fTot += parseFloat(c.fls[i].pct) || 0;

  // Volume presets
  var volPresets = '';
  var vols = [10, 15, 30, 60, 100, 120, 500];
  for (var i = 0; i < vols.length; i++) {
    var v = vols[i];
    var act = (c.vol == v) ? 'border-color:var(--c);color:var(--c)' : '';
    volPresets += '<button class="bgh" style="' + act + '" onclick="setVol(' + v + ')">' + v + 'ml</button>';
  }

  // Ratio presets
  var ratioPresets = '';
  var rp = [[0, 100, 'PG MAX'], [30, 70, '30/70'], [50, 50, '50/50'], [70, 30, '70/30'], [100, 0, 'VG MAX']];
  for (var i = 0; i < rp.length; i++) {
    var act = (c.pg === rp[i][0]) ? 'border-color:var(--c);color:var(--c)' : '';
    ratioPresets += '<button class="bgh" style="font-size:8px;padding:6px 10px;' + act + '" onclick="setRatio(' + rp[i][0] + ',' + rp[i][1] + ')">' + rp[i][2] + '</button>';
  }

  // Nic dots
  var dots = '';
  for (var i = 0; i < 10; i++) {
    var lit = (i < Math.round(parseFloat(c.nicT) / 2));
    dots += '<div style="width:7px;height:7px;border-radius:50%;background:' + (lit ? 'var(--gr)' : 'rgba(255,255,255,.1)') + ';box-shadow:' + (lit ? '0 0 5px var(--gr)' : 'none') + '"></div>';
  }

  // Nic strength buttons
  var nicBtns = '';
  var nicVals = [0, 1.5, 3, 6, 12, 18, 20];
  for (var i = 0; i < nicVals.length; i++) {
    var nv = nicVals[i];
    var act = (c.nicT == nv) ? 'border-color:var(--gr);color:var(--gr)' : '';
    nicBtns += '<button class="bgh" style="' + act + '" onclick="setNicT(' + nv + ')">' + nv + '</button>';
  }

  // Sweetener options
  var swTypes = ['Sucralose', 'Ethyl Maltol', 'Stevia', 'Erythritol', 'EM+Sucralose'];
  var swOpts = '';
  for (var i = 0; i < swTypes.length; i++) {
    swOpts += '<option' + (c.swType === swTypes[i] ? ' selected' : '') + '>' + swTypes[i] + '</option>';
  }

  // Nic base options
  var nicBases = [20, 36, 48, 72, 100, 200];
  var nbOpts = '';
  for (var i = 0; i < nicBases.length; i++) {
    nbOpts += '<option value="' + nicBases[i] + '"' + (c.nicB == nicBases[i] ? ' selected' : '') + '>' + nicBases[i] + ' mg/ml</option>';
  }
  var nbType = ''
    + '<option value="100"' + (c.nicBPG === 100 ? ' selected' : '') + '>PG 100%</option>'
    + '<option value="50"' + (c.nicBPG === 50 ? ' selected' : '') + '>PG50/VG50</option>'
    + '<option value="0"' + (c.nicBPG === 0 ? ' selected' : '') + '>VG 100%</option>';

  // Flavor chips
  var chips = '';
  if (c.fls.length === 0) {
    chips = '<div style="padding:18px;text-align:center;color:var(--dm);font-size:13px">'
      + 'Go to <span style="color:var(--c);cursor:pointer;text-decoration:underline" onclick="setTab(\'flavors\')">Flavors Library</span>'
      + '</div>';
  } else {
    for (var i = 0; i < c.fls.length; i++) {
      var f = c.fls[i];
      var col = CHIP_COLS[i % CHIP_COLS.length];
      chips += '<div class="fc">'
        + '<div style="width:9px;height:9px;border-radius:50%;background:' + col + ';flex-shrink:0"></div>'
        + '<div style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500">' + h(f.name) + '</div>'
        + '<input type="range" min="0.5" max="20" step="0.5" value="' + f.pct + '" style="width:80px" oninput="setFlPct(' + i + ',parseFloat(this.value));document.getElementById(\'fp' + i + '\').textContent=this.value+\'%\'"/>'
        + '<span id="fp' + i + '" style="font-family:Orbitron,monospace;font-size:12px;font-weight:700;color:var(--c);min-width:44px;text-align:right">' + f.pct + '%</span>'
        + '<button class="bdel" onclick="rmFl(' + i + ')">&#215;</button>'
        + '</div>';
    }
    if (fTot > 20) chips += '<div style="font-size:11px;color:var(--red);padding:2px 0">Total &gt;20% may affect taste</div>';
  }

  // Nicotine section body
  var nicBody = '';
  if (c.useNic) {
    nicBody = '<div class="pbody gs">'
      + '<div><label class="lbl">TARGET STRENGTH (mg/ml)</label>'
      + '<div style="display:flex;gap:5px;flex-wrap:wrap">' + nicBtns + '</div>'
      + '<div style="display:flex;align-items:center;gap:7px;margin-top:9px">'
      + '<span style="font-size:11px;color:var(--dm)">Strength</span>'
      + '<div style="display:flex;gap:3px">' + dots + '</div></div></div>'
      + '<div class="divl"></div>'
      + '<div class="g2">'
      + '<div><label class="lbl">Base Strength</label>'
      + '<select class="inp" onchange="S.calc.nicB=parseFloat(this.value)">' + nbOpts + '</select></div>'
      + '<div><label class="lbl">Base Type</label>'
      + '<select class="inp" onchange="var p=parseInt(this.value);S.calc.nicBPG=p;S.calc.nicBVG=100-p">' + nbType + '</select></div>'
      + '</div></div>';
  }

  // Sweetener section body
  var swBody = '';
  if (c.useSw) {
    swBody = '<div class="pbody gs">'
      + '<div><label class="lbl">Type</label>'
      + '<select class="inp" onchange="S.calc.swType=this.value">' + swOpts + '</select></div>'
      + '<div><div class="slrow"><span class="lbl" style="min-width:70px">PERCENT</span>'
      + '<input type="range" class="gt" min="0.1" max="3" step="0.1" value="' + c.swPct + '"'
      + ' oninput="S.calc.swPct=parseFloat(this.value);document.getElementById(\'swv\').textContent=this.value+\'%\'"/>'
      + '<span class="slval g" id="swv">' + c.swPct + '%</span></div>'
      + '<div style="font-size:11px;color:var(--dm)">0.5-1% recommended</div></div>'
      + '</div>';
  }

  // Koolada section body
  var coolBody = '';
  if (c.useCool) {
    coolBody = '<div class="pbody">'
      + '<div class="slrow"><span class="lbl" style="min-width:70px">INTENSITY</span>'
      + '<input type="range" min="0.1" max="3" step="0.1" value="' + c.coolPct + '"'
      + ' oninput="S.calc.coolPct=parseFloat(this.value);document.getElementById(\'ckv\').textContent=this.value+\'%\'"/>'
      + '<span class="slval" id="ckv">' + c.coolPct + '%</span></div>'
      + '<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--dm)">'
      + '<span>Mild (0.3%)</span><span>Medium (1%)</span><span>Arctic (2.5%)</span></div>'
      + '</div>';
  }

  return '<div class="sec">'
    + '<div class="sh"><div><div class="st">MIXER</div><div class="ss">Build your e-liquid formula</div></div>'
    + '<button class="bgh" onclick="saveRecipe()">Save</button></div>'

    // Volume
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pic">&#9879;</div>'
    + '<div><div class="pn">TARGET VOLUME</div><div class="ps">Bottle size</div></div></div></div>'
    + '<div class="pbody">'
    + '<div class="bni"><button class="bnb" onclick="adjVol(-5)">&#8722;</button>'
    + '<input id="cvol" class="bnum" type="number" min="1" max="2000" value="' + c.vol + '" oninput="S.calc.vol=parseFloat(this.value)||30"/>'
    + '<span class="bunit">ML</span><button class="bnb" onclick="adjVol(5)">+</button></div>'
    + '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:10px">' + volPresets + '</div>'
    + '</div></div>'

    // PG/VG
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pig">&#9889;</div>'
    + '<div><div class="pn">PG / VG RATIO</div>'
    + '<div class="ps" id="rat-sub">PG ' + c.pg + '% &middot; VG ' + c.vg + '%</div></div></div></div>'
    + '<div class="pbody">'
    + '<div class="tanks">'
    + '<div class="tank tvg"><div class="tf" id="tvg" style="height:' + c.vg + '%"></div>'
    + '<div class="tlbl" style="color:var(--g)" id="tvg-lbl">' + c.vg + '%<br/><span style="font-size:7px;opacity:.7">VG</span></div></div>'
    + '<div class="tank tpg"><div class="tf" id="tpg" style="height:' + c.pg + '%"></div>'
    + '<div class="tlbl" style="color:var(--c)" id="tpg-lbl">' + c.pg + '%<br/><span style="font-size:7px;opacity:.7">PG</span></div></div>'
    + '</div>'
    + '<div class="dbar"><div class="dvg" id="dvg" style="width:' + c.vg + '%"></div><div class="dpg" id="dpg" style="width:' + c.pg + '%"></div></div>'
    + '<div class="slrow">'
    + '<span style="font-family:Orbitron,monospace;font-size:9px;color:var(--g);min-width:22px">VG</span>'
    + '<input type="range" class="gt" id="vgsl" min="0" max="100" step="5" value="' + c.vg + '" oninput="updRatio(parseInt(this.value))"/>'
    + '<span class="slval g" id="vgval">' + c.vg + '%</span>'
    + '</div>'
    + '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">' + ratioPresets + '</div>'
    + '</div></div>'

    // Nicotine
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pigr">&#128297;</div>'
    + '<div><div class="pn">NICOTINE</div>'
    + '<div class="ps">' + (c.useNic ? c.nicB + 'mg base &rarr; ' + c.nicT + 'mg/ml' : 'Zero nicotine') + '</div></div></div>'
    + '<div class="pill ' + (c.useNic ? 'on' : '') + '" onclick="S.calc.useNic=!S.calc.useNic;render()"></div></div>'
    + nicBody + '</div>'

    // Sweetener
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pip">&#127852;</div>'
    + '<div><div class="pn">SWEETENER</div>'
    + '<div class="ps">' + (c.useSw ? c.swType + ' @ ' + c.swPct + '%' : 'Not used') + '</div></div></div>'
    + '<div class="pill ' + (c.useSw ? 'on' : '') + '" onclick="S.calc.useSw=!S.calc.useSw;render()"></div></div>'
    + swBody + '</div>'

    // Koolada
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pic" style="background:rgba(0,229,255,.05)">&#10052;</div>'
    + '<div><div class="pn">KOOLADA / WS-23</div>'
    + '<div class="ps">' + (c.useCool ? 'Cooling @ ' + c.coolPct + '%' : 'No cooling agent') + '</div></div></div>'
    + '<div class="pill ' + (c.useCool ? 'on' : '') + '" onclick="S.calc.useCool=!S.calc.useCool;render()"></div></div>'
    + coolBody + '</div>'

    // Concentrates
    + '<div class="pb">'
    + '<div class="ph"><div class="pit"><div class="pi pig">&#9879;</div>'
    + '<div><div class="pn">CONCENTRATES</div>'
    + '<div class="ps">' + (c.fls.length ? c.fls.length + ' flavor(s) — ' + fTot.toFixed(1) + '% total' : 'No flavors added') + '</div></div></div>'
    + '<button class="bs" onclick="setTab(\'flavors\')">+ ADD</button></div>'
    + '<div class="pbody gs">' + chips + '</div></div>'

    + (S.res ? rResults() : '')
    + '<div style="height:14px"></div>'
    + '</div>';
}

function adjVol(d) {
  var el = ge('cvol');
  var v = Math.max(1, (parseFloat(el ? el.value : S.calc.vol) || 30) + d);
  S.calc.vol = v;
  if (el) el.value = v;
}
function setVol(v) {
  S.calc.vol = v;
  var el = ge('cvol');
  if (el) el.value = v;
}
function setNicT(v) { S.calc.nicT = v; render(); }
function setFlPct(idx, val) { if (S.calc.fls[idx]) S.calc.fls[idx].pct = val; }

function updRatio(vg) {
  S.calc.vg = vg; S.calc.pg = 100 - vg;
  var e;
  e = ge('tvg'); if (e) e.style.height = vg + '%';
  e = ge('tpg'); if (e) e.style.height = (100 - vg) + '%';
  e = ge('dvg'); if (e) e.style.width = vg + '%';
  e = ge('dpg'); if (e) e.style.width = (100 - vg) + '%';
  e = ge('vgval'); if (e) e.textContent = vg + '%';
  e = ge('rat-sub'); if (e) e.innerHTML = 'PG ' + (100 - vg) + '% &middot; VG ' + vg + '%';
  e = ge('tvg-lbl'); if (e) e.innerHTML = vg + '%<br/><span style="font-size:7px;opacity:.7">VG</span>';
  e = ge('tpg-lbl'); if (e) e.innerHTML = (100 - vg) + '%<br/><span style="font-size:7px;opacity:.7">PG</span>';
}
function setRatio(pg, vg) {
  S.calc.pg = pg; S.calc.vg = vg;
  var sl = ge('vgsl'); if (sl) sl.value = vg;
  updRatio(vg);
}

// ── CALCULATE ──
function calculate() {
  var c = S.calc;
  var tv = parseFloat(c.vol) || 30;
  if (tv <= 0) { toast('Set target volume'); return; }
  var rows = [], used = 0, nicPG = 0, nicVG = 0;

  for (var i = 0; i < c.fls.length; i++) {
    var f = c.fls[i];
    var fv = tv * (parseFloat(f.pct) || 0) / 100;
    rows.push({ name: f.name, vol: fv, grams: fv * (parseFloat(f.sg) || 1.04), pct: parseFloat(f.pct) || 0, col: CHIP_COLS[i % CHIP_COLS.length] });
    used += fv;
  }
  if (c.useNic && parseFloat(c.nicT) > 0) {
    var tn = parseFloat(c.nicT) || 0, bn = parseFloat(c.nicB) || 100;
    var nv = (tn * tv) / bn;
    nicPG = nv * (parseFloat(c.nicBPG) || 100) / 100;
    nicVG = nv * (parseFloat(c.nicBVG) || 0) / 100;
    rows.push({ name: 'Nicotine Base ' + bn + 'mg/ml', vol: nv, grams: nv, pct: (nv / tv) * 100, col: '#00E5A0' });
    used += nv;
  }
  if (c.useSw) {
    var sv = tv * (parseFloat(c.swPct) || 0) / 100;
    rows.push({ name: c.swType, vol: sv, grams: sv * 1.06, pct: (sv / tv) * 100, col: '#9B59FF' });
    used += sv;
  }
  if (c.useCool) {
    var cv = tv * (parseFloat(c.coolPct) || 0) / 100;
    rows.push({ name: 'Koolada WS-23', vol: cv, grams: cv, pct: (cv / tv) * 100, col: '#67E8F9' });
    used += cv;
  }
  var rem = Math.max(0, tv - used);
  var flPG = 0;
  for (var i = 0; i < c.fls.length; i++) flPG += tv * (parseFloat(c.fls[i].pct) || 0) / 100 * 0.8;
  var wPG = tv * (c.pg / 100) - nicPG - flPG - (c.useSw ? tv * (parseFloat(c.swPct) || 0) / 100 * 0.9 : 0);
  var wVG = tv * (c.vg / 100) - nicVG;
  if (wPG < 0) wPG = 0;
  if (wVG < 0) wVG = 0;
  var pvT = wPG + wVG;
  if (pvT > rem && pvT > 0) { var sc = rem / pvT; wPG *= sc; wVG *= sc; }
  else if (pvT < rem) wVG += rem - pvT;
  rows.push({ name: 'Propylene Glycol (PG)', vol: wPG, grams: wPG * 1.036, pct: (wPG / tv) * 100, col: '#42B3FF' });
  rows.push({ name: 'Vegetable Glycerin (VG)', vol: wVG, grams: wVG * 1.261, pct: (wVG / tv) * 100, col: '#22C55E' });

  var totV = 0, totG = 0;
  for (var i = 0; i < rows.length; i++) { totV += rows[i].vol; totG += rows[i].grams; }
  S.res = { rows: rows, totV: totV, totG: totG, tv: tv, nic: c.useNic ? c.nicT : 0 };
  render();
  setTimeout(function () { var el = ge('res-sec'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
}

function rResults() {
  var r = S.res;
  var colorBar = '';
  for (var i = 0; i < r.rows.length; i++) {
    var row = r.rows[i];
    if (row.vol <= 0) continue;
    colorBar += '<div style="flex:' + Math.max(row.pct, .5) + ';background:' + row.col + '"></div>';
  }
  var rowsHtml = '';
  for (var i = 0; i < r.rows.length; i++) {
    var row = r.rows[i];
    rowsHtml += '<div class="rb" style="animation-delay:' + (i * 0.05) + 's">'
      + '<div style="width:9px;height:9px;border-radius:50%;background:' + row.col + ';flex-shrink:0;box-shadow:0 0 5px ' + row.col + '88"></div>'
      + '<div style="flex:1;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + h(row.name) + '</div>'
      + '<div style="width:60px;height:3px;background:rgba(255,255,255,.06);border-radius:2px;flex-shrink:0;overflow:hidden">'
      + '<div style="height:100%;width:' + Math.max(row.pct, .3) + '%;background:' + row.col + '80"></div></div>'
      + '<div style="font-family:Orbitron,monospace;font-size:12px;font-weight:700;color:' + row.col + ';min-width:52px;text-align:right">' + row.vol.toFixed(2) + ' ml</div>'
      + '<div style="font-size:11px;color:var(--dm);min-width:38px;text-align:right">' + row.grams.toFixed(1) + 'g</div>'
      + '</div>';
  }
  return '<div id="res-sec" class="pb sec" style="border-color:rgba(0,229,255,.3);margin-top:12px">'
    + '<div class="ph"><div class="pit"><div class="pi pic">&#10003;</div>'
    + '<div><div class="pn">YOUR FORMULA</div><div class="ps">' + r.tv + 'ml &middot; ' + (r.nic > 0 ? r.nic + 'mg/ml' : '0 Nic') + '</div></div></div>'
    + '<div style="display:flex;gap:5px">'
    + '<span class="bdg bc_">' + parseFloat(r.tv).toFixed(0) + 'ml</span>'
    + (r.nic > 0 ? '<span class="bdg bgr">' + r.nic + 'mg</span>' : '<span class="bdg bgr">0 NIC</span>')
    + '</div></div>'
    + '<div class="pbody">'
    + '<div style="display:flex;height:7px;border-radius:4px;overflow:hidden;gap:2px;margin-bottom:14px">' + colorBar + '</div>'
    + rowsHtml
    + '<div style="display:flex;justify-content:space-between;padding:10px 0 0;border-top:1px solid rgba(0,229,255,.14);margin-top:3px">'
    + '<span style="font-family:Orbitron,monospace;font-size:10px;font-weight:700;color:var(--c)">TOTAL</span>'
    + '<span style="font-family:Orbitron,monospace;font-size:12px;font-weight:800;color:var(--c)">' + r.totV.toFixed(2) + ' ml</span>'
    + '</div>'
    + '<div class="divl"></div>'
    + '<div style="display:flex;gap:8px">'
    + '<button class="bg_" style="flex:1" onclick="saveRecipe()">Save Recipe</button>'
    + '<button class="bs" onclick="setTab(\'steep\')">Steeping</button>'
    + '</div></div></div>';
}

// ── FLAVORS ──
var PRESETS = [
  { name: 'Strawberry Ripe', brand: 'TPA', sg: 1.04 }, { name: 'Vanilla Custard', brand: 'CAP', sg: 1.06 },
  { name: 'Fresh Mango', brand: 'FLV', sg: 1.04 }, { name: 'Menthol Crystal', brand: 'CAP', sg: 1.0 },
  { name: 'Pomme Verte', brand: 'FA', sg: 1.03 }, { name: 'Caramel', brand: 'TPA', sg: 1.09 },
  { name: 'Mangue Tropicale', brand: 'FLV', sg: 1.04 }, { name: 'Fraise des Bois', brand: 'CAP', sg: 1.04 },
  { name: 'Ananas', brand: 'TPA', sg: 1.03 }, { name: 'Citron', brand: 'FA', sg: 1.02 },
  { name: 'Myrtille', brand: 'FLV', sg: 1.04 }, { name: 'Menthe Fraiche', brand: 'FA', sg: 1.0 },
  { name: 'Fruit de la Passion', brand: 'FLV', sg: 1.04 }, { name: 'Kiwi', brand: 'TPA', sg: 1.03 },
  { name: 'Miel', brand: 'CAP', sg: 1.08 }, { name: 'Grenade', brand: 'FLV', sg: 1.05 },
  { name: 'Watermelon', brand: 'TPA', sg: 1.03 }, { name: 'Blue Raspberry', brand: 'FW', sg: 1.05 }
];

function rFlavors() {
  var presetBtns = '';
  for (var i = 0; i < PRESETS.length; i++) {
    presetBtns += '<button class="bgh" style="font-size:9px" onclick="loadPreset(' + i + ')">' + h(PRESETS[i].name) + '</button>';
  }
  var list = '';
  if (S.flavors.length === 0) {
    list = '<div class="pb" style="padding:36px;text-align:center;color:var(--dm)">'
      + '<div style="font-size:36px;margin-bottom:10px">&#9879;</div>'
      + '<div style="font-family:Orbitron,monospace;font-size:11px">LIBRARY EMPTY</div>'
      + '<div style="font-size:12px;margin-top:5px">Add a flavor or use a preset</div></div>';
  } else {
    for (var i = 0; i < S.flavors.length; i++) {
      var f = S.flavors[i];
      list += '<div class="rc" style="cursor:default;margin-bottom:8px">'
        + '<div style="display:flex;align-items:center;gap:10px">'
        + '<div style="width:38px;height:38px;border-radius:9px;background:rgba(0,229,255,.06);border:1px solid var(--cb);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">&#9879;</div>'
        + '<div style="flex:1;min-width:0">'
        + '<div style="font-weight:600;font-size:13px">' + h(f.name) + '</div>'
        + '<div style="font-size:11px;color:var(--dm);margin-top:2px">' + (f.brand || '—') + ' &middot; SG ' + f.sg + ' &middot; PG ' + f.pg + '%</div>'
        + '</div>'
        + '<div style="display:flex;gap:6px">'
        + '<button class="bs" style="padding:8px 12px;font-size:8px" onclick="addFlToCalc(' + i + ')">+ MIX</button>'
        + '<button class="bdel" onclick="delFl(' + i + ')">&#215;</button>'
        + '</div></div></div>';
    }
  }
  return '<div class="sec">'
    + '<div class="sh"><div><div class="st">FLAVORS</div><div class="ss">Your concentrate library</div></div>'
    + '<span class="bdg bc_">' + S.flavors.length + ' saved</span></div>'
    + '<div class="pb"><div class="ph"><div class="pit"><div class="pi pig" style="font-size:20px;font-weight:900">+</div>'
    + '<div class="pn">ADD CONCENTRATE</div></div></div>'
    + '<div class="pbody gs">'
    + '<div class="g2" style="grid-template-columns:1fr 1fr">'
    + '<div style="grid-column:span 2"><label class="lbl">Flavor Name</label><input id="flname" class="inp" placeholder="e.g. Strawberry Ripe"/></div>'
    + '<div><label class="lbl">Brand</label><input id="flbrand" class="inp" placeholder="TPA / FA"/></div>'
    + '<div><label class="lbl">Specific Gravity</label><input id="flsg" class="inp" type="number" value="1.04" step="0.01" min="0.9" max="1.3"/></div>'
    + '<div><label class="lbl">PG %</label><input id="flpg" class="inp" type="number" value="80" min="0" max="100"/></div>'
    + '<div><label class="lbl">Cost /10ml</label><input id="flcost" class="inp" type="number" value="0" step="0.01"/></div>'
    + '</div>'
    + '<button class="bs" onclick="addFlavor()">+ ADD TO LIBRARY</button>'
    + '</div></div>'
    + '<div class="pb" style="padding:14px 16px">'
    + '<div style="font-family:Orbitron,monospace;font-size:8px;color:var(--dm);letter-spacing:.2em;margin-bottom:10px">QUICK PRESETS</div>'
    + '<div style="display:flex;flex-wrap:wrap;gap:5px">' + presetBtns + '</div>'
    + '</div>'
    + list + '</div>';
}

function loadPreset(i) {
  var p = PRESETS[i];
  var e = ge('flname'); if (e) e.value = p.name;
  e = ge('flbrand'); if (e) e.value = p.brand || '';
  e = ge('flsg'); if (e) e.value = p.sg || 1.04;
  toast('Preset loaded — click ADD');
}
function addFlavor() {
  var name = gv('flname'), brand = gv('flbrand'), sg = gv('flsg') || 1.04, pg = gv('flpg') || 80, cost = gv('flcost') || 0;
  if (!name) { toast('Name required'); return; }
  S.flavors.push({ id: uid(), name: name, brand: brand, sg: parseFloat(sg), pg: parseFloat(pg), vg: 100 - parseFloat(pg), cost: parseFloat(cost) });
  saveData(); toast(name + ' added'); render();
}
function delFl(i) {
  if (!confirm('Delete ' + S.flavors[i].name + '?')) return;
  S.flavors.splice(i, 1); saveData(); render();
}
function rmFl(i) { S.calc.fls.splice(i, 1); render(); }
function addFlToCalc(i) {
  var f = S.flavors[i];
  for (var j = 0; j < S.calc.fls.length; j++) { if (S.calc.fls[j].id === f.id) { toast('Already in mix'); return; } }
  S.calc.fls.push({ id: f.id, name: f.name, pct: 5, sg: f.sg, cost: f.cost || 0 });
  S.tab = 'calc'; toast(f.name + ' added to mix'); render();
}

// ── RECIPES ──
function saveRecipe() {
  if (!S.res) { toast('Calculate first'); return; }
  var name = prompt('Recipe name:');
  if (!name) return;
  S.recipes.unshift({ id: uid(), name: name, date: new Date().toLocaleDateString(), calc: JSON.parse(JSON.stringify(S.calc)), res: JSON.parse(JSON.stringify(S.res)) });
  saveData(); toast('Saved: ' + name); render();
}
function delRec(i) {
  if (!confirm('Delete?')) return;
  S.recipes.splice(i, 1); saveData(); toast('Deleted'); render();
}
function loadRec(i) {
  var r = S.recipes[i];
  S.calc = JSON.parse(JSON.stringify(r.calc));
  S.res = JSON.parse(JSON.stringify(r.res));
  S.tab = 'calc'; toast('Loaded: ' + r.name); render();
}

function rRecipes() {
  if (S.recipes.length === 0) {
    return '<div class="sec">'
      + '<div class="sh"><div><div class="st">RECIPES</div><div class="ss">Your saved formulas</div></div></div>'
      + '<div class="pb" style="padding:50px 20px;text-align:center;color:var(--dm)">'
      + '<div style="font-size:44px;margin-bottom:12px">&#128230;</div>'
      + '<div style="font-family:Orbitron,monospace;font-size:11px">NO RECIPES YET</div>'
      + '<div style="font-size:12px;margin-top:7px">Build a mix and save it</div>'
      + '<button class="bs" style="margin-top:16px" onclick="setTab(\'calc\')">OPEN MIXER</button>'
      + '</div></div>';
  }
  var cards = '';
  for (var i = 0; i < S.recipes.length; i++) {
    var r = S.recipes[i];
    var tags = '<span class="bdg bc_">' + (r.res ? r.res.tv : '?') + 'ml</span>';
    if (r.res && r.res.nic > 0) tags += ' <span class="bdg bgr">' + r.res.nic + 'mg</span>';
    else tags += ' <span class="bdg bgr">0 NIC</span>';
    if (r.calc && r.calc.useSw) tags += ' <span class="bdg" style="background:rgba(155,89,255,.1);color:var(--pu);border:1px solid rgba(155,89,255,.2)">' + h(r.calc.swType) + '</span>';
    if (r.calc && r.calc.useCool) tags += ' <span class="bdg bc_">&#10052;</span>';
    var flTags = '';
    if (r.calc && r.calc.fls) {
      for (var j = 0; j < r.calc.fls.length; j++) {
        var f = r.calc.fls[j];
        flTags += '<span style="font-size:9px;background:rgba(255,185,56,.07);border:1px solid rgba(255,185,56,.15);border-radius:10px;padding:2px 7px;color:var(--g)">' + h(f.name) + ' ' + f.pct + '%</span>';
      }
    }
    cards += '<div class="rc" onclick="loadRec(' + i + ')" style="margin-bottom:8px">'
      + '<div style="display:flex;align-items:flex-start;gap:10px">'
      + '<div style="flex:1;min-width:0">'
      + '<div style="font-family:Orbitron,monospace;font-size:12px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + h(r.name) + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:7px">' + tags + '</div>'
      + (flTags ? '<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:7px">' + flTags + '</div>' : '')
      + '<div style="font-size:10px;color:var(--dm);margin-top:6px">' + r.date + '</div>'
      + '</div>'
      + '<div style="display:flex;flex-direction:column;gap:5px" onclick="event.stopPropagation()">'
      + '<button class="bs" style="padding:7px 12px;font-size:8px" onclick="event.stopPropagation();loadRec(' + i + ')">LOAD</button>'
      + '<button class="bdel" onclick="event.stopPropagation();delRec(' + i + ')">&#128465;</button>'
      + '</div></div></div>';
  }
  return '<div class="sec">'
    + '<div class="sh"><div><div class="st">RECIPES</div><div class="ss">' + S.recipes.length + ' saved</div></div>'
    + '<span class="bdg bg2">' + S.recipes.length + '</span></div>'
    + cards + '</div>';
}

// ── STEEPING ──
var SPROFILES = [
  { name: 'Fruity / Tropical', icon: '&#127827;', days: 3, col: '#FF4466', tip: 'Shake & vape. Short steep keeps fruit fresh.' },
  { name: 'Mint / Menthol', icon: '&#10052;', days: 1, col: '#00E5FF', tip: 'Ready in 12-24h. Longer not needed.' },
  { name: 'Bakery / Cake', icon: '&#127874;', days: 7, col: '#FFB938', tip: '1 week brings out bakery complexity.' },
  { name: 'Cream / Custard', icon: '&#127846;', days: 14, col: '#E8C96A', tip: '2 weeks minimum — creams bloom slowly.' },
  { name: 'Complex Blend', icon: '&#129516;', days: 14, col: '#9B59FF', tip: 'Multi-layer mixes need time to harmonize.' },
  { name: 'Tobacco', icon: '&#128684;', days: 21, col: '#86EFAC', tip: '3 weeks for authentic tobacco depth.' }
];

function rSteep() {
  var st = S.steep;
  var prof = SPROFILES[st.prof];
  var pct = Math.min(100, Math.round((st.el / prof.days) * 100));

  var profCards = '';
  for (var i = 0; i < SPROFILES.length; i++) {
    var p = SPROFILES[i];
    profCards += '<div class="sp ' + (st.prof === i ? 'on' : '') + '" onclick="selectProf(' + i + ')">'
      + '<span style="font-size:20px">' + p.icon + '</span>'
      + '<div><div style="font-size:12px;font-weight:600;color:' + p.col + '">' + p.name + '</div>'
      + '<div style="font-family:Orbitron,monospace;font-size:9px;color:var(--dm);margin-top:2px">' + p.days + 'd</div></div>'
      + '</div>';
  }

  var dots = '';
  for (var i = 0; i < prof.days; i++) {
    var cls = 'dd' + (i < st.el ? ' done' : '') + (i === st.el ? ' today' : '');
    dots += '<div class="' + cls + '" onclick="S.steep.el=' + (i + 1) + ';render()">'
      + '<div class="d"' + (i === st.el ? ' style="border-color:var(--g)"' : '') + '></div>'
      + (i + 1) + '</div>';
  }

  var stats = '';
  var sd = [['ELAPSED', st.el], ['REMAIN', Math.max(0, prof.days - st.el)], ['TOTAL', prof.days]];
  for (var i = 0; i < sd.length; i++) {
    stats += '<div style="background:var(--surf);border:1px solid rgba(255,255,255,.06);border-radius:var(--r);padding:12px 6px;text-align:center">'
      + '<div style="font-family:Orbitron,monospace;font-size:20px;font-weight:800;color:' + prof.col + '">' + sd[i][1] + '</div>'
      + '<div style="font-size:8px;color:var(--dm);letter-spacing:.1em;margin-top:2px">' + sd[i][0] + '</div></div>';
  }

  var tips = [
    ['&#127777;', 'WARM STEEP', '40C water bath 15min/day'],
    ['&#128260;', 'STREATHING', 'Remove cap, shake, blow air in'],
    ['&#11044;', 'DARK STORAGE', 'UV degrades flavor molecules'],
    ['&#129514;', 'ULTRASONIC', 'Jewelry cleaner = days of steep in 2h']
  ];
  var tipHtml = '';
  for (var i = 0; i < tips.length; i++) {
    var t = tips[i];
    tipHtml += '<div style="display:flex;gap:10px;align-items:flex-start">'
      + '<span style="font-size:17px;flex-shrink:0">' + t[0] + '</span>'
      + '<div><div style="font-family:Orbitron,monospace;font-size:9px;font-weight:700;color:var(--c)">' + t[1] + '</div>'
      + '<div style="font-size:11px;color:var(--dm);margin-top:2px">' + t[2] + '</div></div></div>';
  }

  return '<div class="sec">'
    + '<div class="sh"><div><div class="st">STEEPING</div><div class="ss">Patience is the secret ingredient</div></div></div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:14px">' + profCards + '</div>'
    + '<div class="pb" style="border-color:' + prof.col + '44">'
    + '<div class="ph"><div class="pit">'
    + '<div class="pi" style="background:' + prof.col + '18;border:1px solid ' + prof.col + '40;font-size:18px">' + prof.icon + '</div>'
    + '<div><div class="pn" style="color:' + prof.col + '">' + prof.name.toUpperCase() + '</div>'
    + '<div class="ps">' + prof.tip + '</div></div>'
    + '</div></div>'
    + '<div class="pbody">'
    + '<div class="g3" style="margin-bottom:14px">' + stats + '</div>'
    + '<div style="display:flex;justify-content:space-between;margin-bottom:7px">'
    + '<span class="lbl">PROGRESS</span>'
    + '<span style="font-family:Orbitron,monospace;font-size:11px;font-weight:700;color:' + prof.col + '">' + pct + '%</span>'
    + '</div>'
    + '<div class="baro" style="height:7px;margin-bottom:14px">'
    + '<div class="bari" style="width:' + pct + '%;background:linear-gradient(90deg,' + prof.col + '88,' + prof.col + ');box-shadow:0 0 8px ' + prof.col + '66"></div>'
    + '</div>'
    + '<div class="dds">' + dots + '</div>'
    + '<div class="divl"></div>'
    + '<div style="display:flex;gap:7px">'
    + '<button class="bgh" style="flex:1;padding:12px 6px;font-size:8px" onclick="steepAdj(-1)">- DAY</button>'
    + '<button class="bgh" style="flex:1;padding:12px 6px;font-size:8px" onclick="steepAdj(1)">+ DAY</button>'
    + '<button class="bgh" style="flex:1;padding:12px 6px;font-size:8px" onclick="S.steep.el=0;render()">RESET</button>'
    + '<button class="bg_" style="flex:1;padding:12px 6px;font-size:8px" onclick="S.steep.el=' + prof.days + ';render()">DONE!</button>'
    + '</div>'
    + (pct >= 100 ? '<div style="margin-top:12px;padding:12px;background:rgba(0,229,160,.07);border:1px solid rgba(0,229,160,.2);border-radius:var(--r);text-align:center">'
      + '<div style="font-family:Orbitron,monospace;font-size:11px;color:var(--gr);font-weight:700">STEEP COMPLETE — Ready to vape!</div></div>' : '')
    + '</div></div>'
    + '<div class="pb" style="padding:14px 16px;margin-top:10px">'
    + '<div style="font-family:Orbitron,monospace;font-size:8px;color:var(--dm);letter-spacing:.2em;margin-bottom:12px">TECHNIQUES</div>'
    + '<div style="display:flex;flex-direction:column;gap:10px">' + tipHtml + '</div>'
    + '</div></div>';
}

function selectProf(i) { S.steep.prof = i; S.steep.el = 0; render(); }
function steepAdj(d) {
  var prof = SPROFILES[S.steep.prof];
  S.steep.el = Math.max(0, Math.min(prof.days, S.steep.el + d));
  render();
}

// ── BOOT ──
loadData();
setTimeout(function () {
  var boot = ge('boot');
  if (boot) boot.classList.add('out');
  render();
}, 1400);
