/* =========================================================
   Satya Tej Enumula · Portfolio v3 · UI + motion
   The 3D scene lives in scene.js and is loaded on demand,
   so the page still works if WebGL or the CDN is missing.
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const gsap = window.gsap;
const ST = window.ScrollTrigger;
if (gsap && ST) gsap.registerPlugin(ST);

/* ---------- Connector data (243 across 17 categories) ---------- */
export const CONNECTORS = [
  ['SIEM & log analytics', 'IBM QRadar · Splunk SIEM (on-prem) · Splunk (SaaS) · Microsoft Sentinel · ArcSight · Micro Focus · Elastic · LogRhythm · Rapid7 InsightIDR · SentinelOne AI SIEM · Sumo Logic · Graylog · Gravwell · Logsign · Logz.io · Stellar Cyber · Trellix Helix · Wazuh · GoAccess', 19],
  ['SOAR, ITSM & case mgmt', 'Cortex XSOAR · Splunk SOAR · IBM SOAR · FortiSOAR · Shuffle · TheHive · ServiceNow · BMC Helix Remedyforce · Zendesk · IT Glue · All Quiet', 11],
  ['EDR, XDR & antivirus', 'CrowdStrike Falcon · Microsoft Defender for Endpoint · SentinelOne · Sophos EDR · Symantec EDR · Trellix EDR / XDR / ePO / Insights · Trend Micro Apex One / Deep Security / XDR · Taegis XDR · Check Point EDR · Huntress · WatchGuard EDR · ESET PROTECT · Bitdefender · Kaspersky · Malwarebytes · OpenText · FireEye · FireEye HX · LimaCharlie · Tanium · ClamAV', 26],
  ['Firewalls, NAC & network', 'Palo Alto Networks · Check Point · Cisco ASA / ASE / Firepower / ISE / Meraki · FortiGate · FortiMonitor · FortiNAC · Sophos Firewall · WatchGuard · Forcepoint · Forescout · Aruba ClearPass · Radware · Tufin · F5 · Citrix NetScaler', 27],
  ['Network detection', 'Snort · Suricata · Zeek · Wireshark · WireX Systems · Nmap · runZero', 7],
  ['Zero trust, SASE & identity', 'Zscaler ZIA · Netskope · Cisco SSE / SASE · Cisco Umbrella · Cloudflare ZTNA · CloudConnexa · StrongDM · LayerX · Active Directory · Microsoft MFA · HashiCorp · Securden · Gemalto', 13],
  ['WAF & API security', 'Akamai WAF · Akamai Noname · Cloudflare WAF · Cloudflare API Shield · Azure WAF · Imperva WAF · Imperva SaaS WAF · FortiWeb · Traceable · AWS / Oracle API Gateway · MuleSoft · Postman', 12],
  ['AppSec & DevSecOps', 'Burp Suite · Acunetix · Veracode · HCL AppScan · Rapid7 InsightAppSec · Contrast · Snyk · Snyk Code · Kiuwan · Klocwork · Bearer · Bandit · Safety · MobSF · AppSweep · StackHawk · Detectify · Intruder · Wapiti · Rapid Scan · Terrascan · Metasploit · Jenkins · JFrog · Microsoft DevOps', 25],
  ['Vulnerability & attack surface', 'Nessus · Tenable.io · Qualys VMDR · Qualys Patch · Rapid7 Nexpose · InsightVM · Tripwire IP360 · Microsoft VM · Tanium Patch · SAP Patch · Ivanti · CyCognito · FireCompass · BinaryEdge · Coalition Control · RiskXchange · ThreatMate · EnginSight · Lynis', 19],
  ['Threat intel & enrichment', 'VirusTotal · AlienVault OTX · MISP · SOCRadar · MalwareBazaar · Criminal IP · IPQualityScore · APIVoid · IPVoid · Trellix IVX Cloud · YARA', 11],
  ['Email security & awareness', 'Abnormal Security · Proofpoint · Mimecast · Sublime Security · PowerDMARC · KnowBe4 · PhishRod · ThreatCop', 8],
  ['Cloud & observability', 'AWS · Microsoft Azure · Google Cloud · Oracle Cloud · Defender for Cloud · Wiz · Google Workspace · Kubernetes · Docker Swarm · VMware · Nutanix · Chef Automate · Datadog · Grafana · SolarWinds (on-prem & SaaS)', 16],
  ['Data security, DLP, FIM & GRC', 'Microsoft Purview · Symantec DLP · Trellix DLP · Varonis · IBM Guardium · Imperva Data Security · Entrust · Thales · Symmetry DataGuard · CrowdStrike FIM · Qualys FIM · CimTrak · Netwrix · OneTrust · RSA Archer · Workiva · Informatica · FileCloud', 18],
  ['Backup & recovery', 'Veeam · Rubrik · Commvault · Veritas · Veritas NetBackup', 5],
  ['Endpoint & device mgmt', 'Microsoft Intune · Kandji · AirWatch', 3],
  ['ManageEngine suite', 'AD360 · ADManager Plus · Applications Manager · CloudDNS · Endpoint Central · EventLog Analyzer · Firewall Analyzer · Key Manager Plus · Log360 · Log360 Cloud · MDM · Network Config Manager · OpManager · Password Manager Pro · Patch Manager Plus · SCCM · ServiceDesk Plus · Site24x7 · Vulnerability Manager Plus', 22],
  ['Forensics', 'Autopsy', 1],
];
export const catColor = (i) => `hsl(${(185 + i * (150 / 16)) % 360} 95% 62%)`;

