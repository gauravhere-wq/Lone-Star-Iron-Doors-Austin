/* ============================================================
   CAPITOL IRON DOORS — main.js

   TABLE OF CONTENTS
   -----------------
   1. Door Tab Switching
   2. Mobile Navigation
   3. Sticky Nav on Scroll
   4. Scroll Animations (IntersectionObserver)
   5. Contact Form Submission
   6. Utility: Active Nav Link Highlighting
============================================================ */


/* ============================================================
   1. DOOR TAB SWITCHING
   Toggles between Single and Double door panels
============================================================ */
function showDoorTab(type, clickedBtn) {
  // Hide all panels
  document.querySelectorAll('.door-panel').forEach(panel => {
    panel.classList.remove('active');
  });

  // Remove active from all tab buttons
  document.querySelectorAll('.door-tab').forEach(tab => {
    tab.classList.remove('active');
    tab.setAttribute('aria-pressed', 'false');
  });

  // Show the selected panel and mark button active
  document.getElementById('panel-' + type).classList.add('active');
  clickedBtn.classList.add('active');
  clickedBtn.setAttribute('aria-pressed', 'true');
}


/* ============================================================
   2. MOBILE NAVIGATION
   Toggles the hamburger menu open/closed
============================================================ */
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  const isOpen = navLinks.style.display === 'flex';

  if (isOpen) {
    closeMenu();
  } else {
    openMenu();
  }
}

function openMenu() {
  const navLinks = document.querySelector('.nav-links');
  Object.assign(navLinks.style, {
    display:      'flex',
    flexDirection:'column',
    position:     'fixed',
    top:          '72px',
    left:         '0',
    right:        '0',
    background:   'rgba(26,23,20,0.98)',
    padding:      '24px 32px',
    gap:          '20px',
    borderBottom: '1px solid rgba(201,169,110,0.2)',
    zIndex:       '99',
  });
  setMenuButtonState(true);
}

function closeMenu() {
  const navLinks = document.querySelector('.nav-links');
  navLinks.style.display = 'none';
  setMenuButtonState(false);
}

function setMenuButtonState(isOpen) {
  const menuButton = document.querySelector('.hamburger');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
}

// Close menu when any nav link is clicked (smooth scroll to section)
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 900) {
      closeMenu();
    }
  });
});

// Close menu if window is resized to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) {
    const navLinks = document.querySelector('.nav-links');
    navLinks.removeAttribute('style'); // restore CSS control
    setMenuButtonState(false);
  }
});


/* ============================================================
   3. STICKY NAV ON SCROLL
   Shrinks the nav height when user scrolls down
============================================================ */
const mainNav = document.getElementById('main-nav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    mainNav.style.height = '60px';
  } else {
    mainNav.style.height = '72px';
  }
});


/* ============================================================
   4. SCROLL ANIMATIONS
   Fades elements up as they enter the viewport
============================================================ */
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger each element slightly for a cascade effect
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
      }
    });
  },
  {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  }
);

// Observe all fade-up elements
document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));


