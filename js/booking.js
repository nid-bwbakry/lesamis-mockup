/* Terminanfrage -> vorbefüllte WhatsApp-Nachricht (wa.me Click-to-Chat).
   Es werden keine Daten auf dem Server gespeichert oder an Dritte gesendet,
   bis der Kunde die Nachricht in WhatsApp selbst abschickt. */
(function () {
  'use strict';

  var WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  function toLocalISO(d) {
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function parseISO(value) {
    var p = value.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function formatDate(value) {
    var d = parseISO(value);
    return WEEKDAYS[d.getDay()] + ', ' + d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function clean(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function buildMessage(f, salonName) {
    var lines = [
      'Hallo ' + salonName + ', ich möchte einen Termin anfragen:',
      '',
      '• Leistung: ' + f.services.join(', '),
      '• Wunschtag: ' + formatDate(f.date),
      '• Uhrzeit: ' + f.time,
      '• Name: ' + f.name
    ];
    if (f.phone) lines.push('• Rückruf: ' + f.phone);
    if (f.note) lines.push('• Nachricht: ' + f.note);
    lines.push('', 'Bitte bestätigen Sie mir den Termin. Danke!');
    return lines.join('\n');
  }

  function waLink(number, text) {
    return 'https://wa.me/' + encodeURIComponent(number) + '?text=' + encodeURIComponent(text);
  }

  function init(form, site, services) {
    var dateInput = form.querySelector('#b-date');
    var errorBox = form.querySelector('.form-error');
    var preview = document.getElementById('booking-preview');
    var closed = site.closedWeekdays || [0];

    var today = new Date();
    dateInput.min = toLocalISO(today);
    var max = new Date(today); max.setDate(max.getDate() + 90);
    dateInput.max = toLocalISO(max);

    function readForm() {
      var fd = new FormData(form);
      return {
        services: fd.getAll('service').map(function (id) {
          var s = services.find(function (x) { return x.id === id; });
          return s ? s.name : id;
        }),
        date: fd.get('date') || '',
        time: fd.get('time') || '',
        name: clean(fd.get('name')),
        phone: clean(fd.get('phone')),
        note: clean(fd.get('note')),
        consent: fd.get('consent') === 'on'
      };
    }

    function validate(f) {
      var errors = [];
      if (!f.services.length) errors.push('Bitte mindestens eine Leistung wählen.');
      if (!f.date) errors.push('Bitte einen Wunschtag wählen.');
      else {
        var d = parseISO(f.date);
        if (f.date < dateInput.min) errors.push('Der Wunschtag liegt in der Vergangenheit.');
        else if (closed.indexOf(d.getDay()) !== -1) errors.push('Sonntags ist der Salon geschlossen – bitte Mo–Sa wählen.');
      }
      if (!f.time) errors.push('Bitte eine Wunschzeit wählen.');
      if (f.name.length < 2) errors.push('Bitte Ihren Namen angeben.');
      if (f.phone && !/^[+0-9 ()/-]{6,30}$/.test(f.phone)) errors.push('Die Rückrufnummer sieht ungültig aus.');
      if (!f.consent) errors.push('Bitte der Übermittlung per WhatsApp zustimmen.');
      return errors;
    }

    function showErrors(errors) {
      if (!errors.length) { errorBox.hidden = true; errorBox.textContent = ''; return; }
      errorBox.hidden = false;
      errorBox.innerHTML = '';
      var ul = document.createElement('ul');
      errors.forEach(function (e) { var li = document.createElement('li'); li.textContent = e; ul.appendChild(li); });
      errorBox.appendChild(ul);
    }

    dateInput.addEventListener('change', function () {
      if (!dateInput.value) return;
      var isClosed = closed.indexOf(parseISO(dateInput.value).getDay()) !== -1;
      dateInput.setCustomValidity(isClosed ? 'Sonntags geschlossen' : '');
      dateInput.setAttribute('aria-invalid', isClosed ? 'true' : 'false');
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = readForm();
      var errors = validate(f);
      showErrors(errors);
      if (errors.length) { errorBox.focus && errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

      var text = buildMessage(f, site.name);
      var url = waLink(site.whatsapp.number, text);
      document.getElementById('booking-preview-text').textContent = text;
      document.getElementById('booking-preview-link').href = url;
      preview.hidden = false;
      window.open(url, '_blank', 'noopener');
    });
  }

  window.LesamisBooking = { init: init, buildMessage: buildMessage, waLink: waLink };
})();