/* ---------- Boot sequence ---------- */
const bootMsgs = [
  'init secure_shell ........ <span class="ok">OK</span>',
  'mount siem_pipelines ..... <span class="ok">OK</span>',
  'load 243 connectors ...... <span class="ok">OK</span>',
  'sync threat_intel (16) ... <span class="ok">OK</span>',
  'render 3d_core ........... <span class="ok">OK</span>',
  'welcome, visitor.',
];
function runBoot() {
  return new Promise((resolve) => {
    const boot = $('#boot'), lines = $('#bootLines'), bar = $('#bootBar'), pct = $('#bootPct');
    if (reduced) { boot.classList.add('done'); return resolve(); }
    let i = 0, p = 0;
    const step = () => {
      if (i < bootMsgs.length) {
        lines.insertAdjacentHTML('beforeend', `<div>&gt; ${bootMsgs[i++]}</div>`);
      }
      p = Math.min(100, Math.round((i / bootMsgs.length) * 100));
      bar.style.width = p + '%';
      pct.textContent = p + '%';
      if (i < bootMsgs.length) setTimeout(step, 190 + Math.random() * 120);
      else setTimeout(() => { boot.classList.add('done'); resolve(); }, 380);
    };
    step();
  });
}

/* ---------- Hero split text ---------- */
function splitChars() {
  $$('.split').forEach((el) => {
    const text = el.textContent;
    el.textContent = '';
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      el.appendChild(s);
    }
  });
}

