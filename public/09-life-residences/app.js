(() => {
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzaY0q16rUDiazX4ZQgyicdU015JJ9iGXQ5MHuCQ0tRD8QLmegjKSB7Ah-_yvDXWpIFHQ/exec';
  const units = {'1 bedroom': '1 BR', '2 bedrooms': '2 BR', '3 bedrooms': '3 BR', Studio: 'Studio', 'Not sure yet': 'Not sure yet'};

  // Capture Google Ads UTM & GCLID parameters for lead attribution
  const urlParams = new URLSearchParams(window.location.search);
  const trackingData = {
    utm_source: urlParams.get('utm_source') || '',
    utm_medium: urlParams.get('utm_medium') || '',
    utm_campaign: urlParams.get('utm_campaign') || '',
    utm_term: urlParams.get('utm_term') || '',
    gclid: urlParams.get('gclid') || ''
  };

  function trackEvent(eventName, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...params, ...trackingData });
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Hero intent toggle (Buy a Home vs Investment)
  document.querySelectorAll('.intent-toggle').forEach(group => {
    const form = group.closest('form');
    const hiddenInput = form ? form.querySelector('input[name="purpose"]') : null;
    group.querySelectorAll('.intent-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.intent-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (hiddenInput) hiddenInput.value = btn.dataset.intent;
      });
    });
  });

  // Residences Explorer Data (Grounded in verified DLD / Deniz specs)
  const UNIT_DATA = {
    Studio: {
      title: 'Your own Dubai retreat.',
      description: 'A considered, fully furnished space tailored for a first home, a city base, or a high-demand Dubailand rental investment.',
      size: '390 – 530 sq ft',
      price: 'From AED 675,000*',
      calcPrice: 675000,
      image: 'assets/living-opt.jpg',
      caption: 'Studio Residence',
      cta: 'Request Studio Floor Plans',
      features: [
        'Delivered fully furnished with equipped kitchen & integrated appliances',
        'Built-in smart home system for comfort and energy efficiency',
        'Access to resort-style pool, gym, padel court & cinema room'
      ]
    },
    '1 bedroom': {
      title: 'A little more room for you.',
      description: 'Separate living and sleeping zones with generous natural light, contemporary finishes, and seamless indoor-outdoor flow.',
      size: '760 – 1,250 sq ft',
      price: 'Ref. ~AED 1.20M (Request Quote)',
      calcPrice: 1200000,
      image: 'assets/living-opt.jpg',
      caption: '1-Bedroom Residence',
      cta: 'Request 1-Bed Floor Plans',
      features: [
        'Spacious open-plan living area with balcony & equipped kitchen',
        'Fully furnished turnkey finish with smart-home controls',
        'Strong end-user & long-term tenant appeal in DLRC'
      ]
    },
    '2 bedrooms': {
      title: 'Space for what matters.',
      description: 'Thoughtfully proportioned family residences balancing shared social spaces with private bedroom retreats.',
      size: '970 – 1,530 sq ft',
      price: 'Ref. ~AED 1.30M (Request Quote)',
      calcPrice: 1300000,
      image: 'assets/bedroom-opt.jpg',
      caption: '2-Bedroom Residence',
      cta: 'Request 2-Bed Floor Plans',
      features: [
        'Two well-separated bedrooms with modern en-suite styling',
        'Eligible AED 1.3M+ investments can inquire about Deniz global mobility offer*',
        'Dedicated podium/basement parking & family-friendly amenities'
      ]
    },
    '3 bedrooms': {
      title: 'Your next family chapter.',
      description: 'Expansive layouts designed for growing families, hosting guests comfortably, and enjoying a serene Dubailand neighbourhood.',
      size: '1,530 – 1,700 sq ft',
      price: 'Ref. ~AED 1.40M (Request Quote)',
      calcPrice: 1400000,
      image: 'assets/bedroom-opt.jpg',
      caption: '3-Bedroom Residence',
      cta: 'Request 3-Bed Floor Plans',
      features: [
        'Largest floor plates in the 12-storey boutique community',
        'Fully furnished living, dining & kitchen ready for handover',
        'Close to top British, French & IB schools in Academic City & DSO'
      ]
    }
  };

  let activeUnit = 'Studio';
  const unitTabs = [...document.querySelectorAll('.unit-tabs [role="tab"]')];
  const unitImageEl = document.getElementById('residence-image');
  const unitCaptionEl = document.getElementById('residence-image-caption');
  const unitSizeEl = document.getElementById('unit-size');
  const unitPriceEl = document.getElementById('unit-price');
  const unitTitleEl = document.getElementById('unit-title');
  const unitDescEl = document.getElementById('unit-description');
  const unitFeaturesEl = document.getElementById('unit-features');
  const unitCtaEl = document.getElementById('unit-cta');

  function selectUnitTab(button) {
    const unitKey = button.dataset.unit;
    const data = UNIT_DATA[unitKey];
    if (!data) return;
    activeUnit = unitKey;

    unitTabs.forEach(b => {
      const selected = b === button;
      b.setAttribute('aria-selected', String(selected));
      b.tabIndex = selected ? 0 : -1;
    });

    if (unitImageEl) unitImageEl.src = data.image;
    if (unitCaptionEl) unitCaptionEl.textContent = data.caption;
    if (unitSizeEl) unitSizeEl.textContent = data.size;
    if (unitPriceEl) unitPriceEl.textContent = data.price;
    if (unitTitleEl) unitTitleEl.textContent = data.title;
    if (unitDescEl) unitDescEl.textContent = data.description;
    if (unitCtaEl) unitCtaEl.textContent = data.cta;

    if (unitFeaturesEl) {
      unitFeaturesEl.innerHTML = data.features.map(item => `<li>${item}</li>`).join('');
    }

    // Sync calculator and forms
    syncUnitSelects(unitKey);
    updateCalculator(data.calcPrice, unitKey);
    trackEvent('select_unit_type', { unit_type: unitKey });
  }

  function syncUnitSelects(unitKey) {
    const heroSelect = document.getElementById('hero-unit');
    const bottomSelect = document.getElementById('residence-select');
    if (heroSelect && [...heroSelect.options].some(o => o.value === unitKey)) {
      heroSelect.value = unitKey;
    }
    if (bottomSelect && [...bottomSelect.options].some(o => o.value === unitKey)) {
      bottomSelect.value = unitKey;
    }
  }

  unitTabs.forEach((btn, idx) => {
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.addEventListener('click', () => selectUnitTab(btn));
    btn.addEventListener('keydown', e => {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        const nextIdx =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
            ? unitTabs.length - 1
            : (idx + (e.key === 'ArrowRight' ? 1 : -1) + unitTabs.length) % unitTabs.length;
        selectUnitTab(unitTabs[nextIdx]);
        unitTabs[nextIdx].focus();
      }
    });
  });

  if (unitCtaEl) {
    unitCtaEl.addEventListener('click', () => {
      syncUnitSelects(activeUnit);
      const target = document.getElementById('enquire');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('bottom-name');
      if (nameInput) setTimeout(() => nameInput.focus(), 450);
      showToast(`${activeUnit} selected in enquiry form.`);
    });
  }

  // Interactive 20/40/40 Payment Plan Calculator
  const priceSlider = document.getElementById('price-range');
  const totalDisplay = document.getElementById('calc-total-display');
  const bookingEl = document.getElementById('calc-booking');
  const constructionEl = document.getElementById('calc-construction');
  const postEl = document.getElementById('calc-post');
  const monthlyEl = document.getElementById('calc-monthly');
  const presetBtns = [...document.querySelectorAll('.preset-btn')];
  const calcCta = document.getElementById('calc-cta');
  const budgetHidden = document.getElementById('budget-hidden');

  function formatAED(num) {
    return 'AED ' + Math.round(num).toLocaleString('en-US');
  }

  function updateCalculator(price, unitLabel = null) {
    const val = Math.max(675000, Math.min(2000000, Number(price) || 675000));
    if (priceSlider) priceSlider.value = String(val);

    const booking = val * 0.2;
    const construction = val * 0.4;
    const post = val * 0.4;
    const monthly = post / 36;

    if (totalDisplay) totalDisplay.textContent = formatAED(val);
    if (bookingEl) bookingEl.textContent = formatAED(booking);
    if (constructionEl) constructionEl.textContent = formatAED(construction);
    if (postEl) postEl.textContent = formatAED(post);
    if (monthlyEl) monthlyEl.textContent = formatAED(monthly) + ' / mo';
    if (budgetHidden) budgetHidden.value = formatAED(val);

    presetBtns.forEach(btn => {
      const match = Number(btn.dataset.price) === val || (unitLabel && btn.dataset.unit === unitLabel);
      btn.classList.toggle('active', Boolean(match));
    });
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const price = Number(btn.dataset.price);
      const unit = btn.dataset.unit;
      updateCalculator(price, unit);
      syncUnitSelects(unit);
      trackEvent('calculator_preset_click', { unit_type: unit, price_aed: price });
    });
  });

  if (priceSlider) {
    priceSlider.addEventListener('input', e => {
      updateCalculator(Number(e.target.value));
    });
  }

  if (calcCta) {
    calcCta.addEventListener('click', () => {
      const val = priceSlider ? Number(priceSlider.value) : 675000;
      if (budgetHidden) budgetHidden.value = formatAED(val);
      const target = document.getElementById('enquire');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('bottom-name');
      if (nameInput) setTimeout(() => nameInput.focus(), 450);
      showToast(`Estimated ${formatAED(val)} plan attached to your enquiry.`);
      trackEvent('calculator_cta_click', { estimated_price_aed: val });
    });
  }

  updateCalculator(675000, 'Studio');

  // Keep the same enquiry ID when retrying a submission after a lost response.
  document.querySelectorAll('.lead-form').forEach(form => {
    let lastPayload = '';
    let enquiryId;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = (fd.get('name') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();
      const countryCode = (fd.get('countryCode') || '').toString().trim();
      const rawPhone = (fd.get('phone') || '').toString().trim();
      const digits = rawPhone.replace(/[\s()-]/g, '');
      const fullPhone = countryCode && countryCode !== '+' ? countryCode + digits.replace(/^0/, '') :
        (digits.startsWith('+') ? digits : (digits.startsWith('00') ? '+' + digits.slice(2) : (countryCode === '+' ? '+' + digits : digits)));
      if (!/^\+[1-9]\d{7,14}$/.test(fullPhone) || name.length < 2) {
        showToast('Enter your full name and phone number with country code, for example +971501234567.');
        return;
      }
      const residence = (fd.get('residence') || 'Not sure yet').toString();
      const purpose = (fd.get('purpose') || 'Buy a home').toString();
      const estimatedBudget = (fd.get('estimatedBudget') || '').toString();
      const source = form.dataset.formSource || 'landing_page';

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : 'Submit';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Preparing your dossier...';
      }

      const payload = {channel: 'life09-website', name, email, phone: fullPhone, unit: units[residence] || 'Not sure yet'};
      const fingerprint = JSON.stringify(payload);
      if (fingerprint !== lastPayload) {
        enquiryId = crypto.randomUUID();
        lastPayload = fingerprint;
      }
      const success = form.querySelector('.form-success');
      if (success) success.classList.remove('visible');
      try {
        const challenge = await fetch(FORM_ENDPOINT, {cache: 'no-store', credentials: 'omit'});
        if (!challenge.ok) throw new Error('Enquiry service unavailable');
        const {nonce} = await challenge.json();
        if (!nonce) throw new Error('Enquiry service unavailable');
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST', credentials: 'omit',
          headers: {'Content-Type': 'text/plain;charset=UTF-8'},
          body: JSON.stringify({...payload, id: enquiryId, nonce})
        });
        if (!response.ok || (await response.json()).saved !== true) throw new Error('Enquiry not confirmed');
      } catch {
        const message = 'We could not confirm your enquiry. Please try again or contact us on WhatsApp.';
        if (success) { success.textContent = message; success.classList.add('visible'); }
        showToast(message);
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalBtnText; }
        return;
      }

      if (typeof window.fbq === 'function') window.fbq('track', 'Lead', {content_name: '09 Life Residences'}, {eventID: enquiryId});
      trackEvent('generate_lead', {
        form_source: source,
        residence_type: residence,
        buyer_intent: purpose
      });

      const emailBody = [
        'Hello Deniz Properties,',
        'I would like current prices, floor plans, and the 20/40/40 payment schedule for 09 Life Residences.',
        '',
        `Name: ${name}`,
        `Phone: ${fullPhone}`,
        `Email: ${email}`,
        `Preferred Residence: ${residence}`,
        `Purpose: ${purpose}`,
        estimatedBudget ? `Estimated Budget: ${estimatedBudget}` : ''
      ].filter(Boolean).join('\n');

      const mailtoHref =
        'mailto:info@denizae.com?subject=' +
        encodeURIComponent(`09 Life Residences Enquiry — ${residence}`) +
        '&body=' +
        encodeURIComponent(emailBody);

      const successBox = form.querySelector('.form-success');
      if (successBox) {
        successBox.innerHTML = `
          <h4>Thank you, ${escapeHtml(name)}!</h4>
          <p>Your <strong>${escapeHtml(residence)}</strong> enquiry has been received by Vision of Excellence Properties. An advisor will reach out to <strong>${escapeHtml(fullPhone)}</strong> shortly.</p>
          <div class="form-success-actions">
            <a class="btn btn-dark btn-sm" href="https://wa.me/971585673050?text=Hi%2C%20I%20am%20interested%20in%2009%20Life%20Residences.%20Please%20share%20prices%20and%20floor%20plans." target="_blank" rel="noopener">WhatsApp Us</a>
            <a class="btn btn-outline-dark btn-sm" href="${mailtoHref}">Send Copy via Email</a>
          </div>
        `;
        successBox.classList.add('visible');
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enquiry Received ✓';
        setTimeout(() => {
          submitBtn.textContent = originalBtnText;
        }, 4000);
      }

      showToast('Enquiry received! A property advisor will contact you shortly.');
    });
  });

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Click-to-call tracking
  document.querySelectorAll('[data-track]').forEach(el => {
    el.addEventListener('click', () => trackEvent(el.dataset.track));
  });

  // Privacy modal
  const privacyDialog = document.getElementById('privacy-dialog');
  const closePrivacy = document.getElementById('close-privacy');
  if (privacyDialog) {
    document.querySelectorAll('.privacy-trigger').forEach(btn => {
      btn.addEventListener('click', () => privacyDialog.showModal());
    });
    if (closePrivacy) {
      closePrivacy.addEventListener('click', () => privacyDialog.close());
    }
    privacyDialog.addEventListener('click', e => {
      if (e.target === privacyDialog) privacyDialog.close();
    });
  }

  // Lightbox modal for lifestyle gallery
  const lightbox = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption-text');
  const closeLightbox = document.getElementById('close-lightbox');
  const lightboxEnquireBtn = document.getElementById('lightbox-enquire-btn');

  function openLightbox(card) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = card.dataset.lightboxSrc;
    lightboxImg.alt = card.dataset.lightboxTitle || '09 Life Residences rendering';
    if (lightboxCaption) lightboxCaption.textContent = card.dataset.lightboxTitle || '';
    lightbox.showModal();
  }

  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (closeLightbox && lightbox) {
    closeLightbox.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  if (lightboxEnquireBtn && lightbox) {
    lightboxEnquireBtn.addEventListener('click', () => lightbox.close());
  }
})();