/* ============================================================
   5. CONTACT FORM SUBMISSION
   
   HOW TO SWITCH PROVIDERS:
   - Formspree:  replace the fetch URL with your Formspree endpoint
   - Netlify:    add `netlify` attribute to <form> tag and remove this JS
   - Google Sheets: replace fetch URL with your Apps Script web app URL
============================================================ */
async function submitForm() {
  // --- Collect values ---
  const fields = {
    fname:    document.getElementById('fname').value.trim(),
    lname:    document.getElementById('lname').value.trim(),
    email:    document.getElementById('email').value.trim(),
    phone:    document.getElementById('phone').value.trim(),
    doortype: document.getElementById('doortype').value,
    design:   document.getElementById('design').value,
    message:  document.getElementById('message').value.trim(),
  };

  // --- Basic validation ---
  if (!fields.fname || !fields.email) {
    showFormMessage('error', 'Please fill in at least your name and email.');
    return;
  }
  if (!isValidEmail(fields.email)) {
    showFormMessage('error', 'Please enter a valid email address.');
    return;
  }

  const fieldLimits = { fname: 80, lname: 80, email: 254, phone: 32, message: 5000 };
  if (Object.entries(fieldLimits).some(([field, limit]) => fields[field].length > limit)) {
    showFormMessage('error', 'Please shorten one or more fields and try again.');
    return;
  }

  // --- Formspree payload: _replyto sets reply-to, _subject sets inbox subject ---
  const payload = {
    ...fields,
    _replyto: fields.email,
    _subject: 'New website inquiry',
  };

  // --- Show loading state ---
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = 'Sending…';

  try {
    // ----------------------------------------------------------------
    // OPTION A: Formspree (replace URL below with your endpoint)
    // ----------------------------------------------------------------
    const response = await fetch('https://formspree.io/f/xwvwrekv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      showFormMessage('success', `Thank you, ${fields.fname}! We'll be in touch soon.`);
      clearForm();
    } else {
      throw new Error('Server error');
    }

    // ----------------------------------------------------------------
    // OPTION B: Google Sheets (uncomment and replace URL below)
    // ----------------------------------------------------------------
    // const response = await fetch('https://script.google.com/YOUR_SCRIPT_URL', {
    //   method: 'POST',
    //   body: JSON.stringify(fields),
    // });
    // if (response.ok) {
    //   showFormMessage('success', `Thank you, ${fields.fname}! We'll be in touch soon.`);
    //   clearForm();
    // } else {
    //   throw new Error('Server error');
    // }

  } catch (err) {
    showFormMessage('error', 'Something went wrong. Please call us at (512) 770-7558.');
    console.error('Form error:', err);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send Inquiry →';
  }
}

// Helper: Validate email format
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Helper: Show a success or error message below the form
function showFormMessage(type, text, buttonId = 'submitBtn', messageId = 'form-message') {
  // Remove any existing message
  const existing = document.getElementById(messageId);
  if (existing) existing.remove();

  const msg = document.createElement('p');
  msg.id = messageId;
  msg.setAttribute('role', type === 'success' ? 'status' : 'alert');
  msg.setAttribute('aria-live', type === 'success' ? 'polite' : 'assertive');
  msg.setAttribute('aria-atomic', 'true');
  msg.textContent = text;
  msg.style.cssText = `
    margin-top: 16px;
    font-size: 13px;
    font-weight: 300;
    padding: 12px 16px;
    border-left: 3px solid ${type === 'success' ? '#c9a96e' : '#c0392b'};
    background: ${type === 'success' ? 'rgba(201,169,110,0.08)' : 'rgba(192,57,43,0.08)'};
    color: ${type === 'success' ? '#5a524a' : '#c0392b'};
  `;

  document.getElementById(buttonId).after(msg);

  // Auto-remove after 6 seconds
  setTimeout(() => msg.remove(), 6000);
}

// Helper: Clear form fields after successful submission
function clearForm() {
  ['fname', 'lname', 'email', 'phone', 'message'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('doortype').value = '';
  document.getElementById('design').value = '';
}

async function submitReview() {
  const fields = {
    displayName: document.getElementById('reviewDisplayName').value.trim(),
    location: document.getElementById('reviewLocation').value.trim(),
    rating: document.getElementById('reviewRating').value,
    email: document.getElementById('reviewEmail').value.trim(),
    review: document.getElementById('reviewText').value.trim(),
    consent: document.getElementById('reviewConsent').checked,
    honeypot: document.getElementById('reviewWebsite').value.trim(),
  };
  const showReviewMessage = (type, text) =>
    showFormMessage(type, text, 'reviewSubmitBtn', 'review-form-message');

  if (fields.honeypot) {
    showReviewMessage('error', 'Unable to submit this review. Please try again.');
    return;
  }
  if (fields.displayName.length < 2 || fields.displayName.length > 80) {
    showReviewMessage('error', 'Please enter a display name between 2 and 80 characters.');
    return;
  }
  if (fields.location.length > 80 || fields.email.length > 254 || fields.review.length > 2000) {
    showReviewMessage('error', 'Please shorten one or more fields and try again.');
    return;
  }
  if (fields.email && !isValidEmail(fields.email)) {
    showReviewMessage('error', 'Please enter a valid email address or leave it blank.');
    return;
  }
  if (!['1', '2', '3', '4', '5'].includes(fields.rating)) {
    showReviewMessage('error', 'Please select a star rating.');
    return;
  }
  if (fields.review.length < 20) {
    showReviewMessage('error', 'Please write a review of at least 20 characters.');
    return;
  }
  if (!fields.consent) {
    showReviewMessage('error', 'Please confirm whether your review may be published if approved.');
    return;
  }

  const payload = {
    submission_type: 'Customer review — pending approval',
    display_name: fields.displayName,
    location: fields.location,
    rating: `${fields.rating} out of 5`,
    review: fields.review,
    publication_consent: 'Granted if approved',
    _gotcha: fields.honeypot,
    _subject: 'New customer review — approval required',
  };
  if (fields.email) {
    payload.email = fields.email;
    payload._replyto = fields.email;
  }

  const btn = document.getElementById('reviewSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Sending…';

  try {
    const response = await fetch('https://formspree.io/f/xwvwrekv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error('Review submission failed');

    document.getElementById('reviewForm').reset();
    showReviewMessage('success', 'Thank you. Your review was received and will appear only if approved.');
  } catch (err) {
    showReviewMessage('error', 'We could not submit your review. Please try again later or contact us.');
    console.error('Review submission error:', err);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Submit Review for Approval →';
  }
}


/* ============================================================
   6. ACTIVE NAV LINK HIGHLIGHTING
   Highlights the nav link of the section currently in view
============================================================ */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';  // reset all
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.style.color = 'var(--gold)';
          }
        });
      }
    });
  },
  {
    threshold: 0.4,
  }
);

