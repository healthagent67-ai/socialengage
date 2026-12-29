document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  navToggle.addEventListener('click', function () {
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  mainNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  function setupForm(formId, successId, errorId, buttonId, label) {
    var form = document.getElementById(formId);
    var success = document.getElementById(successId);
    var errorMsg = document.getElementById(errorId);
    var submitBtn = document.getElementById(buttonId);

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      errorMsg.classList.remove('visible');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.success) {
            form.classList.add('hidden');
            success.classList.add('visible');
          } else {
            throw new Error(data.message || 'Submission failed');
          }
        })
        .catch(function () {
          errorMsg.classList.add('visible');
          submitBtn.disabled = false;
          submitBtn.textContent = label;
        });
    });
  }

  setupForm('auditForm', 'formSuccess', 'formError', 'auditSubmitBtn', 'Get My Free Design');
  setupForm('contactForm', 'contactSuccess', 'contactError', 'contactSubmitBtn', 'Get My Free Design');

  // Contact form: only ask for a URL when they already have a site
  var hasWebsite = document.getElementById('hasWebsite');
  var urlRow = document.getElementById('websiteUrlRow');
  var urlInput = document.getElementById('contactWebsite');

  hasWebsite.addEventListener('change', function () {
    var hasSite = hasWebsite.value.indexOf('Yes') === 0;
    urlRow.hidden = !hasSite;
    urlInput.required = hasSite;
    if (!hasSite) urlInput.value = '';
  });

  // Buttons that lead to a form put the cursor in its first field (not on touch, where the keyboard would jump up)
  var firstField = { '#audit': 'firstName', '#contact': 'contactName' };
  document.querySelectorAll('a.btn-cta').forEach(function (link) {
    link.addEventListener('click', function () {
      var field = document.getElementById(firstField[link.getAttribute('href')]);
      if (field && window.matchMedia('(hover: hover) and (min-width: 861px)').matches) {
        setTimeout(function () { field.focus({ preventScroll: true }); }, 50); // after the browser has followed the link
      }
    });
  });

  // Monthly-fee comparison: recalculate from the visitor's own number
  var fee = document.getElementById('rentFee');
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function updateRent() {
    var monthly = Number(fee.value);
    var totals = { month: monthly, year: monthly * 12, five: monthly * 60 };
    document.querySelectorAll('[data-rent]').forEach(function (el) {
      el.textContent = money(totals[el.dataset.rent]);
    });
    document.querySelector('.bar-rent').dataset.total = totals.five;
    document.querySelectorAll('.bar').forEach(function (bar) {
      bar.style.setProperty('--share', Number(bar.dataset.total) / 30000); // 30000 = 5 years at the slider's $500 maximum
    });
    fee.style.setProperty('--fill', ((monthly - fee.min) / (fee.max - fee.min) * 100) + '%');
    fee.setAttribute('aria-valuetext', money(monthly) + ' a month, ' + money(totals.five) + ' over 5 years');
  }
  fee.addEventListener('input', updateRent);
  updateRent();

  // Mobile action bar steps aside while a form is on screen
  var bar = document.getElementById('mobileBar');
  if ('IntersectionObserver' in window) {
    var visible = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
      });
      bar.classList.toggle('is-hidden', visible.size > 0);
    }, { threshold: 0.15 });
    document.querySelectorAll('.lead-card, .contact-card').forEach(function (card) { observer.observe(card); });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
});
