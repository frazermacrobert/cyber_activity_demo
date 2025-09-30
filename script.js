// Secure Habits demo — logic
const MAX_HEALTH = 10;

const QUESTIONS = [
  {
    id: 1,
    text: "A client messages your personal WhatsApp with a customer question that includes names and order details. What do you do?",
    options: [
      { label: "Reply and ask them to move to an approved channel (e.g., Teams or work email).", delta: 0, rationale: "Good call. Keep discussions with personal data on approved, recorded channels." },
      { label: "Share a brief summary over WhatsApp and promise to follow up later.", delta: -2, rationale: "Even summaries can leak context and create shadow records. Nudge them to an approved channel instead." },
      { label: "Forward a screenshot—names and all—so you can quickly help.", delta: -5, rationale: "Sharing PII on personal apps is a data protection risk and may breach policy." }
    ]
  },
  {
    id: 2,
    text: "You find a USB stick in the office car park.",
    options: [
      { label: "Plug it into your laptop to see who it belongs to.", delta: -10, rationale: "High risk. Unknown media can deliver malware the moment it’s connected." },
      { label: "Hand it to IT/security following the lost‑property process.", delta: 0, rationale: "Correct. Let SecOps handle unknown devices safely." },
      { label: "Leave it on a shared desk so the owner can spot it.", delta: -3, rationale: "Well‑meant, but it could be picked up and used by anyone—or planted on a machine." }
    ]
  },
  {
    id: 3,
    text: "You receive an urgent invoice email from a real supplier, but the link looks odd.",
    options: [
      { label: "Click the link and sign in to view the invoice.", delta: -10, rationale: "That’s how credential theft happens. Never sign in from suspicious links." },
      { label: "Hover to inspect, then report it via the phishing button/service.", delta: 0, rationale: "Nice work. Report and wait for guidance; don’t interact further." },
      { label: "Forward it to a colleague asking if it’s legit.", delta: -2, rationale: "Forwarding spreads risk and normalizes unsafe handling. Report instead." }
    ]
  },
  {
    id: 4,
    text: "Conference Wi‑Fi requires you to install a mobile device management (MDM) profile to connect.",
    options: [
      { label: "Install the profile so you can get online quickly.", delta: -5, rationale: "Installing unknown profiles can grant deep device access. Avoid it." },
      { label: "Use your phone hotspot or wait for a trusted network/VPN.", delta: 0, rationale: "Good choice. Prefer trusted networks or secured alternatives." },
      { label: "Use the open Wi‑Fi without logging in anywhere sensitive.", delta: -3, rationale: "Open Wi‑Fi is risky; traffic can be intercepted and tampered with." }
    ]
  },
  {
    id: 5,
    text: "Someone tailgates behind you at the building turnstiles.",
    options: [
      { label: "Hold the door—they look like they work here.", delta: -5, rationale: "Physical security matters. Everyone should badge in individually." },
      { label: "Ask them to badge in and wait for the reader to confirm.", delta: 0, rationale: "Exactly right. Be polite but firm—no exceptions." },
      { label: "Ignore it and keep walking.", delta: -1, rationale: "Better than letting them in, but still not ideal—report tailgating attempts." }
    ]
  }
];

let state = {
  health: MAX_HEALTH,
  index: 0,
  answers: [] // { qId, choice, delta, rationale }
};

const healthFill = document.getElementById('healthFill');
const healthValue = document.getElementById('healthValue');
const questionText = document.getElementById('questionText');
const optionsEl = document.getElementById('options');
const rationaleEl = document.getElementById('rationale');
const endScreen = document.getElementById('endScreen');
const finalHealth = document.getElementById('finalHealth');
const endTitle = document.getElementById('endTitle');
const endSummary = document.getElementById('endSummary');
const runLabel = document.getElementById('runLabel');
const breakdown = document.getElementById('breakdown');
const breakdownList = document.getElementById('breakdownList');
const progressDots = document.getElementById('progressDots');
const toast = document.getElementById('toast');