;(() => {
 const modal=document.getElementById('enquiry-popup'), form=document.getElementById('bottom-lead-form'), body=document.getElementById('enquiry-popup-body');
 if(!modal||!form||!body)return;
 const marker=document.createComment('enquiry form position');form.before(marker);
 let trigger=null;
 document.addEventListener('click',e=>{
  const button=e.target.closest('a[href="#enquire"],[data-open-enquiry],#calc-cta,#unit-cta');
  if(!button)return;
  e.preventDefault();e.stopImmediatePropagation();trigger=button;
  if(modal.open)return;
  if(button.id==='calc-cta'){const slider=document.getElementById('price-range');const budget=document.getElementById('budget-hidden');if(slider&&budget)budget.value=new Intl.NumberFormat('en-AE',{style:'currency',currency:'AED',maximumFractionDigits:0}).format(Number(slider.value));}
  const menu=document.getElementById('mobile-drawer');if(menu)menu.classList.remove('open');
  const toggle=document.getElementById('menu-toggle');if(toggle)toggle.setAttribute('aria-expanded','false');
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d!==modal)d.close()});
  body.append(form);form.dataset.formSource='popup';modal.showModal();document.body.classList.add('enquiry-popup-open');
 },true);
 document.getElementById('close-enquiry-popup').addEventListener('click',()=>modal.close());
 modal.addEventListener('close',()=>{marker.after(form);form.dataset.formSource='bottom';document.body.classList.remove('enquiry-popup-open');if(trigger)trigger.focus()});
 modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()});
})();
