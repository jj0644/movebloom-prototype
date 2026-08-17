const state = {
  screen: 'home',
  fontScale: 1,
  lang: 'en',
  transcript: '',
  request: { destination: '', dateText: 'Tomorrow', arrival: '10:00 AM' },
  selectedRide: 'senior-shuttle',
  bookingDone: false,
};

const copy = {
  en: {
    hello: 'Good morning, Anna',
    hero: 'Where would you like to go?',
    subtitle: 'You can speak naturally. MoveBloom will help with the rest.',
    speak: 'Tap and tell me',
    examples: 'For example: “I need to go to the hospital tomorrow at 10.”',
    quick: 'Quick destinations',
    hospital: 'Hospital', grocery: 'Grocery', friends: 'Meet friends', center: 'Senior center',
    family: 'Family booking', activity: 'Places to visit', bloom: 'My Bloom',
  },
  ko: {
    hello: '좋은 아침이에요, Anna님',
    hero: '어디로 가고 싶으세요?',
    subtitle: '편하게 말씀하세요. 나머지는 MoveBloom이 도와드릴게요.',
    speak: '눌러서 말씀하세요',
    examples: '예: “내일 10시에 병원에 가고 싶어요.”',
    quick: '빠른 목적지',
    hospital: '병원', grocery: '장보기', friends: '친구 만나기', center: '시니어 센터',
    family: '가족 대리예약', activity: '갈 만한 곳', bloom: '나의 꽃',
  }
};

function t(key) { return copy[state.lang][key] || key; }
function setScreen(screen) { state.screen = screen; render(); window.scrollTo({top:0, behavior:'smooth'}); }
function changeFont() {
  state.fontScale = state.fontScale >= 1.22 ? 1 : state.fontScale + 0.11;
  document.documentElement.style.setProperty('--font-scale', state.fontScale.toFixed(2));
  render();
}
function toggleLang(){ state.lang = state.lang === 'en' ? 'ko' : 'en'; render(); }

function parseRideRequest(text) {
  const lower = text.toLowerCase();
  let destination = '';
  if (lower.includes('hospital') || lower.includes('병원')) destination = 'Stanford Hospital';
  else if (lower.includes('market') || lower.includes('grocery') || lower.includes('마트') || lower.includes('장')) destination = 'Neighborhood Grocery';
  else if (lower.includes('friend') || lower.includes('친구')) destination = "Friend's home";
  else if (lower.includes('senior') || lower.includes('센터')) destination = 'Senior Center';
  return { destination: destination || text.trim(), dateText: lower.includes('today') || lower.includes('오늘') ? 'Today' : 'Tomorrow', arrival: lower.includes('10') ? '10:00 AM' : '10:30 AM' };
}

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.querySelector('.voice-btn');
  if (!SpeechRecognition) {
    state.transcript = state.lang === 'ko' ? '내일 10시에 병원에 가고 싶어요.' : 'I need to go to the hospital tomorrow at 10.';
    const parsed = parseRideRequest(state.transcript);
    Object.assign(state.request, parsed);
    setTimeout(() => setScreen('conversation'), 300);
    return;
  }
  const rec = new SpeechRecognition();
  rec.lang = state.lang === 'ko' ? 'ko-KR' : 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  if (btn) btn.classList.add('listening');
  rec.onresult = (event) => {
    state.transcript = event.results[0][0].transcript;
    Object.assign(state.request, parseRideRequest(state.transcript));
    setScreen('conversation');
  };
  rec.onerror = () => {
    if (btn) btn.classList.remove('listening');
    alert(state.lang === 'ko' ? '음성을 듣지 못했어요. 다시 시도해주세요.' : 'I could not hear that. Please try again.');
  };
  rec.onend = () => { if (btn) btn.classList.remove('listening'); };
  rec.start();
}

function quickDestination(name) {
  state.transcript = state.lang === 'ko' ? `${name}에 가고 싶어요.` : `I want to go to ${name}.`;
  state.request.destination = name;
  setScreen('conversation');
}

function header() {
  return `<header class="topbar">
    <div class="brand"><div class="logo-badge">🌼</div><span>MoveBloom</span></div>
    <div class="top-actions">
      <button class="icon-btn" aria-label="Change text size" onclick="changeFont()">A+</button>
      <button class="icon-btn" aria-label="Change language" onclick="toggleLang()">${state.lang === 'en' ? 'KR' : 'EN'}</button>
    </div>
  </header>`;
}

