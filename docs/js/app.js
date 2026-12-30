// Imposter Who? — party word game. Original implementation.
const $ = (s, el=document) => el.querySelector(s);
const app = $('#app');
const COLORS = [
  {main:'#F5D90A', pale:'#F9EFA8'}, {main:'#00E5E5', pale:'#B8F4F4'},
  {main:'#8B2FE0', pale:'#D9BFF5'}, {main:'#FF7A59', pale:'#FFD3C7'},
  {main:'#3ED97E', pale:'#BDEFD2'}, {main:'#FF4D8D', pale:'#FFC7DA'},
  {main:'#4D7CFE', pale:'#C4D6FF'}, {main:'#FFB020', pale:'#FFE3AE'},
];
const store = {
  get(k, d){ try{ const v = localStorage.getItem('iw_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('iw_'+k, JSON.stringify(v)); }catch(e){} }
};
const APP_VERSION = '1.0.10';
const APP_VERSION_CODE = 11;
const UPDATE_URL = 'https://raw.githubusercontent.com/master2007-star/imposter-who-game/main/version.json';
let S = {
  mode: 'classic',
  players: store.get('players', ['Player 1','Player 2','Player 3']),
  categories: store.get('categories', ['Everyday Objects','Actors','Food & Drinks']).map(c=>({'Famous People':'Actors','Foods & Drinks':'Food & Drinks'}[c]||c)),
  customWords: store.get('customWords', []),
  imposters: 1, timeLimit: false, minutes: 3, hint: true,
  scores: store.get('scores', {}),
  round: null, view: 'welcome'
};
function save(){ store.set('players', S.players); store.set('categories', S.categories);
  store.set('customWords', S.customWords); store.set('scores', S.scores); }
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function shuffle(a){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function wordPool(){
  let pool = [];
  CATEGORIES.forEach(c => { if(S.categories.includes(c.name)) c.words.forEach(w => pool.push({...w, cat:c.name})); });
  S.customWords.forEach(w => pool.push({w, h:'your own word', cat:'Custom'}));
  if(!pool.length) CATEGORIES[0].words.forEach(w => pool.push({...w, cat:CATEGORIES[0].name}));
  return pool;
}
function logoBadge(){ return `<div class="logo-badge">IMPOSTER<span>WHO?</span></div>`; }
function title(){ return `<div class="title"><span class="t1">IMPOSTER</span><span class="t2">WHO?</span></div>`; }

/* ---------- Welcome ---------- */
function viewWelcome(){
  S.view='welcome';
  app.innerHTML = `
    <div style="margin-top:26px">${title()}</div>
    <div class="review-card">
      <div class="stars">★★★★★</div>
      <p>"This game is SO funny! My friends and I literally cannot stop playing it. We played for hours last weekend and I was crying from laughing so hard 😭"</p>
      <p><b>- Jess</b></p>
    </div>
    <div class="dots"><i class="on"></i><i></i><i></i><i></i><i></i></div>
    <div class="laurel">
      <div class="small">🌿 #1 Imposter Party Game 🌿</div>
      <div class="big">600+ Words</div>
      <div class="sub">15 Categories • Everything Free</div>
    </div>
    <div class="sticky-bottom"><div class="inner">
      <button class="big-btn" onclick="welcomeDone()">LET'S GO!</button>
    </div></div>`;
}

function welcomeDone(){ store.set('welcomed', 1); viewHome(); }

/* ---------- Home / Setup ---------- */
function viewHome(){
  S.view='home'; save();
  const catChips = S.categories.slice(0,3).map(n=>{
    const c = CATEGORIES.find(x=>x.name===n); return `<span class="chip">${c?c.emoji:'⭐'} ${esc(n)}</span>`;
  }).join('') + (S.customWords.length?`<span class="chip">⭐ Custom (${S.customWords.length})</span>`:'');
  app.innerHTML = `
    <div class="topbar">
      <button class="icon-btn" onclick="showHowTo()" aria-label="How to play">?</button>
      ${title()}
      <button class="icon-btn" onclick="viewSettings()" aria-label="Settings">⚙️</button>
    </div>
    <section class="card">
      <div class="card-label">🎮 GAME MODE</div>
      <div class="mode-row">
        <button class="mode-btn ${S.mode==='classic'?'active':''}" onclick="setMode('classic')">👥 Classic</button>
        <button class="mode-btn ${S.mode==='online'?'active':''}" onclick="setMode('online')">🌐 Online</button>
      </div>
      <p class="desc"><b>Classic:</b> Gather in the same room and pass the device between players.</p>
      <p class="desc"><b>Online:</b> Play in your group chat (WhatsApp, iMessage, etc.) with a room code.</p>
    </section>
    <section class="card" onclick="editPlayers()">
      <div class="card-label">✋ PLAYERS <span class="chev">›</span></div>
      <div class="chips">${S.players.map(p=>`<span class="chip">✎ ${esc(p)}</span>`).join('')}</div>
    </section>
    <section class="card" onclick="editCategories()">
      <div class="card-label">🐔 CATEGORIES <span class="chev">›</span></div>
      <div class="chips">${catChips || '<span class="chip">Tap to choose</span>'}</div>
    </section>
    <section class="card">
      <div class="row-between">
        <div><div class="card-label">🥷 IMPOSTERS</div>
        <p class="desc">${S.imposters} Imposter${S.imposters>1?'s':''}</p></div>
        <div class="stepper">
          <button onclick="setImposters(-1)">−</button><span class="val">${S.imposters}</span>
          <button onclick="setImposters(1)">+</button>
        </div>
      </div>
    </section>
    <section class="card">
      <div class="row-between">
        <div><div class="card-label">⏰ TIME LIMIT</div>
        <p class="desc">${S.timeLimit ? S.minutes+' minutes discussion' : 'Disabled'}</p></div>
        <button class="toggle ${S.timeLimit?'on':''}" onclick="toggleTime()" aria-label="Time limit"></button>
      </div>
      ${S.timeLimit?`<div class="row-between" style="margin-top:16px"><span class="muted">Minutes</span>
        <div class="stepper"><button onclick="setMinutes(-1)">−</button><span class="val">${S.minutes}</span>
        <button onclick="setMinutes(1)">+</button></div></div>`:''}
    </section>
    <section class="card">
      <div class="row-between">
        <div><div class="card-label">💡 IMPOSTER HINT</div>
        <p class="desc">Give imposters a hint about the word to help them blend in better.</p></div>
        <button class="toggle ${S.hint?'on':''}" onclick="toggleHint()" aria-label="Imposter hint"></button>
      </div>
    </section>
    ${Object.keys(S.scores).length?`<section class="card"><div class="card-label">🏆 SCOREBOARD</div>
      ${Object.entries(S.scores).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="score-row"><span>${esc(n)}</span><span>${v} pts</span></div>`).join('')}
      <button class="link-btn" onclick="resetScores()">Reset scores</button></section>`:''}
    <div class="sticky-bottom"><div class="inner">
      <button class="big-btn" onclick="startGame()">▶&nbsp; START GAME</button>
    </div></div>`;
}
function setMode(m){ S.mode=m; viewHome(); }
function setImposters(d){ S.imposters=Math.max(1,Math.min(S.players.length-2,S.imposters+d)); viewHome(); }
function setMinutes(d){ S.minutes=Math.max(1,Math.min(15,S.minutes+d)); viewHome(); }
function toggleTime(){ S.timeLimit=!S.timeLimit; viewHome(); }
function toggleHint(){ S.hint=!S.hint; viewHome(); }
function resetScores(){ S.scores={}; save(); viewHome(); }

/* ---------- Sheets ---------- */
function openSheet(html, dark){
  $('#sheet-root').innerHTML = `<div class="sheet-backdrop" onclick="if(event.target===this)closeSheet()">
    <div class="sheet ${dark?'dark':''}">${html}</div></div>`;
}
function closeSheet(){ $('#sheet-root').innerHTML=''; }
function showHowTo(){
  const steps = [
    'Gather 3–15 friends and pass the phone around.',
    'Each player holds the card to see the secret word — except the imposter, who will see "Imposter".',
    'One by one, players say a word related to the secret word.',
    'The imposter must fake it and try to blend in without knowing the word.',
    'Keep giving clues and talking until someone thinks they\'ve figured it out.',
    'When you\'re ready, vote for who you think the imposter is — then reveal the truth!'
  ];
  openSheet(`<div class="sheet-head"><h2>How to Play</h2><button class="icon-btn" style="color:#fff" onclick="closeSheet()">✕</button></div>
    ${steps.map((s,i)=>`<div class="step"><span class="num">${i+1}</span><span>${s}</span></div>`).join('')}
    <p class="muted" style="margin-top:28px;font-style:italic">* Record the chaos! Share your funniest rounds on social media and tag your friends.</p>`, true);
}
function editPlayers(){
  openSheet(`<div class="sheet-head"><h2>Players</h2><button class="icon-btn" onclick="closeSheet();viewHome()">✕</button></div>
    <p class="muted">3 to 15 players. Tap a name to edit it.</p>
    <div id="player-list">${S.players.map((p,i)=>`
      <div class="player-edit">
        <input class="text-input" value="${esc(p)}" maxlength="20" onchange="renamePlayer(${i},this.value)">
        <button class="del" onclick="removePlayer(${i})">✕</button>
      </div>`).join('')}</div>
    <button class="big-btn" style="margin-top:22px" onclick="addPlayer()">+ Add Player</button>`);
}
function renamePlayer(i,v){ S.players[i]=v.trim()||('Player '+(i+1)); save(); }
function addPlayer(){ if(S.players.length>=15) return; S.players.push('Player '+(S.players.length+1)); save(); editPlayers(); }
function removePlayer(i){ if(S.players.length<=3) return; S.players.splice(i,1); save(); editPlayers(); }
function editCategories(){
  openSheet(`<div class="sheet-head"><h2>Categories</h2><button class="icon-btn" onclick="closeSheet();viewHome()">✕</button></div>
    <p class="muted">All categories are free. Pick as many as you like.</p>
    <div class="chips">${CATEGORIES.map(c=>`
      <button class="chip ${S.categories.includes(c.name)?'sel':''}" onclick="toggleCategory('${c.name.replace(/'/g,"\\'")}')">
        ${c.emoji} ${esc(c.name)} <small>(${c.words.length})</small></button>`).join('')}</div>
    <h3 style="margin-top:28px">⭐ Your Custom Words</h3>
    <p class="muted">One word per line. They join the word pool for free.</p>
    <textarea id="custom-words" class="text-input" rows="5" placeholder="e.g. Momos&#10;School Bus&#10;Cricket Bat">${esc(S.customWords.join('\n'))}</textarea>
    <button class="big-btn" style="margin-top:18px" onclick="saveCustomWords()">Save Custom Words</button>`);
}
function toggleCategory(n){
  S.categories = S.categories.includes(n) ? S.categories.filter(x=>x!==n) : [...S.categories,n];
  save(); editCategories();
}
function saveCustomWords(){
  S.customWords = $('#custom-words').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,200);
  save(); closeSheet(); viewHome();
}

/* ---------- Settings ---------- */
function viewSettings(){
  S.view='settings';
  app.innerHTML = `
    <div class="row-between" style="justify-content:flex-start;gap:22px">
      <button class="icon-btn" style="color:#111" onclick="viewHome()">←</button>
      <h1 style="margin:0;font-size:1.85rem">Settings</h1>
    </div>
    <div class="list-group">
      <button class="list-row" onclick="alert('English is the only language right now.')">Change Language <span>›</span></button>
      <button class="list-row" onclick="shareGame()">Share with Friends <span>›</span></button>
    </div>
    <div class="list-group">
      <button class="list-row" onclick="checkForUpdates(true)">Check for Updates <span>›</span></button>
      <button class="list-row" onclick="showAbout()">About This Game <span>›</span></button>
      <button class="list-row" onclick="resetScores();viewSettings()">Reset Scores <span>›</span></button>
    </div>
    <p class="muted center" style="margin-top:44px">Imposter Who? — free party game<br>Every category, hint and mode is unlocked.<br>v${APP_VERSION}</p>`;
}
function shareGame(){
  const text = 'Play Imposter Who? with me — the free party word game!';
  if(navigator.share) navigator.share({title:'Imposter Who?', text}).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>alert('Copied! Paste it in your group chat.'));
}
function showAbout(){
  openSheet(`<div class="sheet-head"><h2>About</h2><button class="icon-btn" onclick="closeSheet()">✕</button></div>
  <p class="desc">A free party game for 3–15 friends. Everyone sees the same secret word — except the imposter. Give clues, bluff, vote and catch the liar. All 15 categories, 600+ words, multiple imposters, hints, custom words and online room codes are free forever.</p>`);
}

/* ---------- In-app updates ---------- */
function downloadUpdate(url){
  const btn = document.getElementById('update-btn');
  if(window.AndroidUpdate && window.AndroidUpdate.download){
    if(btn){ btn.disabled = true; btn.textContent = 'Downloading... 0%'; }
    window.AndroidUpdate.download(url);
    return;
  }
  // Web / iOS fallback: open the link.
  try{ const w = window.open(url, '_blank'); if(w) return; }catch(e){}
  window.location.href = url;
}
window.onUpdateProgress = function(pct){
  const btn = document.getElementById('update-btn');
  if(btn) btn.textContent = pct >= 100 ? 'Installing...' : 'Downloading... ' + pct + '%';
};
window.onUpdateError = function(kind){
  const btn = document.getElementById('update-btn');
  if(btn){ btn.disabled = false; btn.textContent = 'Download Update'; }
  if(kind === 'permission') alert('Allow "Install unknown apps" for Imposter Who?, then tap Download Update again.');
  else alert('Download failed. Check your internet and try again.');
};
async function checkForUpdates(manual){
  if(location.protocol.startsWith('http') && !window.AndroidUpdate){ if(manual) alert('You are playing the web version — it is always up to date.'); return; }
  try{
    const res = await fetch(UPDATE_URL + '?t=' + Date.now(), {cache:'no-store'});
    if(!res.ok) throw new Error('bad response');
    const info = await res.json();
    if(info.versionCode > APP_VERSION_CODE){
      const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const url = isIOS ? (info.iosUrl || info.apkUrl) : info.apkUrl;
      openSheet(`<div class="sheet-head"><h2>Update Available</h2><button class="icon-btn" onclick="closeSheet()">✕</button></div>
        <p class="desc">A new version <b>v${esc(info.version || '')}</b> is ready. You are on v${APP_VERSION}.</p>
        ${info.notes ? `<p class="muted">${esc(info.notes)}</p>` : ''}
        <button class="big-btn" id="update-btn" style="margin-top:18px" onclick="downloadUpdate('${esc(url)}')">Download Update</button>
        <p class="muted center" style="margin-top:14px">${isIOS ? 'Download the IPA and install it with SideStore.' : 'The update downloads inside the app and installs from here.'}</p>
        <button class="black-btn" style="margin-top:10px" onclick="closeSheet()">Later</button>`);
    } else if(manual){
      alert('You are on the latest version (v' + APP_VERSION + ').');
    }
  }catch(e){
    if(manual) alert('Could not check for updates. Check your internet and try again.');
  }
}

/* ---------- Classic round ---------- */
function startGame(){
  if(S.players.length<3){ alert('Add at least 3 players.'); return; }
  if(S.mode==='online') return viewOnline();
  const pool = wordPool();
  const pick = pool[Math.floor(Math.random()*pool.length)];
  const impCount = Math.min(S.imposters, S.players.length-2);
  const impIdx = shuffle(S.players.map((_,i)=>i)).slice(0,impCount);
  S.round = { word:pick.w, hint:pick.h, cat:pick.cat, impIdx, idx:0,
              starter: Math.floor(Math.random()*S.players.length), votes:{}, voter:0 };
  viewReveal();
}
function viewReveal(){
  const r = S.round, i = r.idx, name = S.players[i], col = COLORS[i%COLORS.length];
  const isImp = r.impIdx.includes(i);
  const last = i === S.players.length-1;
  app.innerHTML = `
    <div class="reveal-wrap" style="position:relative">
      ${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button>
      <div class="flip-scene">
        <div class="flip-card" id="flip-card">
          <div class="flip-face" style="background:${col.main}">
            <div class="sunburst"></div>
            <div class="player-name">${esc(name)}</div>
            <p class="card-note">Do not tell the word to other players.</p>
            <div class="hold-area">
              <svg width="86" height="70" viewBox="0 0 86 70" fill="none" stroke="#141414" stroke-width="3.4" stroke-linecap="round">
                <path d="M30 34V16a6 6 0 0 1 12 0v12"/><path d="M42 28V12a6 6 0 0 1 12 0v16"/>
                <path d="M54 28a6 6 0 0 1 12 2l4 14c2 10-6 20-18 20S30 56 24 46l-6-11c-2-4 4-8 8-4l4 4"/>
                <path d="M18 12a14 14 0 0 1 10 22" opacity=".7"/><path d="M10 6a22 22 0 0 1 14 34" opacity=".45"/>
              </svg>
              <div class="hold-label">HOLD TO REVEAL</div>
            </div>
          </div>
          <div class="flip-face flip-back" style="background:${col.pale}">
            <div class="player-name">${esc(name)}</div>
            <div class="word-box">
              ${isImp
                ? `<div class="imposter-text">YOU ARE THE IMPOSTER!</div>${S.hint?`<div class="hint">Hint: ${esc(r.hint)}</div>`:''}`
                : `<div class="word">${esc(r.word)}</div><div class="hint">${esc(r.cat)}</div>`}
            </div>
            <div class="release-note">Release to hide</div>
          </div>
        </div>
      </div>
      <button class="black-btn" id="next-btn" disabled onclick="nextPlayer()">▶❘&nbsp; ${last?'START GAME':'NEXT PLAYER'}</button>
    </div>`;
  bindFlip();
}
function bindFlip(){
  const card = $('#flip-card'); if(!card) return;
  let angle=0, vel=0, target=0, raf=null, seen=false, lastT=0;
  function step(t){
    const dt = Math.min(32, t-(lastT||t)); lastT=t;
    // spring physics — transform only, GPU friendly
    const k=0.028, damp=0.82;
    vel += (target-angle)*k*(dt/16.7); vel*=Math.pow(damp,dt/16.7); angle+=vel*(dt/16.7);
    if(Math.abs(target-angle)<0.05 && Math.abs(vel)<0.05){ angle=target; vel=0; }
    card.style.transform = `rotateY(${angle}deg)`;
    if(angle!==target || vel!==0) raf=requestAnimationFrame(step); else raf=null;
  }
  function go(t){ target=t; if(!raf){ lastT=0; raf=requestAnimationFrame(step);} }
  const down = e => { e.preventDefault(); go(180);
    if(!seen){ seen=true; setTimeout(()=>{ const b=$('#next-btn'); if(b)b.disabled=false; }, 450); } };
  const up = () => go(0);
  card.addEventListener('pointerdown', down);
  card.addEventListener('pointerup', up);
  card.addEventListener('pointerleave', up);
  card.addEventListener('pointercancel', up);
  card.addEventListener('contextmenu', e=>e.preventDefault());
}
function nextPlayer(){
  const r=S.round;
  if(r.idx < S.players.length-1){ r.idx++; viewReveal(); }
  else viewStarted();
}
function viewStarted(){
  const r=S.round;
  app.innerHTML = `
    <div class="reveal-wrap" style="position:relative">
      ${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button>
    </div>
    <h1 class="heading">Game started! Time to talk and catch the imposter.</h1>
    <p class="starter-line"><mark>${esc(S.players[r.starter])}</mark> starts the conversation!</p>
    ${S.timeLimit?`<div class="timer" id="timer">${S.minutes}:00</div>
      <button class="link-btn" id="timer-btn" onclick="toggleTimer()">Start Timer</button>`:''}
    <button class="white-btn" onclick="viewVote()">VOTE FOR THE IMPOSTER</button>
    <button class="white-btn" onclick="viewResult(false)">REVEAL IMPOSTER &amp; WORD</button>
    <button class="link-btn" onclick="startGame()">New Game</button>`;
  if(S.timeLimit) initTimer();
}
let timerInt=null, timerLeft=0, timerRun=false;
function initTimer(){ timerLeft=S.minutes*60; timerRun=false; clearInterval(timerInt); }
function toggleTimer(){
  const btn=$('#timer-btn');
  if(timerRun){ clearInterval(timerInt); timerRun=false; btn.textContent='Resume Timer'; return; }
  timerRun=true; btn.textContent='Pause Timer';
  timerInt=setInterval(()=>{
    timerLeft--; const el=$('#timer'); if(!el){clearInterval(timerInt);return;}
    el.textContent = Math.floor(timerLeft/60)+':'+String(timerLeft%60).padStart(2,'0');
    if(timerLeft<=0){ clearInterval(timerInt); timerRun=false; el.textContent='0:00';
      if(navigator.vibrate) navigator.vibrate([200,100,200]); btn.textContent='Time Up! Vote Now'; }
  },1000);
}
/* ---------- Voting & result ---------- */
function viewVote(){
  const r=S.round;
  if(r.voter>=S.players.length) return viewResult(true);
  const voter=S.players[r.voter];
  app.innerHTML = `
    <div class="reveal-wrap" style="position:relative">${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button></div>
    <h1 class="heading">${esc(voter)}, who is the imposter?</h1>
    <p class="muted center">Pass the phone. Your vote stays secret.</p>
    <div class="vote-grid">
      ${S.players.map((p,i)=> i===r.voter?'':`<button class="vote-btn" onclick="castVote(${i})">${esc(p)}</button>`).join('')}
    </div>
    <p class="muted center" style="margin-top:22px">Vote ${r.voter+1} of ${S.players.length}</p>`;
}
function castVote(i){ const r=S.round; r.votes[i]=(r.votes[i]||0)+1; r.voter++; viewVote(); }
function viewResult(voted){
  const r=S.round; clearInterval(timerInt);
  const tally = S.players.map((p,i)=>({p,i,v:r.votes[i]||0})).sort((a,b)=>b.v-a.v);
  const top = tally[0];
  const caught = voted && r.impIdx.includes(top.i) && top.v>0;
  if(voted && !r.scored){
    r.scored=true;
    S.players.forEach((p,i)=>{
      const isImp=r.impIdx.includes(i);
      if(caught && !isImp) S.scores[p]=(S.scores[p]||0)+1;
      if(!caught && isImp) S.scores[p]=(S.scores[p]||0)+2;
    });
    save();
  }
  app.innerHTML = `
    <div class="reveal-wrap" style="position:relative">${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button></div>
    <h1 class="heading">${voted ? (caught?'🎉 Imposter caught!':'😈 The imposter escaped!') : 'The truth is out!'}</h1>
    <div class="card center">
      <p class="muted" style="margin:0">The secret word was</p>
      <div style="font-size:clamp(1.8rem,9.5vw,2.6rem);font-weight:900;margin:8px 0">${esc(r.word)}</div>
      <p class="muted" style="margin:0">${esc(r.cat)}</p>
      <p style="font-size:1.3rem;margin:20px 0 0">Imposter${r.impIdx.length>1?'s':''}:
        <b style="color:#E53935">${r.impIdx.map(i=>esc(S.players[i])).join(', ')}</b></p>
    </div>
    ${voted?`<section class="card"><div class="card-label">🗳️ VOTES</div>
      ${tally.map(t=>`<div class="score-row"><span>${esc(t.p)}${r.impIdx.includes(t.i)?' 🥷':''}</span><span>${t.v} vote${t.v===1?'':'s'}</span></div>`).join('')}
    </section>`:''}
    <section class="card"><div class="card-label">🏆 SCOREBOARD</div>
      ${Object.entries(S.scores).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="score-row"><span>${esc(n)}</span><span>${v} pts</span></div>`).join('')||'<p class="muted">No scores yet.</p>'}
    </section>
    <div class="sticky-bottom"><div class="inner">
      <button class="big-btn" onclick="startGame()">▶&nbsp; PLAY AGAIN</button>
      <button class="link-btn" onclick="viewHome()">Back to Home</button>
    </div></div>`;
}

/* ---------- Online room codes (no server needed) ----------
   The room code encodes the word, imposter seats and hint flag.
   Host shares the code in a group chat; each friend enters the
   code + their player number on their own phone to see their card. */
function encodeRoom(){
  const pool=wordPool();
  const pick=pool[Math.floor(Math.random()*pool.length)];
  const catIdx=CATEGORIES.findIndex(c=>c.name===pick.cat);
  const wordIdx=catIdx>=0?CATEGORIES[catIdx].words.findIndex(w=>w.w===pick.w):0;
  const n=S.players.length, impCount=Math.min(S.imposters,n-2);
  const impIdx=shuffle(S.players.map((_,i)=>i)).slice(0,impCount).sort((a,b)=>a-b);
  const custom = catIdx<0;
  const payload=[n,impCount,S.hint?1:0,custom?99:catIdx,custom?S.customWords.indexOf(pick.w):wordIdx,...impIdx].join('-');
  const code=btoa(payload).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_').toUpperCase();
  return {code,pick,impIdx};
}
function decodeRoom(code){
  try{
    const b64=code.trim().toUpperCase().replace(/-/g,'+').replace(/_/g,'/');
    const parts=atob(b64).split('-').map(Number);
    const [n,impCount,hint,catIdx,wordIdx,...impIdx]=parts;
    let pick;
    if(catIdx===99){ const w=S.customWords[wordIdx]; if(!w) return null; pick={w,h:'your own word',cat:'Custom'}; }
    else { const c=CATEGORIES[catIdx]; if(!c||!c.words[wordIdx]) return null; pick={...c.words[wordIdx],cat:c.name}; }
    return {n,impCount,hint:!!hint,pick,impIdx};
  }catch(e){ return null; }
}
function viewOnline(){
  const {code,pick,impIdx}=encodeRoom();
  S.onlineCode=code;
  app.innerHTML=`
    <div class="reveal-wrap" style="position:relative">${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button></div>
    <h1 class="heading">Online Room Ready!</h1>
    <p class="muted center">Share this code in your group chat. Every friend opens the game, taps Online, enters the code and their player number.</p>
    <div class="code-box">${esc(code)}</div>
    <section class="card">
      <div class="card-label">👥 PLAYER NUMBERS</div>
      ${S.players.map((p,i)=>`<div class="score-row"><span>${esc(p)}</span><span>Player ${i+1}</span></div>`).join('')}
    </section>
    <button class="white-btn" onclick="shareCode('${code}')">SHARE CODE</button>
    <button class="white-btn" onclick="viewJoin()">I HAVE A CODE — JOIN</button>
    <button class="link-btn" onclick="viewHome()">Back</button>`;
}
function shareCode(code){
  const text=`Join my Imposter Who? game! Room code: ${code}`;
  if(navigator.share) navigator.share({title:'Imposter Who?',text}).catch(()=>{});
  else if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>alert('Code copied!'));
}
function viewJoin(){
  app.innerHTML=`
    <div class="reveal-wrap" style="position:relative">${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button></div>
    <h1 class="heading">Join Online Game</h1>
    <section class="card">
      <div class="card-label">🔑 ROOM CODE</div>
      <input id="join-code" class="text-input" style="margin-top:14px;text-transform:uppercase" placeholder="Paste the code">
      <div class="card-label" style="margin-top:22px">👤 YOUR PLAYER NUMBER</div>
      <input id="join-num" class="text-input" style="margin-top:14px" type="number" min="1" max="15" placeholder="e.g. 2">
      <p class="muted" id="join-err"></p>
    </section>
    <div class="sticky-bottom"><div class="inner">
      <button class="big-btn" onclick="joinRoom()">SEE MY CARD</button>
    </div></div>`;
}
function joinRoom(){
  const room=decodeRoom($('#join-code').value);
  const num=parseInt($('#join-num').value,10);
  if(!room){ $('#join-err').textContent='That code does not look right. Check it and try again.'; return; }
  if(!num||num<1||num>room.n){ $('#join-err').textContent='Player number must be between 1 and '+room.n+'.'; return; }
  const i=num-1, col=COLORS[i%COLORS.length], isImp=room.impIdx.includes(i);
  app.innerHTML=`
    <div class="reveal-wrap" style="position:relative">${logoBadge()}
      <button class="x-btn" onclick="viewHome()">✕</button>
      <div class="flip-scene"><div class="flip-card" id="flip-card">
        <div class="flip-face" style="background:${col.main}">
          <div class="sunburst"></div>
          <div class="player-name">Player ${num}</div>
          <p class="card-note">Do not tell the word to other players.</p>
          <div class="hold-area"><div class="hold-label">HOLD TO REVEAL</div></div>
        </div>
        <div class="flip-face flip-back" style="background:${col.pale}">
          <div class="player-name">Player ${num}</div>
          <div class="word-box">
            ${isImp?`<div class="imposter-text">YOU ARE THE IMPOSTER!</div>${room.hint?`<div class="hint">Hint: ${esc(room.pick.h)}</div>`:''}`
                   :`<div class="word">${esc(room.pick.w)}</div><div class="hint">${esc(room.pick.cat)}</div>`}
          </div>
          <div class="release-note">Release to hide</div>
        </div>
      </div></div>
      <p class="muted center" style="margin-top:26px">Now talk in your group chat, give clues and vote there.<br>The host reveals the imposter at the end.</p>
      <button class="black-btn" onclick="viewHome()">DONE</button>
    </div>`;
  bindFlip();
}

/* ---------- Boot ---------- */
window.addEventListener('DOMContentLoaded', ()=>{
  if(store.get('welcomed', 0)) viewHome(); else viewWelcome();
  setTimeout(()=>$('#splash').classList.add('hide'), 900);
  setTimeout(()=>checkForUpdates(false), 1600);
});