document.getElementById('restartBtn').addEventListener('click', (e)=>{ e.preventDefault(); restart(); });
document.getElementById('playAgain').addEventListener('click', restart);
document.getElementById('viewBreakdown').addEventListener('click', ()=>{
  breakdown.hidden = false;
  breakdown.scrollIntoView({behavior:'smooth'});
});

function init(){
  // Shuffle questions for variety
  shuffle(QUESTIONS);
  renderProgress();
  renderQuestion();
  updateHealth(0);
  endScreen.hidden = true;
  breakdown.hidden = true;
}
function restart(){
  state = { health: MAX_HEALTH, index: 0, answers: [] };
  init();
}
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function renderProgress(){
  progressDots.innerHTML = '';
  for(let i=0;i<QUESTIONS.length;i++){
    const d = document.createElement('div');
    d.className = 'dot' + (i <= state.index ? ' active':'');
    progressDots.appendChild(d);
  }
}

function renderQuestion(){
  const q = QUESTIONS[state.index];
  questionText.textContent = q.text;
  optionsEl.innerHTML = '';
  rationaleEl.hidden = true;
  q.options.forEach((opt, i)=>{
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', ()=> chooseOption(q, opt));
    optionsEl.appendChild(btn);
  });
}

function chooseOption(q, opt){
  state.health = Math.max(0, state.health + opt.delta);
  state.answers.push({ qId: q.id, choice: opt.label, delta: opt.delta, rationale: opt.rationale });
  updateHealth(opt.delta);
  rationaleEl.hidden = false;
  rationaleEl.textContent = opt.rationale;
  toastMsg(opt.delta >= 0 ? "Safe choice" : (opt.delta <= -10 ? "Critical risk: -10" : `Risk: ${opt.delta}`), opt.delta >= 0);
  setTimeout(nextStep, 700);
}

function updateHealth(delta){
  const pct = (state.health / MAX_HEALTH) * 100;
  healthFill.style.width = pct + '%';
  healthValue.textContent = `${state.health} / ${MAX_HEALTH}`;
  if (delta < 0) {
    healthFill.animate([{ transform:'scaleX(1.02)' }, { transform:'scaleX(1)' }], { duration: 250 });
  }
}

function nextStep(){
  if (state.health <= 0 || state.index >= QUESTIONS.length - 1){
    finishRun();
  } else {
    state.index += 1;
    renderProgress();
    renderQuestion();
  }
}

function finishRun(){
  // Show end screen
  endScreen.hidden = false;
  finalHealth.textContent = state.health;
  const label = (state.health >= 8) ? "Champion"
    : (state.health >= 5) ? "On track"
    : (state.health >= 1) ? "Needs support"
    : "Critical";
  runLabel.textContent = label;
  endTitle.textContent = label === "Champion" ? "Excellent instincts!" :
                         label === "On track" ? "Good awareness!" :
                         label === "Needs support" ? "Let’s strengthen your habits" :
                         "Let’s reset and rebuild safely";
  endSummary.textContent = label === "Champion"
    ? "You made consistently safe choices. Keep setting the example and share what you know."
    : label === "On track"
    ? "Nice work. A few tweaks will harden your day‑to‑day. Check the follow‑up items below."
    : label === "Needs support"
    ? "You avoided some risks, but a few choices put data or systems in harm’s way. The resources below will help."
    : "This run hit zero—great time to revisit the basics. Try again and focus on the rationale notes.";

  // Build breakdown
  breakdownList.innerHTML = '';
  state.answers.forEach((a, i)=>{
    const li = document.createElement('li');
    li.innerHTML = `<span>Q${i+1}:</span> ${escapeHtml(a.choice)} <em>(${a.delta >= 0 ? '+'+a.delta : a.delta} health)</em> — ${escapeHtml(a.rationale)}`;
    breakdownList.appendChild(li);
  });
  // Scroll into view
  endScreen.scrollIntoView({behavior:'smooth'});
}

function toastMsg(msg, good){
  toast.textContent = msg;
  toast.className = 'toast ' + (good ? 'good' : 'bad');
  toast.hidden = false;
  setTimeout(()=>{ toast.hidden = true; }, 1200);
}

function escapeHtml(str){
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}

// Kick things off
init();
