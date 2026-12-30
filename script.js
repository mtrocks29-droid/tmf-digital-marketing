(() => {
  let sceneFog = null;
  let keyLightRef = null;
  let ambientRef = null;

  function applyThreeTheme(theme) {
    if (!sceneFog || !keyLightRef || !ambientRef) return;
    if (theme === 'light') {
      sceneFog.color.setHex(0xfbf8f1);
      sceneFog.density = 0.032;
      ambientRef.intensity = 0.95;
      keyLightRef.intensity = 2.0;
    } else {
      sceneFog.color.setHex(0x1a110b);
      sceneFog.density = 0.038;
      ambientRef.intensity = 0.65;
      keyLightRef.intensity = 2.35;
    }
  }

  /* =========================================================
   * 1. THREE.JS 3D VOXEL "TMF" SCULPTURE (Gold & Navy)
   * ========================================================= */
  function initHero3D() {
    const canvas = document.getElementById('gl');
    const heroTrack = document.getElementById('heroTrack');
    if (!canvas || !window.THREE) return;

    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    sceneFog = new THREE.FogExp2(0x1a110b, 0.038);
    scene.fog = sceneFog;

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.6, 15.5);

    const ambient = new THREE.AmbientLight(0xf7f5f0, 0.65);
    ambientRef = ambient;
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe2c98a, 2.35);
    keyLight.position.set(7, 8, 9);
    keyLightRef = keyLight;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9d5cc, 1.35);
    rimLight.position.set(-8, -4, 6);
    scene.add(rimLight);

    const glowLight = new THREE.PointLight(0xc6a66b, 6.2, 30);
    glowLight.position.set(2.5, 1.5, 4);
    scene.add(glowLight);

    applyThreeTheme(document.documentElement.getAttribute('data-theme') || 'dark');

    const pattern = [
      [0, 4], [1, 4], [2, 4], [1, 3], [1, 2], [1, 1], [1, 0],
      [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
      [5, 3], [6, 2], [7, 3],
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4],
      [10, 0], [10, 1], [10, 2], [10, 3], [10, 4],
      [11, 4], [12, 4], [11, 2], [12, 2]
    ];

    const voxels = [];
    const offsetX = -6;
    const offsetY = -2;
    const spacing = 0.72;

    pattern.forEach(([x, y]) => {
      for (let z = -1; z <= 1; z++) {
        voxels.push({
          bx: (x + offsetX) * spacing,
          by: (y + offsetY) * spacing,
          bz: z * spacing,
          rx: (Math.random() - 0.5) * 6.5,
          ry: (Math.random() - 0.5) * 4.5,
          rz: (Math.random() - 0.5) * 6.5,
          phase: Math.random() * Math.PI * 2,
          isCore: z === 0
        });
      }
    });

    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5.4 + Math.random() * 4.2;
      voxels.push({
        bx: Math.cos(angle) * radius,
        by: (Math.random() - 0.5) * 6.5,
        bz: Math.sin(angle) * 3.8 - 2,
        rx: (Math.random() - 0.5) * 4,
        ry: (Math.random() - 0.5) * 4,
        rz: (Math.random() - 0.5) * 4,
        phase: Math.random() * Math.PI * 2,
        isAmbient: true
      });
    }

    const geometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    const material = new THREE.MeshStandardMaterial({
      color: 0xc6a66b,
      roughness: 0.24,
      metalness: 0.68,
      emissive: 0x3b2c12,
      emissiveIntensity: 0.45
    });

    const mesh = new THREE.InstancedMesh(geometry, material, voxels.length);
    const group = new THREE.Group();
    group.add(mesh);
    group.position.set(2.3, 0.2, 0);
    scene.add(group);

    const color = new THREE.Color();
    voxels.forEach((v, i) => {
      if (v.isAmbient) {
        color.setHex(Math.random() > 0.4 ? 0xc6a66b : 0x3b281b);
      } else {
        color.setHex(v.isCore ? 0xe2c98a : 0xb8934a);
      }
      mesh.setColorAt(i, color);
    });
    mesh.instanceColor.needsUpdate = true;

    const dummy = new THREE.Object3D();
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let scrollProg = 0;

    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    function updateScroll() {
      if (!heroTrack) return;
      const rect = heroTrack.getBoundingClientRect();
      const total = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
      scrollProg = Math.min(1, Math.max(0, -rect.top / total));
    }

    window.addEventListener('scroll', updateScroll, { passive: true });

    function resize() {
      const w = canvas.parentElement.clientWidth || window.innerWidth;
      const h = canvas.parentElement.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.position.x = w < 860 ? 0 : 2.3;
      group.scale.setScalar(w < 720 ? 0.65 : w < 1024 ? 0.85 : 1.0);
    }

    window.addEventListener('resize', resize);
    resize();
    updateScroll();

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;

      group.rotation.y = -0.35 + scrollProg * 1.15 + smoothX * 0.35 + Math.sin(t * 0.45) * 0.08;
      group.rotation.x = 0.14 + scrollProg * 0.35 + smoothY * 0.2;
      group.position.y = 0.2 + Math.sin(t * 0.8) * 0.18 - scrollProg * 0.8;

      const scatter = Math.pow(scrollProg, 1.45) * 0.95;

      for (let i = 0; i < voxels.length; i++) {
        const v = voxels[i];
        const float = Math.sin(t * 1.4 + v.phase) * (v.isAmbient ? 0.32 : 0.05);
        dummy.position.set(
          v.bx + v.rx * scatter,
          v.by + float + v.ry * scatter,
          v.bz + v.rz * scatter
        );
        dummy.rotation.set(
          scatter * v.phase + (v.isAmbient ? t * 0.4 : 0),
          scatter * v.phase * 0.7 + (v.isAmbient ? t * 0.3 : 0),
          0
        );
        const s = v.isAmbient ? 0.34 + Math.sin(t + v.phase) * 0.08 : 1 - scatter * 0.18;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
   * 2. CUSTOM CURSOR & 3D CARD TILT
   * ========================================================= */
  function initCursorAndTilt() {
    const ring = document.getElementById('curRing');
    const label = document.getElementById('curLabel');
    if (ring && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', (e) => {
        ring.classList.add('visible');
        ring.style.left = `${e.clientX}px`;
        ring.style.top = `${e.clientY}px`;
      });
      document.querySelectorAll('[data-cursor]').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          label.textContent = el.dataset.cursor;
          ring.classList.add('active');
        });
        el.addEventListener('mouseleave', () => ring.classList.remove('active'));
      });
    }

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* =========================================================
   * 3. APP STATE: CREDITS, TABS, CHECKLIST, CASE SHEET, FORM
   * ========================================================= */
  const STORAGE_KEY_CREDITS = 'tmf_dm_credits_v2';
  const STORAGE_KEY_PLANS = 'tmf_dm_plans_v2';
  const STORAGE_KEY_THEME = 'tmf_dm_theme_v1';
  const INITIAL_CREDITS = 2;

  const state = {
    credits: loadCredits(),
    plans: loadPlans(),
    lastGeneratedText: ''
  };

  function loadCredits() {
    const raw = localStorage.getItem(STORAGE_KEY_CREDITS);
    const parsed = raw !== null ? Number(raw) : INITIAL_CREDITS;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : INITIAL_CREDITS;
  }

  function saveCredits(val) {
    state.credits = Math.max(0, val);
    localStorage.setItem(STORAGE_KEY_CREDITS, String(state.credits));
    syncCreditsUI();
  }

  function loadPlans() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PLANS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  const headerCreditCount = document.getElementById('headerCreditCount');
  const heroCreditCount = document.getElementById('heroCreditCount');
  const mobileCreditCount = document.getElementById('mobileCreditCount');
  const formCreditCount = document.getElementById('formCreditCount');
  const modalCreditCount = document.getElementById('modalCreditCount');
  const formCreditDots = document.getElementById('formCreditDots');
  const submitPlanBtn = document.getElementById('submitPlanBtn');
  const savedPlansList = document.getElementById('savedPlansList');
  const toastEl = document.getElementById('toast');

  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3000);
  }

  function syncCreditsUI() {
    const c = state.credits;
    headerCreditCount.textContent = c;
    heroCreditCount.textContent = c;
    mobileCreditCount.textContent = c;
    formCreditCount.textContent = `${c} available`;
    modalCreditCount.textContent = c;
    formCreditDots.querySelectorAll('.c-bar').forEach((bar, i) => bar.classList.toggle('active', i < c));
    submitPlanBtn.textContent =
      c === 0 ? 'No Credits Remaining — Reset in Credits Modal' : 'Generate My 7-Day Sample Plan (Uses 1 Credit)';
  }

  function renderSavedPlans() {
    if (!state.plans.length) {
      savedPlansList.innerHTML = '<p class="empty-msg">No plans generated yet.</p>';
      return;
    }
    savedPlansList.innerHTML = state.plans
      .map(
        (p) => `
      <div class="saved-item">
        <strong>${escapeHtml(p.businessName)} · ${escapeHtml(p.region)}</strong>
        <span>${escapeHtml(p.industry)} · ${escapeHtml(p.createdAt)}</span>
      </div>`
      )
      .join('');
  }

  // Mobile Nav
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  mobileMenuBtn.addEventListener('click', () => {
    const show = mobileNav.hidden;
    mobileNav.hidden = !show;
    mobileMenuBtn.setAttribute('aria-expanded', String(show));
  });
  mobileNav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileNav.hidden = true;
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    })
  );

  // Day / Night Theme Toggle
  const mobileThemeLabel = document.getElementById('mobileThemeLabel');
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
    if (mobileThemeLabel) mobileThemeLabel.textContent = theme === 'light' ? 'Night' : 'Day';
    applyThreeTheme(theme);
  }
  setTheme(localStorage.getItem(STORAGE_KEY_THEME) || 'dark');

  const toggleTheme = () => {
    const next = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark';
    setTheme(next);
    showToast(next === 'light' ? 'Day mode enabled' : 'Night mode enabled');
  };
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.getElementById('mobileThemeToggle').addEventListener('click', () => {
    toggleTheme();
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  });

  // Credits Modal
  const creditsModal = document.getElementById('creditsModal');
  const openCreditsModal = () => { renderSavedPlans(); creditsModal.hidden = false; mobileNav.hidden = true; };
  const closeCreditsModal = () => { creditsModal.hidden = true; };
  ['headerCreditsBtn', 'heroCreditsBtn', 'mobileCreditsBtn', 'footerCreditsBtn'].forEach((id) =>
    document.getElementById(id).addEventListener('click', openCreditsModal)
  );
  document.getElementById('closeCreditsModal').addEventListener('click', closeCreditsModal);
  document.getElementById('modalGoFormBtn').addEventListener('click', closeCreditsModal);
  creditsModal.addEventListener('click', (e) => { if (e.target === creditsModal) closeCreditsModal(); });

  function resetDemo() {
    saveCredits(INITIAL_CREDITS);
    state.plans = [];
    localStorage.removeItem(STORAGE_KEY_PLANS);
    renderSavedPlans();
    document.getElementById('generatedPlan').hidden = true;
    showToast('Credits reset to 2 available.');
  }
  document.getElementById('resetDemoBtn').addEventListener('click', resetDemo);
  document.getElementById('modalResetBtn').addEventListener('click', () => { resetDemo(); closeCreditsModal(); });

  // Case Sheet
  const caseSheet = document.getElementById('caseSheet');
  document.getElementById('openCaseSheetBtn').addEventListener('click', () => { caseSheet.hidden = false; });
  document.getElementById('closeCaseSheet').addEventListener('click', () => { caseSheet.hidden = true; });
  document.getElementById('caseSheetCta').addEventListener('click', () => { caseSheet.hidden = true; });
  caseSheet.addEventListener('click', (e) => { if (e.target === caseSheet) caseSheet.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { creditsModal.hidden = true; caseSheet.hidden = true; } });

  // Service Cards -> checkboxes
  const serviceCheckboxes = document.querySelectorAll('#serviceChipGroup input[type="checkbox"]');
  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('click', () => {
      const name = card.dataset.service;
      card.classList.toggle('selected');
      const selected = card.classList.contains('selected');
      serviceCheckboxes.forEach((cb) => { if (cb.value === name) cb.checked = selected; });
      showToast(selected ? `Added: ${name}` : `Removed: ${name}`);
    });
  });

  // Deliverable Tabs
  const tabs = document.querySelectorAll('.d-tab');
  const panels = document.querySelectorAll('.panel-view');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
    });
  });

  // GBP Checklist
  const gbpChecklist = document.getElementById('gbpChecklist');
  const gbpProgressLabel = document.getElementById('gbpProgressLabel');
  gbpChecklist.addEventListener('change', () => {
    const boxes = gbpChecklist.querySelectorAll('input[type="checkbox"]');
    gbpProgressLabel.textContent = `${Array.from(boxes).filter((b) => b.checked).length} / ${boxes.length} CHECKED`;
  });

  // Sample Plan Form
  const form = document.getElementById('marketingPlanForm');
  const formError = document.getElementById('formError');
  const generatedPlan = document.getElementById('generatedPlan');
  const genPlanTitle = document.getElementById('genPlanTitle');
  const genPlanMeta = document.getElementById('genPlanMeta');
  const generatedGrid = document.getElementById('generatedGrid');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formError.hidden = true;
    const businessName = document.getElementById('businessName').value.trim();
    const region = document.getElementById('region').value.trim();
    const industry = document.getElementById('industry').value.trim();
    const email = document.getElementById('email').value.trim();
    const goal = document.getElementById('goal').value.trim() || 'Qualified local lead pipeline';
    const selectedServices = Array.from(serviceCheckboxes).filter((cb) => cb.checked).map((cb) => cb.value);

    if (!businessName || !region || !industry || !email) {
      formError.textContent = 'Please complete Business Name, City / Region, Industry, and Work Email.';
      formError.hidden = false;
      return;
    }
    if (state.credits <= 0) {
      formError.textContent = '0 credits remaining. Open "View credits" to reset demo credits.';
      formError.hidden = false;
      return;
    }

    const shortRegion = region.split(',')[0].trim();
    const servicesUsed = selectedServices.length ? selectedServices : ['On-Page & Technical SEO', 'Google Business Profile Management'];
    const metaTitle = `${businessName} | ${industry} in ${shortRegion}`.slice(0, 60);
    const metaDesc = `Trusted ${industry.toLowerCase()} in ${shortRegion}. Connect with ${businessName} for transparent service, fast response, and local expertise.`;
    const kw1 = `best ${industry.toLowerCase()} in ${shortRegion.toLowerCase()}`;
    const kw2 = `${businessName.toLowerCase()} ${shortRegion.toLowerCase()}`;
    const kw3 = `top ${industry.toLowerCase().split('&')[0].trim()} near ${shortRegion.toLowerCase()}`;

    genPlanTitle.textContent = `7-Day Marketing Plan: ${businessName}`;
    genPlanMeta.textContent = `${industry} · ${region} · Goal: ${goal} · Focus: ${servicesUsed.join(' · ')}`;
    generatedGrid.innerHTML = `
      <div class="gen-card">
        <h4>01 · Target Keyword Map &amp; SEO Metadata</h4>
        <ul>
          <li><strong>Primary:</strong> ${escapeHtml(kw1)}</li>
          <li><strong>Brand:</strong> ${escapeHtml(kw2)}</li>
          <li><strong>Near-me:</strong> ${escapeHtml(kw3)}</li>
          <li><strong>Title Tag:</strong> ${escapeHtml(metaTitle)}</li>
          <li><strong>Meta Desc:</strong> ${escapeHtml(metaDesc)}</li>
        </ul>
      </div>
      <div class="gen-card">
        <h4>02 · Google Business Profile Checklist</h4>
        <ul>
          <li>Align categories for ${escapeHtml(industry)} in ${escapeHtml(shortRegion)}</li>
          <li>Verify NAP consistency across site footer &amp; directories</li>
          <li>Upload 5 geo-tagged photos with service-specific captions</li>
          <li>Publish weekly GBP post with direct booking CTA</li>
          <li>24-hour structured review response workflow</li>
        </ul>
      </div>
      <div class="gen-card">
        <h4>03 · 7-Day Editorial Content Calendar</h4>
        <ul>
          <li><strong>Day 1 (GBP):</strong> Local service intro for ${escapeHtml(shortRegion)}</li>
          <li><strong>Day 2 (Carousel):</strong> Top 3 questions buyers ask first</li>
          <li><strong>Day 3 (Short Video):</strong> 25-sec process walkthrough</li>
          <li><strong>Day 4 (FAQ):</strong> Pricing &amp; timeline clarity</li>
          <li><strong>Day 5 (Proof):</strong> Customer review highlight</li>
          <li><strong>Day 6 (Story):</strong> Local area Q&amp;A poll</li>
          <li><strong>Day 7 (CTA):</strong> Direct booking angle for "${escapeHtml(goal)}"</li>
        </ul>
      </div>
      <div class="gen-card">
        <h4>04 · Lead Funnel &amp; Review Cadence</h4>
        <ul>
          <li>UTM tracking on GBP website, booking, and social links</li>
          <li>Separate qualified calls, WhatsApp clicks &amp; form leads</li>
          <li>Single shared tracker with zero duplicate logins</li>
          <li>Weekly 15-min review: top query &amp; next 7-day tweak</li>
        </ul>
      </div>
    `;

    state.lastGeneratedText = `TMF Digital Marketing — 7-Day Sample Plan\nBusiness: ${businessName} (${region})\nTitle Tag: ${metaTitle}\nMeta Desc: ${metaDesc}`;
    saveCredits(state.credits - 1);
    state.plans.unshift({
      businessName,
      region,
      industry,
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    });
    localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(state.plans));
    renderSavedPlans();
    generatedPlan.hidden = false;
    generatedPlan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(`Plan generated! ${state.credits} credit(s) remaining.`);
  });

  document.getElementById('copyPlanBtn').addEventListener('click', async () => {
    if (!state.lastGeneratedText) return;
    try { await navigator.clipboard.writeText(state.lastGeneratedText); showToast('Plan copied to clipboard.'); }
    catch { showToast('Please select and copy manually.'); }
  });
  document.getElementById('printPlanBtn').addEventListener('click', () => window.print());

  syncCreditsUI();
  renderSavedPlans();
  initCursorAndTilt();
  initHero3D();
})();
