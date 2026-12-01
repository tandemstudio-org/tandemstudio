/*
  Interest sign-up for Tandem Studio.

  Sends the form to a Google Form, so answers land in a Google Sheet.
  Setup steps are in README.md ("Interest form"). It never opens an email
  program. Until FORM_ID is filled in, pressing the button shows a short
  "sign-ups open soon" note instead.
*/
(function () {
  // ===== Google Form "Tandem Studio interest list" (owned by tandemstudio.org@gmail.com) =====
  var CONFIG = {
    FORM_ID: '1FAIpQLSeSWMLpMlCvARURtx5Q8ZcIN4zDV29GnLhC3FXO6t8coXpYew',            // the long id between /d/e/ and /viewform
    FIELDS: {
      name: 'entry.528865384',            // Grown-up's first name
      email: 'entry.1230766019',          // Email
      kidAge: 'entry.1925171313',       // Kid's age (optional)
      area: 'entry.851785464',            // Baltimore City or County (optional)
      interest: 'entry.522336534'     // Tell me about (checkboxes)
    },
    CONTACT_EMAIL: 'hello@tandemstudio.org'
  };
  // ==========================================================================

  var ready = CONFIG.FORM_ID.indexOf('PASTE_') === -1;

  function values(form) {
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    var interest = Array.prototype.slice.call(form.querySelectorAll('input[name="interest"]:checked')).map(function (b) { return b.value; });
    return { name: get('name'), email: get('email'), kidAge: get('kidAge'), area: get('area'), interest: interest, source: form.getAttribute('data-source') || location.pathname };
  }

  function send(v) {
    var data = new URLSearchParams();
    data.append(CONFIG.FIELDS.name, v.name);
    data.append(CONFIG.FIELDS.email, v.email);
    if (v.kidAge) data.append(CONFIG.FIELDS.kidAge, v.kidAge);
    if (v.area) data.append(CONFIG.FIELDS.area, v.area);
    v.interest.forEach(function (i) { data.append(CONFIG.FIELDS.interest, i); });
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
      if (!ready) {
        status.innerHTML = 'Sign-ups open very soon. Until then, write to <a href="mailto:' + CONFIG.CONTACT_EMAIL + '">' + CONFIG.CONTACT_EMAIL + '</a>.';
        return;
      }
      button.disabled = true;
      status.textContent = 'Sending…';
      send(v).then(function () {
        form.classList.add('sent');
        status.textContent = "Thanks, you're on the list. We'll email you when there's news.";
        form.reset();
      }).catch(function () {
        status.innerHTML = 'That didn’t go through. Please try again in a minute, or write to <a href="mailto:' + CONFIG.CONTACT_EMAIL + '">' + CONFIG.CONTACT_EMAIL + '</a>.';
      }).then(function () { button.disabled = false; });
    });
  });
})();
