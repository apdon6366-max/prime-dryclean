/* Prime Dry Clean & Laundry - shared behaviour for site.html and landing.html
   EDIT THE CONFIG BELOW when the client confirms rates / stores. Nothing else needs touching. */
(function () {
  'use strict';

  /* ------------------------------ CONFIG ------------------------------ */
  var CFG = {
    waNumber: '919266744971',            // WhatsApp number, country code first, no +
    // Put a number (rupees) instead of null once the client sends the rate list.
    prices: {
      dry:   { unit: 'per piece', title: 'Dry Cleaning', items: [['Shirt', null], ['Trousers', null], ['Suit (2-piece)', null], ['Saree', null], ['Lehenga', null]] },
      wash:  { unit: 'per kg',    title: 'Wash & Fold',  items: [['Everyday wear', null], ['Bed sheet', null], ['Towel', null], ['Blanket', null], ["Kids' clothes", null]] },
      press: { unit: 'per piece', title: 'Steam Press',  items: [['Shirt', null], ['Trousers', null], ['Kurta', null], ['Saree', null], ['School uniform', null]] }
    },
    // words that tell us a typed society / sector is inside the service area
    areaWords: ['gaur', 'noida ext', 'noida extension', 'greater noida west', 'gnw', 'shahberi', 'shahbery', 'crossings', 'republik', 'techzone', 'tech zone', 'ace city', 'ajnara', 'supertech', 'arihant', 'amrapali', 'panchsheel', 'sunworld', 'cleo county', 'migsun', 'mahagun', 'bisrakh']
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(text) { return 'https://wa.me/' + CFG.waNumber + '?text=' + encodeURIComponent(text); }

  /* --------------------------- reveal on scroll ------------------------ */
  var groups = [
    '.hero .wrap > div:first-child > *', '.hero .visual .photo', '.hero .float',
    '.strip .wrap > div', '.head > *',
    '.grid3 > .card', '.lp-svc > .card', '.steps > .step', '.price > .pcard', '.stores-grid > *', '.reviews > .rev', '.faq > details',
    '.book .wrap > div:first-child > *', '.book .bform', '.fgrid > div',
    '.lp-hero .wrap > div:first-child > *', '.lp-form', '.lp-final .wrap > *'
  ];
  groups.forEach(function (sel) {
    $$(sel).forEach(function (el, i) {
      el.classList.add('rv');
      el.style.setProperty('--d', (Math.min(i, 6) * 0.09) + 's');
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* ------------------------- scrolling garment ribbon ------------------ */
  var t = $('#rtrack');
  if (t) {
    var items = [['shirt', '#D99A00'], ['machine'], ['suit', '#1E2A32'], ['dress', '#D99A00'], ['iron'], ['kurta', '#1E2A32'], ['sneaker', '#1E2A32'], ['towels'], ['bag', '#D99A00'], ['shirt', '#1E2A32'], ['cart'], ['dress', '#1E2A32']];
    var html = items.map(function (it) {
      return '<span class="chip"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#g-' + it[0] + '" width="100" height="100"' + (it[1] ? ' style="color:' + it[1] + '"' : '') + '/></svg></span>';
    }).join('');
    t.innerHTML = html + html;
  }

  /* ------------------------------ header ------------------------------- */
  var h = $('header');
  if (h) {
    var onScroll = function () { h.classList.toggle('scrolled', window.scrollY > 12); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    var b = $('.burger');
    if (b) {
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () { var o = h.classList.toggle('menu-open'); b.setAttribute('aria-expanded', o); });
      $$('.nav ul a').forEach(function (a) { a.addEventListener('click', function () { h.classList.remove('menu-open'); b.setAttribute('aria-expanded', 'false'); }); });
    }
  }

  /* ------------------------------ pricing ------------------------------ */
  $$('[data-prices]').forEach(function (box) {
    var out = '';
    Object.keys(CFG.prices).forEach(function (k) {
      var g = CFG.prices[k];
      out += '<div class="pcard rv in"><h3>' + g.title.replace('&', '&amp;') + ' <span>' + g.unit + '</span></h3><ul>' +
        g.items.map(function (i) {
          return '<li>' + i[0] + (i[1] == null ? '<b class="ph">On request</b>' : '<b>&#8377;' + i[1] + '</b>') + '</li>';
        }).join('') + '</ul></div>';
    });
    box.innerHTML = out;
  });

  /* --------------------- hero "check my pickup area" ------------------- */
  $$('[data-check]').forEach(function (f) {
    var msg = $('.check-msg', f.parentNode);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('input', f).value.trim();
      if (!v) { $('input', f).focus(); return; }
      var low = v.toLowerCase();
      var hit = CFG.areaWords.some(function (w) { return low.indexOf(w) > -1; });
      msg.className = 'check-msg show' + (hit ? ' ok' : '');
      if (hit) {
        msg.innerHTML = '<b>Good news &mdash; we pick up from ' + v.replace(/</g, '&lt;') + '.</b> <a href="#book">Book your pickup &rarr;</a>';
      } else {
        msg.innerHTML = 'We cover most societies across Greater Noida West. <a target="_blank" rel="noopener" href="' +
          wa('Hi Prime, do you pick up from: ' + v + ' ?') + '">Confirm ' + v.replace(/</g, '&lt;') + ' on WhatsApp &rarr;</a>';
      }
    });
  });

  /* ------------------ booking form -> WhatsApp (no backend) ------------ */
  $$('[data-wa-form]').forEach(function (f) {
    var status = $('.fstatus', f);
    function bad(el) { el.classList.add('err'); }
    $$('input,select', f).forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('err'); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('[name=name]', f), phone = $('[name=phone]', f), addr = $('[name=address]', f);
      var svc = $('[name=service]', f), slot = $('[name=slot]', f);
      var ok = true;
      if (name.value.trim().length < 2) { bad(name); ok = false; }
      var digits = phone.value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) { bad(phone); ok = false; }
      if (addr.value.trim().length < 3) { bad(addr); ok = false; }
      if (!ok) {
        status.className = 'fstatus show bad'; status.textContent = 'Please fill the highlighted fields (10-digit mobile number).';
        var first = $('.err', f); if (first) first.focus();
        return;
      }
      var text = 'Hi Prime! I would like to book a pickup.\n' +
        'Name: ' + name.value.trim() + '\nPhone: ' + digits + '\nSociety / address: ' + addr.value.trim() + '\n' +
        'Service: ' + svc.value + '\nPickup slot: ' + slot.value;
      status.className = 'fstatus show';
      status.innerHTML = '<b>Almost done!</b> WhatsApp is opening with your details &mdash; just press send. <a target="_blank" rel="noopener" href="' + wa(text) + '"><u>Tap here if it did not open</u></a>.';
      window.open(wa(text), '_blank', 'noopener');
    });
  });

  /* service links preselect the dropdown, then jump to the form */
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var val = a.getAttribute('data-service');
      $$('select[name=service]').forEach(function (s) {
        for (var i = 0; i < s.options.length; i++) { if (s.options[i].value === val) { s.selectedIndex = i; } }
      });
    });
  });
})();
