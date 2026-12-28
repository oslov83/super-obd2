// The rev counter in the header and the tab bar. The page works without this file.
(function () {
  var root = document.documentElement, box = document.querySelector('.dial'), svg = box.querySelector('svg');
  root.classList.add('js');
  var N = 21, NS = 'http://www.w3.org/2000/svg', C = 200, R1 = 186, R0 = 160, blocks = [], leds = [], i;
  function pt(r, a) { a *= Math.PI / 180; return (C + r * Math.cos(a)).toFixed(1) + ' ' + (C + r * Math.sin(a)).toFixed(1); }
  function el(n, at, txt) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
  for (i = 0; i < N; i++) {
    var s = 270 / N, a0 = 135 + i * s + 1.2, a1 = 135 + (i + 1) * s - 1.2;
    var p = el('path', { d: 'M' + pt(R1, a0) + 'A' + R1 + ' ' + R1 + ' 0 0 1 ' + pt(R1, a1) + 'L' + pt(R0, a1) + 'A' + R0 + ' ' + R0 + ' 0 0 0 ' + pt(R0, a0) + 'Z' });
    svg.insertBefore(p, svg.firstChild); blocks.push(p);
  }
  for (i = 0; i <= 8; i++) { var q = pt(140, 135 + i * 33.75).split(' '); svg.appendChild(el('text', { 'class': 'n', x: q[0], y: +q[1] + 5 }, i)); }
  var bar = document.querySelector('.leds');
  for (i = 0; i < 28; i++) { leds.push(document.createElement('i')); bar.appendChild(leds[i]); }

  var num = box.querySelector('.rpm'), btn = document.querySelector('.rev'), rpm = 900, down = false, last = 0, running = false;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mix(t, over) {                                  // unlit -> lit colour of one block
    var a = [63, 6, 6], b = over ? [255, 34, 34] : [255, 60, 54];
    return 'rgb(' + a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }) + ')';
  }
  function draw() {
    var over = rpm >= 6500, f = rpm / 8000;
    for (var k = 0; k < N; k++) blocks[k].style.fill = mix(Math.max(0, Math.min(1, f * N - k)), over);
    for (k = 0; k < 28; k++) leds[k].style.background = mix(f * 28 >= k + 0.5 ? 1 : 0, over);
    num.textContent = Math.round(rpm / 10) * 10;
    box.classList.toggle('over', over);
  }
  function step(t) {
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    rpm += down ? (7650 - rpm) * 2.2 * dt : (900 - rpm) * 1.6 * dt;
    draw();
    if (down || rpm > 915) requestAnimationFrame(step); else { rpm = 900; draw(); running = false; }
  }
  function go(on) {
    down = on;
    if (still) { rpm = on ? 7200 : 900; draw(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  }
  btn.hidden = false;
  btn.addEventListener('pointerdown', function (e) { btn.setPointerCapture(e.pointerId); go(true); });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { btn.addEventListener(n, function () { go(false); }); });
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(true); } });
  btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') go(false); });
  draw();

  var tabs = [].slice.call(document.querySelectorAll('.tabs button')), panes = [].slice.call(document.querySelectorAll('.pane'));
  document.querySelector('.tabs').hidden = false;
  function pick(n, focus) {
    tabs.forEach(function (b, k) { b.setAttribute('aria-selected', k === n); b.tabIndex = k === n ? 0 : -1; panes[k].hidden = k !== n; });
    if (focus) tabs[n].focus();
  }
  tabs.forEach(function (b, k) {
    b.addEventListener('click', function () { pick(k); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') pick((k + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') pick((k + tabs.length - 1) % tabs.length, true);
    });
  });
  pick(0);
})();