function bottomNav() {
  return `<nav class="bottom-nav" aria-label="Main navigation">
    ${navBtn('home','🏠', state.lang==='ko'?'홈':'Home')}
    ${navBtn('family','👨‍👩‍👧', state.lang==='ko'?'가족':'Family')}
    ${navBtn('activities','🌳', state.lang==='ko'?'외출':'Explore')}
    ${navBtn('bloom','🌼', state.lang==='ko'?'꽃':'Bloom')}
  </nav>`;
}
function navBtn(screen, icon, label){ return `<button class="nav-btn ${state.screen===screen?'active':''}" onclick="setScreen('${screen}')"><span>${icon}</span>${label}</button>`; }

function homeScreen() {
  return `<main>
    <section class="hero">
      <div class="eyebrow">${t('hello')}</div>
      <h1>${t('hero')}</h1>
      <p class="muted">${t('subtitle')}</p>
    </section>

    <section class="card voice-card">
      <button class="voice-btn" onclick="startVoice()" aria-label="Start voice request">🎙️</button>
      <div class="voice-label">${t('speak')}</div>
      <p class="voice-help">${t('examples')}</p>
    </section>

    <section class="card soft">
      <div class="status-row"><strong>${state.lang==='ko'?'오늘 상태':'Today'}</strong><span class="status-pill">✓ ${state.lang==='ko'?'서비스 이용 가능':'Service available'}</span></div>
      <p class="muted small">${state.lang==='ko'?'필요하면 가족이나 보호자가 대신 예약할 수도 있어요.':'A family member or caregiver can also book for you anytime.'}</p>
    </section>

    <section class="card">
      <h2>${t('quick')}</h2>
      <div class="quick-grid">
        <button class="quick-btn" onclick="quickDestination('Stanford Hospital')"><span>🏥</span>${t('hospital')}</button>
        <button class="quick-btn" onclick="quickDestination('Neighborhood Grocery')"><span>🛒</span>${t('grocery')}</button>
        <button class="quick-btn" onclick="quickDestination(\"Friend's home\")"><span>☕</span>${t('friends')}</button>
        <button class="quick-btn" onclick="quickDestination('Senior Center')"><span>🏡</span>${t('center')}</button>
      </div>
    </section>
  </main>`;
}

function conversationScreen() {
  return `<main>
    <section class="hero"><div class="eyebrow">AI ASSISTANT</div><h1>${state.lang==='ko'?'제가 도와드릴게요':'I’ll help you book the ride'}</h1></section>
    <div class="conversation">
      <div class="bubble user">${state.transcript || 'I need to go to the hospital tomorrow at 10.'}</div>
      <div class="bubble ai">${state.lang==='ko' ? `좋아요. 목적지는 <strong>${state.request.destination || '병원'}</strong>이군요. 몇 시까지 도착하면 될까요?` : `Of course. I found <strong>${state.request.destination || 'the hospital'}</strong>. What time would you like to arrive?`}</div>
    </div>
    <section class="card">
      <label><strong>${state.lang==='ko'?'도착 시간':'Arrival time'}</strong></label>
      <div class="choice-list">
        <button class="choice selected" onclick="state.request.arrival='10:00 AM'; render()"><strong>10:00 AM</strong>${state.lang==='ko'?'추천 출발 9:25 AM':'Recommended departure 9:25 AM'}</button>
        <button class="choice" onclick="state.request.arrival='10:30 AM'; render()"><strong>10:30 AM</strong>${state.lang==='ko'?'추천 출발 9:55 AM':'Recommended departure 9:55 AM'}</button>
      </div>
      <button class="primary-btn" onclick="setScreen('rides')">${state.lang==='ko'?'이동 수단 보기':'Show ride options'}</button>
      <button class="secondary-btn" onclick="setScreen('home')">${state.lang==='ko'?'처음으로':'Back home'}</button>
    </section>
    <div class="notice">🤖 ${state.lang==='ko'?'데모에서는 AI가 음성에서 목적지와 시간을 이해한 것처럼 동작합니다. 실제 서비스에서는 지도와 교통사업자 API를 연결할 수 있습니다.':'In this demo, AI interprets the destination and time. A production version can connect to maps and transportation-provider APIs.'}</div>
  </main>`;
}

function ridesScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">${state.lang==='ko'?'추천 이동':'RECOMMENDED RIDES'}</div><h1>${state.lang==='ko'?'가장 편한 이동을 골라주세요':'Choose the most comfortable option'}</h1><p class="muted">${state.request.destination} · ${state.request.arrival}</p></section>

    <article class="ride-card recommended">
      <div class="ride-title"><div><span class="status-pill">★ ${state.lang==='ko'?'추천':'Recommended'}</span><h2>Senior Shuttle</h2></div><div class="price">$5</div></div>
      <p class="muted">${state.lang==='ko'?'약 25분 · 집 앞에서 병원 입구까지':'About 25 min · Door-to-door'}</p>
      <div class="badges"><span class="badge">🚪 Door-to-door</span><span class="badge">👴 Senior trained</span><span class="badge">♿ Accessible</span></div>
      <button class="primary-btn" onclick="state.selectedRide='senior-shuttle'; setScreen('confirm')">${state.lang==='ko'?'이 옵션 선택':'Choose this ride'}</button>
    </article>

    <article class="ride-card">
      <div class="ride-title"><div><h2>Partner Taxi</h2></div><div class="price">$9</div></div>
      <p class="muted">${state.lang==='ko'?'약 18분 · 가장 빠른 옵션':'About 18 min · Fastest option'}</p>
      <div class="badges"><span class="badge">🪪 Driver verified</span><span class="badge">📍 Family sharing</span></div>
      <button class="secondary-btn" onclick="state.selectedRide='taxi'; setScreen('confirm')">${state.lang==='ko'?'택시 선택':'Choose taxi'}</button>
    </article>
  </main>`;
}

function confirmScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">${state.lang==='ko'?'예약 확인':'CONFIRM'}</div><h1>${state.lang==='ko'?'이대로 예약할까요?':'Does this look right?'}</h1></section>
    <section class="card">
      <div class="status-row"><strong>${state.lang==='ko'?'목적지':'Destination'}</strong><span>${state.request.destination}</span></div>
      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
      <div class="status-row"><strong>${state.lang==='ko'?'도착':'Arrival'}</strong><span>${state.request.arrival}</span></div>
      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
      <div class="status-row"><strong>${state.lang==='ko'?'이동수단':'Ride'}</strong><span>${state.selectedRide==='taxi'?'Partner Taxi':'Senior Shuttle'}</span></div>
      <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
      <div class="status-row"><strong>${state.lang==='ko'?'예상 부담금':'Estimated cost'}</strong><span class="price">${state.selectedRide==='taxi'?'$9':'$5'}</span></div>
      <button class="primary-btn" onclick="state.bookingDone=true; setScreen('booked')">${state.lang==='ko'?'네, 예약해주세요':'Yes, book my ride'}</button>
      <button class="secondary-btn" onclick="setScreen('rides')">${state.lang==='ko'?'다시 선택':'Change option'}</button>
    </section>
    <section class="card soft">
      <strong>👨‍👩‍👧 ${state.lang==='ko'?'가족 공유':'Family sharing'}</strong>
      <p class="muted small">${state.lang==='ko'?'예약과 탑승 상태를 가족에게 자동으로 알려드려요.':'Your family can automatically receive booking and ride updates.'}</p>
    </section>
  </main>`;
}

function bookedScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">✓ ${state.lang==='ko'?'예약 완료':'BOOKED'}</div><h1>${state.lang==='ko'?'걱정하지 마세요. 준비됐어요!':'You’re all set!'}</h1><p class="muted">${state.lang==='ko'?'출발 15분 전에 다시 알려드릴게요.':'We’ll remind you 15 minutes before departure.'}</p></section>
    <section class="card">
      <div class="driver"><div class="avatar">👨‍✈️</div><div><strong>Daniel · ${state.lang==='ko'?'확인된 기사':'Verified driver'}</strong><div class="muted small">Toyota Sienna · MB-284</div></div></div>
      <div class="badges"><span class="badge">⭐ 4.9</span><span class="badge">👴 Senior trained</span><span class="badge">☎️ Call support</span></div>
      <button class="secondary-btn" onclick="alert('${state.lang==='ko'?'가족에게 이동 정보가 공유되었습니다.':'Trip details shared with your family.'}')">📍 ${state.lang==='ko'?'가족에게 이동 공유':'Share trip with family'}</button>
      <button class="danger-btn" onclick="alert('${state.lang==='ko'?'데모: 지원센터 연결 화면입니다.':'Demo: connecting to support.'}')">☎️ ${state.lang==='ko'?'도움이 필요해요':'I need help'}</button>
    </section>
    <section class="card soft"><strong>🌼 ${state.lang==='ko'?'오늘의 Bloom':'Today’s Bloom'}</strong><p class="muted">${state.lang==='ko'?'이번 외출이 완료되면 꽃이 한 단계 더 피어요.':'Complete this outing and your flower will bloom a little more.'}</p></section>
    <button class="primary-btn" style="width:calc(100% - 36px);margin:18px" onclick="setScreen('home')">${state.lang==='ko'?'홈으로':'Back to home'}</button>
  </main>`;
}

function familyScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">${state.lang==='ko'?'보호자 모드':'CAREGIVER MODE'}</div><h1>${state.lang==='ko'?'가족을 대신해 예약하세요':'Book a ride for your family'}</h1><p class="muted">${state.lang==='ko'?'간단하게 이동을 예약하고 상태를 확인할 수 있어요.':'Book and check ride status in a few steps.'}</p></section>
    <section class="card">
      <label><strong>${state.lang==='ko'?'누구를 위한 예약인가요?':'Who are you booking for?'}</strong></label>
      <button class="choice selected" style="width:100%;margin-top:10px"><strong>👵 Anna Kim</strong>${state.lang==='ko'?'어머니 · 기본 프로필':'Mother · Default profile'}</button>
      <label style="display:block;margin-top:16px"><strong>${state.lang==='ko'?'목적지':'Destination'}</strong></label>
      <input class="big-input" value="Stanford Hospital" />
      <button class="primary-btn" onclick="state.transcript='Caregiver booking for Stanford Hospital'; state.request.destination='Stanford Hospital'; setScreen('rides')">${state.lang==='ko'?'이동 옵션 보기':'Find ride options'}</button>
    </section>
    <section class="card soft"><strong>🔔 ${state.lang==='ko'?'자동 알림':'Automatic updates'}</strong><p class="muted small">${state.lang==='ko'?'예약 완료, 차량 도착, 탑승, 도착 시 알림을 받을 수 있습니다.':'Receive updates when the ride is booked, arriving, picked up, and completed.'}</p></section>
  </main>`;
}

function activitiesScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">${state.lang==='ko'?'오늘의 추천':'TODAY FOR YOU'}</div><h1>${state.lang==='ko'?'가볍게 외출해볼까요?':'Would you like to go out today?'}</h1><p class="muted">${state.lang==='ko'?'가까운 곳부터 편하게 추천해드려요.':'Simple nearby ideas, matched to your comfort.'}</p></section>
    ${activity('🌳', state.lang==='ko'?'조용한 공원 산책':'Quiet park walk', state.lang==='ko'?'약 12분 거리 · 벤치와 화장실 있음':'12 min away · Benches and restroom', 'Neighborhood Park')}
    ${activity('🎨', state.lang==='ko'?'시니어 미술 프로그램':'Senior art program', state.lang==='ko'?'오후 2시 · 시니어 센터':'2:00 PM · Senior Center', 'Senior Center')}
    ${activity('☕', state.lang==='ko'?'친구와 카페':'Coffee with a friend', state.lang==='ko'?'휠체어 출입 가능':'Wheelchair accessible', 'Community Cafe')}
  </main>`;
}
function activity(icon,title,desc,dest){ return `<section class="card"><div style="font-size:2.3em">${icon}</div><h2 style="margin-top:8px">${title}</h2><p class="muted">${desc}</p><button class="secondary-btn" onclick="quickDestination('${dest}')">${state.lang==='ko'?'여기로 가기':'Plan a ride'}</button></section>`; }

function bloomScreen(){
  return `<main>
    <section class="hero"><div class="eyebrow">MY BLOOM</div><h1>${state.lang==='ko'?'외출할수록 꽃이 피어요':'Every outing helps your flower bloom'}</h1></section>
    <section class="card progress-wrap"><div class="flower">🌼</div><h2>${state.lang==='ko'?'이번 주 4번 외출했어요':'4 outings this week'}</h2><div class="progress"><div></div></div><p class="muted small">${state.lang==='ko'?'다음 꽃까지 2번 남았어요':'2 more outings until your next bloom'}</p></section>
    <section class="card"><h2>${state.lang==='ko'?'이번 주 활동':'This week'}</h2><div class="choice-list"><div class="choice"><strong>🏥 Monday</strong>Hospital visit</div><div class="choice"><strong>🛒 Wednesday</strong>Grocery shopping</div><div class="choice"><strong>☕ Friday</strong>Coffee with a friend</div><div class="choice"><strong>🌳 Sunday</strong>Park walk</div></div></section>
  </main>`;
}

function render() {
  let content = '';
  switch(state.screen){
    case 'home': content = homeScreen(); break;
    case 'conversation': content = conversationScreen(); break;
    case 'rides': content = ridesScreen(); break;
    case 'confirm': content = confirmScreen(); break;
    case 'booked': content = bookedScreen(); break;
    case 'family': content = familyScreen(); break;
    case 'activities': content = activitiesScreen(); break;
    case 'bloom': content = bloomScreen(); break;
    default: content = homeScreen();
  }
  document.querySelector('#app').innerHTML = header() + content + bottomNav();
}

window.setScreen = setScreen;
window.changeFont = changeFont;
window.toggleLang = toggleLang;
window.startVoice = startVoice;
window.quickDestination = quickDestination;

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
