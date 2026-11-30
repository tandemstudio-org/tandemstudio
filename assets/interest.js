/*
  Interest sign-up for Tandem Studio.

  Sends the form to a Google Form, so answers land in a Google Sheet.
  Setup steps are in README.md ("Interest form"). Until FORM_ID is filled in,
  the form falls back to opening an email with the answers filled in.
*/
(function () {
  // ===== PLACEHOLDERS: fill these in from your Google Form (see README) =====
  var CONFIG = {
    FORM_ID: 'PASTE_FORM_ID_HERE',            // the long id between /d/e/ and /viewform
    FIELDS: {
      name: 'entry.PASTE_NAME_ID',            // Grown-up's first name
      email: 'entry.PASTE_EMAIL_ID',          // Email
      kidAge: 'entry.PASTE_KID_AGE_ID',       // Kid's age (optional)
      area: 'entry.PASTE_AREA_ID',            // Baltimore City or County (optional)
      interest: 'entry.PASTE_INTEREST_ID',    // Interested in (checkboxes)
      source: 'entry.PASTE_SOURCE_ID'         // Which page (short answer; filled in for you)
    },
    // PLACEHOLDER (contact email): not confirmed yet.
    FALLBACK_EMAIL: 'hello@tandemstudio.org'
  };
  // ==========================================================================

  var ready = CONFIG.FORM_ID.indexOf('PASTE_') === -1;

  function values(form) {
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    var interest = Array.prototype.slice.call(form.querySelectorAll('input[name="interest"]:checked')).map(function (b) { return b.value; });
    return { name: get('name'), email: get('email'), kidAge: get('kidAge'), area: get('area'), interest: interest, source: form.getAttribute('data-source') || location.pathname };
  }

  function mailtoFor(v) {
    var body = [
      'Name: ' + v.name,
      'Email: ' + v.email,
      "Kid's age: " + (v.kidAge || '-'),
      'Area: ' + (v.area || '-'),
      'Interested in: ' + (v.interest.join(', ') || '-')
    ].join('\n');
    return 'mailto:' + CONFIG.FALLBACK_EMAIL + '?subject=' + encodeURIComponent('Count us in') + '&body=' + encodeURIComponent(body);
  }

  function send(v) {
    var data = new URLSearchParams();
    data.append(CONFIG.FIELDS.name, v.name);
    data.append(CONFIG.FIELDS.email, v.email);
    if (v.kidAge) data.append(CONFIG.FIELDS.kidAge, v.kidAge);
    if (v.area) data.append(CONFIG.FIELDS.area, v.area);
    v.interest.forEach(function (i) { data.append(CONFIG.FIELDS.interest, i); });
    data.append(CONFIG.FIELDS.source, v.source);
    // Google Forms does not allow reading the reply from another site, so
    // no-cors is expected: a resolved promise means the request went out.
    return fetch('https://docs.google.com/forms/d/e/' + CONFIG.FORM_ID + '/formResponse', {
      method: 'POST', mode: 'no-cors', body: data
    });
  }

  document.querySelectorAll('form.interest').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var v = values(form);
      if (form.elements.website && form.elements.website.value) return; // bot trap
      if (!ready) { window.location.href = mailtoFor(v); return; }
      button.disabled = true;
      status.textContent = 'Sending…';
      send(v).then(function () {
        form.classList.add('sent');
        status.textContent = "Thanks, you're on the list. We'll email you when there's news.";
        form.reset();
      }).catch(function () {
        status.innerHTML = 'That didn’t go through. You can <a href="' + mailtoFor(v) + '">email us instead</a>.';
      }).then(function () { button.disabled = false; });
    });
  });
})();
