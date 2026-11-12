(function () {
  'use strict';
  var SAMPLES = { 'fpt-play': 'FPT Play', tv360: 'TV360', 'k-plus': 'K+ SPORT 1', 'on-sports': 'ON Sports News', vtvcab: 'VTVcab', vtv: 'VTV5', htv: 'HTV Thể Thao', sctv: 'SCTV15' };
  var tpl = document.getElementById('tpl-chl-row');
  var body = document.getElementById('chl-body');
  var rows = window.vnChannels.list.map(function (c) {
    var r = window.vnChannels.resolve(SAMPLES[c.id] || c.label);
    var row = tpl.content.firstElementChild.cloneNode(true);
    var logo = row.querySelector('[data-slot="logo"]');
    logo.src = r.src; logo.alt = c.label;
    row.querySelector('[data-slot="label"]').textContent = c.label;
    row.querySelector('[data-slot="id"]').textContent = c.id;
    row.querySelector('[data-slot="file"]').textContent = c.file;
    row.querySelector('[data-slot="numbered"]').textContent = c.numbered ? 'Có' : 'Không';
    row.querySelector('[data-slot="sample"]').textContent = SAMPLES[c.id] + (r.suffix ? ' → số ' + r.suffix : '');
    return row;
  });
  body.replaceChildren.apply(body, rows);
})();
