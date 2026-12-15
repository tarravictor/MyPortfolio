/* Certificate viewer: opens a certificate in a pop-up on the same page, or on
   certificate.html in a new tab. View only: the site has no PDF to download, the
   image is shown as a background (no <img> to save), and right-click, dragging,
   selecting, copying, saving and printing are blocked. The image blurs when the
   window loses focus. A website can't fully stop screenshots, so the images also
   carry a watermark. */
(function () {
  'use strict';
  var CERTS = {
    nc2: {
      title: 'National Certificate II in Computer Systems Servicing',
      org: 'TESDA', img: 'certificates/nc2.webp', w: 1240, h: 1755,
      verify: 'https://t2mis.tesda.gov.ph/Learners/S/770052006700780058007600450079003900550037006C00720079007100320031006800420035002B007700710030006400460075007A0074004F0064004900770078006500450046006200630058005A0075006B003D00'
    },
    ai: {
      title: 'Fundamentals of Artificial Intelligence',
      org: 'TESDA Online Program', img: 'certificates/ai.webp', w: 1600, h: 1132, verify: ''
    }
  };

  function say(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function paint(stage, c) {
    stage.style.backgroundImage = 'url("' + c.img + '")';
    stage.style.aspectRatio = c.w + ' / ' + c.h;
    stage.setAttribute('aria-label', c.title + ', certificate from ' + c.org);
  }

  function guard(stage, isOpen) {
    ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut'].forEach(function (ev) {
      stage.addEventListener(ev, function (e) { e.preventDefault(); if (ev === 'contextmenu') say('View only'); });
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p' || k === 'c')) { e.preventDefault(); say('View only'); }
      if (k === 'printscreen') hide(stage);
    });
    document.addEventListener('keyup', function (e) {
      if (!isOpen() || (e.key || '').toLowerCase() !== 'printscreen') return;
      hide(stage);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('').catch(function () {});
      say('Screenshots are turned off');
      setTimeout(function () { show(stage); }, 1500);
    });
    window.addEventListener('blur', function () { if (isOpen()) hide(stage); });
    window.addEventListener('focus', function () { show(stage); });
    document.addEventListener('visibilitychange', function () { document.hidden ? hide(stage) : show(stage); });
  }
  function hide(s) { s.classList.add('is-hidden'); }
  function show(s) { s.classList.remove('is-hidden'); }

  document.addEventListener('DOMContentLoaded', function () {
    // Pop-up on the portfolio page
    var box = document.getElementById('certbox');
    if (box) {
      var stage = document.getElementById('certbox-stage');
      var title = document.getElementById('certbox-title');
      var verify = document.getElementById('certbox-verify');
      var tab = document.getElementById('certbox-tab');
      guard(stage, function () { return box.open; });
      document.querySelectorAll('.js-cert').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.dataset.cert, c = CERTS[id];
          if (!c) return;
          paint(stage, c);
          title.textContent = c.title;
          verify.hidden = !c.verify; if (c.verify) verify.href = c.verify;
          tab.href = 'certificate.html?c=' + id;
          show(stage);
          box.showModal();
        });
      });
      document.getElementById('certbox-close').addEventListener('click', function () { box.close(); });
      box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    }

    // Stand-alone viewer page (certificate.html)
    var page = document.getElementById('cert-page');
    if (page) {
      var id = new URLSearchParams(location.search).get('c');
      var c = CERTS[id] || CERTS.nc2;
      var s = document.getElementById('cert-page-stage');
      paint(s, c);
      s.style.maxWidth = 'calc((100svh - 150px) * ' + c.w + ' / ' + c.h + ')';
      document.title = c.title + ' | Victor Tarra';
      document.getElementById('cert-page-title').textContent = c.title;
      document.getElementById('cert-page-org').textContent = c.org;
      var v = document.getElementById('cert-page-verify');
      v.hidden = !c.verify; if (c.verify) v.href = c.verify;
      guard(s, function () { return true; });
    }
  });
})();
