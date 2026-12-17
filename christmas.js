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

    try { localStorage.removeItem('xmas-snow'); } catch (e) {}
  });
})();
