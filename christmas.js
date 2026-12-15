/* Christmas look: on from Dec 1 to Jan 6. Preview any time with ?xmas=1, hide with ?xmas=0.
   Loaded in <head> without defer so the class is set before the page paints. */
(function () {
  var d = new Date(), m = d.getMonth(), day = d.getDate();
  var on = (m === 11) || (m === 0 && day <= 6);
  try {
    var q = new URLSearchParams(location.search).get('xmas');
    if (q === '1') on = true;
    if (q === '0') on = false;
  } catch (e) {}
  if (!on) return;
  var root = document.documentElement;
  root.classList.add('xmas');
  var season = m === 0 ? d.getFullYear() - 1 : d.getFullYear();
  var snowPref = 'on';
  try { snowPref = localStorage.getItem('xmas-snow') || 'on'; } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.js-xmas-year').forEach(function (el) { el.textContent = season; });
    var today = new Date(d.getFullYear(), m, day), msg = '', count = '';
    if (m === 11 && day < 25) {
      var left = Math.round((new Date(season, 11, 25) - today) / 864e5);
      msg = 'Merry Christmas · ' + season; count = left === 1 ? '1 day to go' : left + ' days to go';
    } else if (m === 11 && day === 25) { msg = 'Merry Christmas · ' + season; count = 'It’s today!'; }
    else if (m === 11) {
      var nl = Math.round((new Date(season + 1, 0, 1) - today) / 864e5);
      msg = 'Happy holidays · ' + season; count = nl === 1 ? '1 day to ' + (season + 1) : nl + ' days to ' + (season + 1);
    } else { msg = 'Happy New Year · ' + (season + 1); }
    document.querySelectorAll('.js-xmas-msg').forEach(function (el) { el.textContent = msg; });
    document.querySelectorAll('.js-xmas-count').forEach(function (el) { el.textContent = count; el.hidden = !count; });

    var canvas = document.createElement('canvas');
    canvas.className = 'snow'; canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d'), flakes = [], raf = 0, W = 0, H = 0, dpr = 1, running = false;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(40, W * H / 30000));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: .8 + Math.random() * 1.6,
               s: .3 + Math.random() * .6, w: Math.random() * Math.PI * 2, a: .25 + Math.random() * .4 };
    }
    function colour() { return getComputedStyle(root).getPropertyValue('--snow').trim() || '#fff'; }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colour();
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s; f.w += .012; f.x += Math.sin(f.w) * .35;
        if (f.y > H + 6) flakes[i] = f = make(false);
        ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running || reduce) return; running = true; size(); canvas.hidden = false; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); canvas.hidden = true; }

    var buttons = document.querySelectorAll('.js-snow');
    function sync() {
      var isOn = snowPref === 'on' && !reduce;
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(isOn));
        b.setAttribute('aria-label', isOn ? 'Turn snow off' : 'Turn snow on');
        var t = b.querySelector('.snow-label'); if (t) t.textContent = isOn ? 'Snow: on' : 'Snow: off';
        b.hidden = reduce;
      });
      isOn ? start() : stop();
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        snowPref = snowPref === 'on' ? 'off' : 'on';
        try { localStorage.setItem('xmas-snow', snowPref); } catch (e) {}
        sync();
      });
    });
    addEventListener('resize', function () { if (running) size(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); } else if (running) { raf = requestAnimationFrame(frame); }
    });
    sync();
  });
})();