/* ---------- Typer ---------- */
function typer() {
  const el = $('#typer');
  const words = ['Head of SOC', 'Cybersecurity Architect', 'Detection Engineer', 'SOAR & AI Automation Builder', 'Builder of 243 Connectors'];
  if (reduced) return;
  let w = 0, c = words[0].length, del = true;
  const tick = () => {
    const word = words[w];
    c += del ? -1 : 1;
    el.textContent = word.slice(0, c);
    let wait = del ? 34 : 70;
    if (!del && c === word.length) { del = true; wait = 2200; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2600);
}

/* ---------- SOCPilot terminal ---------- */
const pilotScript = [
  ['type', '<span class="prompt">you ›</span> ', 'Triage this: host 10.4.2.17 beacons to 203.0.113.47:443 every 60s, process rundll32.exe'],
  ['out', '<span class="d">⟳ socpilot.extract_iocs</span>  → 2 IPv4 · 1 process · 1 port', 500],
  ['out', '<span class="d">⟳ socpilot.investigate_ioc</span> 203.0.113.47 · <span class="k">16 sources in parallel</span>', 700],
  ['out', '   VirusTotal ......... <span class="r">14/94 malicious</span>', 260],
  ['out', '   AbuseIPDB .......... <span class="r">confidence 100%</span>', 260],
  ['out', '   GreyNoise .......... <span class="w">known Tor exit</span>', 260],
  ['out', '   AlienVault OTX ..... <span class="w">6 pulses · C2 infra</span>', 260],
  ['out', '<span class="d">⟳ socpilot.map_attack</span>', 600],
  ['out', '   <span class="c">T1071.001</span> Web protocols (C2)', 220],
  ['out', '   <span class="c">T1218.011</span> System binary proxy: Rundll32', 220],
  ['out', '   <span class="c">T1090.003</span> Multi-hop proxy', 220],
  ['out', '', 300],
  ['out', '<span class="r">■ VERDICT</span>  HIGH · likely C2 beaconing over Tor', 500],
  ['out', '<span class="s">■ NEXT</span>     isolate 10.4.2.17 · block at egress · pull rundll32 parent tree', 400],
  ['out', '<span class="s">■ HUNT</span>     <span class="n">index=proxy dest_ip=203.0.113.47 | stats count by src_ip</span>', 400],
];
function pilotTerminal() {
  const box = $('#pilotTerm');
  if (!box) return;
  let running = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    running = true;
    while (true) {
      box.innerHTML = '';
      for (const [kind, a, b] of pilotScript) {
        const line = document.createElement('div');
        box.appendChild(line);
        if (kind === 'type') {
          line.innerHTML = a;
          const span = document.createElement('span');
          line.appendChild(span);
          for (const ch of b) { span.textContent += ch; await sleep(reduced ? 0 : 18); }
          await sleep(500);
        } else {
          line.innerHTML = a || '&nbsp;';
          if (!reduced) {
            line.style.opacity = 0;
            line.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, fill: 'forwards', easing: 'ease-out' });
          }
          line.style.opacity = '';
          await sleep(reduced ? 0 : b);
        }
      }
      const cur = document.createElement('div');
      cur.innerHTML = '<span class="prompt">you ›</span> <span class="blink">▋</span>';
      box.appendChild(cur);
      if (reduced) return;
      await sleep(7000);
    }
  };
  new IntersectionObserver((ents, obs) => {
    if (ents[0].isIntersecting && !running) { run(); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(box);
}

/* ---------- Connectors UI ---------- */
function connectorsUI() {
  const list = $('#connList'), title = $('#connTitle'), items = $('#connItems');
  const max = Math.max(...CONNECTORS.map((c) => c[2]));
  CONNECTORS.forEach(([name, , n], i) => {
    const b = document.createElement('button');
    b.className = 'conn-cat';
    b.style.setProperty('--c', catColor(i));
    b.style.setProperty('--w', (n / max) * 100 + '%');
    b.innerHTML = `<span>${name.replace(/&/g, '&amp;')}</span><b>${n}</b><i class="bar"></i>`;
    list.appendChild(b);
  });
  const btns = $$('.conn-cat', list);
  let locked = -1;
  const show = (i) => {
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    if (i < 0) { title.textContent = 'All categories'; items.textContent = 'Hover or tap a category to see its connectors.'; title.style.color = ''; }
    else { title.textContent = `${CONNECTORS[i][0]} · ${CONNECTORS[i][2]}`; items.textContent = CONNECTORS[i][1]; title.style.color = catColor(i); }
    window.dispatchEvent(new CustomEvent('conn-highlight', { detail: i }));
  };
  btns.forEach((b, i) => {
    b.addEventListener('mouseenter', () => finePointer && show(i));
    b.addEventListener('mouseleave', () => finePointer && show(locked));
    b.addEventListener('click', () => { locked = locked === i ? -1 : i; show(locked); });
  });

  const names = CONNECTORS.flatMap((c) => c[1].split(' · '));
  const track = $('#marquee');
  const html = names.map((n) => `<span>${n.replace(/&/g, '&amp;')}</span>`).join('');
  track.innerHTML = html + html;
}

/* ---------- Project filter ---------- */
function projectFilter() {
  const btns = $$('.filter button');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    const f = b.dataset.filter;
    $$('.proj').forEach((p) => {
      const show = f === 'all' || p.dataset.cat.split(' ').includes(f);
      p.classList.toggle('hidden', !show);
      if (show && gsap && !reduced) gsap.fromTo(p, { opacity: 0, y: 30, rotateX: -10 }, { opacity: 1, y: 0, rotateX: 0, duration: .6, ease: 'power3.out', clearProps: 'transform' });
    });
    if (ST) ST.refresh();
  }));
}