sections.forEach(section => sectionObserver.observe(section));

/* ============================================================
   7. PRICING CALCULATOR
   Tracks selections and updates live price total
============================================================ */
const calcState = {
  type:   { price: 3400, label: 'Single Door' },
  finish: { price: 0,    label: 'Matte Black' },
  handle: { price: 0,    label: 'Classic' },
  addons: {}
};

function selectOption(el, group, value, price) {
  // Remove selected from all siblings in same group
  el.closest('.calc-options').querySelectorAll('.calc-option')
    .forEach(opt => {
      opt.classList.remove('selected');
      opt.setAttribute('aria-pressed', 'false');
    });

  // Mark this one selected
  el.classList.add('selected');
  el.setAttribute('aria-pressed', 'true');

  // Update state
  calcState[group] = {
    price: price,
    label: el.querySelector('.calc-option-label').textContent
  };

  updateCalcTotal();
}

function toggleAddon(key, price) {
  if (calcState.addons[key]) {
    delete calcState.addons[key];
  } else {
    calcState.addons[key] = price;
  }
  updateCalcTotal();
}

function updateCalcTotal() {
  const base    = calcState.type.price;
  const finish  = calcState.finish.price;
  const handle  = calcState.handle.price;
  const addons  = Object.values(calcState.addons).reduce((a, b) => a + b, 0);
  const total   = base + finish + handle + addons;

  const el = document.getElementById('calc-total');
  if (el) {
    el.textContent = '$' + total.toLocaleString();
    // Brief flash animation to draw attention to price change
    el.style.color = '#fff';
    setTimeout(() => el.style.color = 'var(--gold)', 250);
  }
}

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;

  const menuButton = event.target.closest('[data-action="toggle-menu"]');
  if (menuButton) {
    toggleMenu();
    return;
  }

  const doorTab = event.target.closest('[data-door-tab]');
  if (doorTab) {
    showDoorTab(doorTab.dataset.doorTab, doorTab);
    return;
  }

  const calcOption = event.target.closest('[data-calc-group]');
  if (calcOption) {
    const { calcGroup, calcValue, calcPrice } = calcOption.dataset;
    if (calcGroup && calcValue && calcPrice !== undefined) {
      selectOption(calcOption, calcGroup, calcValue, Number(calcPrice));
    }
    return;
  }

  if (event.target.closest('[data-action="submit-form"]')) {
    submitForm();
  }
});

document.addEventListener('submit', event => {
  if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'reviewForm') return;
  event.preventDefault();
  submitReview();
});

document.addEventListener('change', event => {
  if (!(event.target instanceof HTMLInputElement)) return;

  const { addon, addonPrice } = event.target.dataset;
  if (addon && addonPrice !== undefined) {
    toggleAddon(addon, Number(addonPrice));
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const navLinks = document.querySelector('.nav-links');
    if (window.innerWidth <= 900 && navLinks.style.display === 'flex') {
      closeMenu();
      document.querySelector('.hamburger').focus();
    }
    return;
  }

  if (!(event.target instanceof Element)) return;
  if (event.key !== 'Enter' && event.key !== ' ') return;

  const calcOption = event.target.closest('[data-calc-group]');
  if (calcOption) {
    event.preventDefault();
    calcOption.click();
  }
});
