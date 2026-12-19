/* Lädt Inhalte aus /data/*.json. Die Vorschau-Datei (mockup-preview.html)
   bettet dieselben Daten als window.LESAMIS_INLINE ein, damit sie ohne Server läuft. */
(function () {
  'use strict';
  var FILES = ['site', 'services', 'posts', 'reviews', 'media'];

  function load() {
    if (window.LESAMIS_INLINE) return Promise.resolve(window.LESAMIS_INLINE);
    return Promise.all(FILES.map(function (name) {
      return fetch('data/' + name + '.json', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error(name + '.json: HTTP ' + r.status);
        return r.json();
      });
    })).then(function (parts) {
      var data = {};
      FILES.forEach(function (name, i) { data[name] = parts[i]; });
      return data;
    });
  }

  window.LesamisContent = { load: load };
})();