/* ---------- 3D tilt + spotlight ---------- */
function tilt() {
  if (!finePointer || reduced) return;
  $$('.tilt').forEach((el) => {
    const max = el.classList.contains('proj') ? 10 : 6;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateY(${(x - .5) * max}deg) rotateX(${(.5 - y) * max}deg) translateZ(0)`;
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- Magnetic buttons + cursor ---------- */
function cursorAndMagnets() {
  if (!finePointer) return;
  const cur = $('#cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; });
  const loop = () => {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    cur.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  };
  loop();
  $$('a, button').forEach((el) => {
    el.addEventListener('pointerenter', () => cur.classList.add('hover'));
    el.addEventListener('pointerleave', () => cur.classList.remove('hover'));
  });
  if (reduced) return;
  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * .25}px, ${dy * .35}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      el.style.transform = '';
      setTimeout(() => (el.style.transition = ''), 600);
    });
  });
}

/* ---------- Nav ---------- */
function nav() {
  const navEl = $('#nav'), burger = $('#burger'), bar = $('#scrollBar');
  let last = scrollY;
  const links = $$('.nav-links a[href^="#"]');
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const onScroll = () => {
    const y = scrollY;
    navEl.classList.toggle('scrolled', y > 40);
    navEl.classList.toggle('hide', y > last && y > 400 && !navEl.classList.contains('open'));
    last = y;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    let cur = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur && !a.classList.contains('nav-cta')));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  burger.addEventListener('click', () => {
    const open = !navEl.classList.contains('open');
    navEl.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  links.forEach((a) => a.addEventListener('click', () => {
    navEl.classList.remove('open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
  }));
}

/* ---------- Counters ---------- */
function counter(el) {
  const to = +el.dataset.to, suf = el.dataset.suffix || '';
  if (reduced || !gsap) { el.textContent = to.toLocaleString() + suf; return; }
  const o = { v: 0 };
  gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString() + suf) });
}

/* ---------- Scroll motion ---------- */
function scrollMotion() {
  const counters = $$('.count');
  if (!gsap || !ST || reduced) {
    document.documentElement.classList.remove('js');
    counters.forEach(counter);
    $$('.ars').forEach((a) => a.classList.add('in'));
    return;
  }

  ST.batch('.reveal-up', {
    start: 'top 88%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .08, overwrite: true,
      onComplete() { els.forEach((e) => e.classList.contains('ars') && e.classList.add('in')); } }),
  });
  ST.batch('.ars', { start: 'top 88%', onEnter: (els) => els.forEach((e, i) => setTimeout(() => e.classList.add('in'), 200 + i * 90)) });

  counters.forEach((el) => ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => counter(el) }));

  gsap.to('#tlFill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: .6 } });

  // Project cards fly in with a 3D flip
  ST.batch('.proj', {
    start: 'top 92%',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 80, rotateX: -18, transformPerspective: 900 },
      { opacity: 1, y: 0, rotateX: 0, duration: 1.1, ease: 'expo.out', stagger: .07, clearProps: 'transform' }),
  });

  // Big headings drift with scroll
  $$('.section-head h2').forEach((h) => {
    gsap.fromTo(h, { backgroundPositionX: '0%' }, { y: -30, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Hero parallax out
  gsap.to('.hero-title', { yPercent: -30, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-hud', { y: -120, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true } });

  // Stats strip scale-in
  gsap.from('.stats', { opacity: 0, y: 60, scale: .96, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 92%' } });
  gsap.from('.stat', { opacity: 0, y: 30, duration: .9, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: '.stats', start: 'top 90%' } });
}

function heroIntro() {
  if (!gsap || reduced) { $$('.reveal-fade').forEach((e) => (e.style.opacity = 1)); return; }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-title .char', { yPercent: 120, rotateX: -80, opacity: 0, duration: 1.4, stagger: .035 })
    .to('.reveal-fade', { opacity: 1, duration: 1, stagger: .12 }, '-=1.0')
    .from('.hero-role', { opacity: 0, x: -30, duration: 1 }, '-=1.1')
    .from('.hero-hud > div', { opacity: 0, x: 40, duration: .9, stagger: .1 }, '-=.9')
    .from('.nav', { y: -80, opacity: 0, duration: 1 }, '-=1.2');
}

/* ---------- Boot everything ---------- */
async function main() {
  splitChars();
  connectorsUI();
  projectFilter();
  nav();
  tilt();
  cursorAndMagnets();
  pilotTerminal();

  // Load 3D in parallel with boot sequence
  const scenePromise = import('./scene.js')
    .then((m) => m.initScene($('#scene'), { reduced, CONNECTORS, catColor }))
    .catch((err) => { console.warn('3D scene unavailable:', err); return null; });

  await runBoot();
  window.__portfolioReady = true;
  document.body.classList.remove('loading');
  const scene = await Promise.race([scenePromise, new Promise((r) => setTimeout(() => r(null), 1500))]);
  scene?.intro?.();
  heroIntro();
  scrollMotion();
  typer();
}
main();
