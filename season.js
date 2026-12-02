/* Spirit's seasons: a quiet look for her website that follows the time of year.
   Winter and Christmas bring slow snow and a cooler night; spring a few drifting petals; summer fireflies;
   autumn falling leaves. Never more than a few slow, faint shapes, none at all for visitors who ask their
   device for less motion, and nothing that covers the words. Try one with ?season=christmas (winter, spring,
   summer, autumn, none). */
(function () {
  var now = new Date(), m = now.getMonth() + 1, d = now.getDate();
  var s = (m === 12 || (m === 1 && d <= 6)) ? "christmas" : (m <= 2) ? "winter" : (m <= 5) ? "spring" : (m <= 8) ? "summer" : "autumn";
  var q = /[?&]season=([a-z]+)/.exec(location.search);
  if (q) s = q[1];
  var looks = {
    christmas: {night: "#101a26", night2: "#182534", glow: "#24364a", gold: "#e3c078", gold2: "#f6dc9c", shape: "snow", n: 26,
                note: "A winter of old stories: A Christmas Carol and The Snow Queen, read slowly for sleep."},
    winter:    {night: "#111925", night2: "#192331", glow: "#223246", gold: "#d9b36a", gold2: "#f0cf8a", shape: "snow", n: 18,
                note: "Winter tales for long nights."},
    spring:    {night: "#141a1c", night2: "#1b2426", glow: "#24322f", gold: "#d9b36a", gold2: "#f0cf8a", shape: "petal", n: 10, note: ""},
    summer:    {night: "#15151f", night2: "#1d1d2b", glow: "#262338", gold: "#dfb866", gold2: "#f3d48c", shape: "firefly", n: 12, note: ""},
    autumn:    {night: "#1a1614", night2: "#241d19", glow: "#33261d", gold: "#dda85c", gold2: "#f0c684", shape: "leaf", n: 10, note: ""}
  };
  var k = looks[s];
  if (!k) return;
  var root = document.documentElement;
  root.style.setProperty("--night", k.night);
  root.style.setProperty("--night-2", k.night2);
  root.style.setProperty("--gold", k.gold);
  root.style.setProperty("--gold-2", k.gold2);
  root.setAttribute("data-season", s);
  var css = "body{background:radial-gradient(ellipse at top," + k.glow + " 0%," + k.night + " 60%)}" +
    "#season-sky{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}" +
    "#season-sky i{position:absolute;top:-4vh;display:block;will-change:transform}" +
    ".s-snow{width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(255,255,255,.8)}" +
    ".s-petal{width:9px;height:6px;border-radius:80% 10% 80% 10%;background:#f3c9d3}" +
    ".s-leaf{width:11px;height:7px;border-radius:80% 10% 80% 10%;background:#d98a3d}" +
    ".s-firefly{width:4px;height:4px;border-radius:50%;background:#ffe9a6;box-shadow:0 0 10px 3px rgba(255,225,140,.7)}" +
    "@keyframes s-fall{to{transform:translate3d(var(--dx),108vh,0) rotate(var(--rot))}}" +
    "@keyframes s-glow{0%,100%{opacity:0}50%{opacity:.75}}" +
    "@keyframes s-roam{to{transform:translate3d(var(--dx),var(--dy),0)}}" +
    "#season-note{text-align:center;font-style:italic;color:" + k.gold2 + ";font-size:1.05rem;margin:1.2rem auto 1.3rem;max-width:36ch}" +
    "#season-note:before,#season-note:after{content:' \\2726 ';opacity:.7}" +
    (s === "christmas" ? ".portrait{box-shadow:0 0 0 2px " + k.gold + ",0 0 34px rgba(190,220,255,.35),0 10px 40px rgba(0,0,0,.6)}" : "");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  function ready(f) { if (document.readyState !== "loading") f(); else document.addEventListener("DOMContentLoaded", f); }
  ready(function () {
    /* her gift tales: one quiet line at the top of every page, only while links.json offers it and until its last day */
    if (window.fetch) fetch("/links.json", {cache: "no-cache"}).then(function (r) { return r.json(); }).then(function (l) {
      var g = l && l.gift, today = new Date().toISOString().slice(0, 10);
      if (!g || !/^https:\/\//.test(g.url || "") || !g.until || today > g.until || document.getElementById("gift-line")) return;
      var a = document.createElement("a");
      a.id = "gift-line"; a.href = g.url; a.rel = "noopener";
      a.textContent = "Give a bedtime tale as a gift: a tale read for someone you love, sent on the day you choose.";
      a.style.cssText = "display:block;position:relative;z-index:2;text-align:center;padding:.7rem 1rem;font-size:1rem;" +
        "text-decoration:none;color:" + k.night + ";background:" + k.gold2 + ";";
      document.body.insertBefore(a, document.body.firstChild);
    }).catch(function () {});
    if (k.note) {
      var lead = document.querySelector(".intro .schedule");      /* the front page only */
      if (lead && !document.getElementById("season-note")) {
        var p = document.createElement("p");
        p.id = "season-note";
        p.textContent = k.note;
        lead.parentNode.insertBefore(p, lead.nextSibling);
      }
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var sky = document.createElement("div");
    sky.id = "season-sky";
    sky.setAttribute("aria-hidden", "true");
    var still = /[?&]still=1/.test(location.search);       /* for a picture of the look: shapes spread out, not moving */
    var count = window.innerWidth < 600 ? Math.ceil(k.n / 2) : k.n;      /* fewer on a phone */
    for (var i = 0; i < count; i++) {
      var e = document.createElement("i"), r = Math.random;
      e.className = "s-" + k.shape;
      e.style.left = (r() * 100).toFixed(1) + "vw";
      var size = 0.6 + r() * 0.9;
      e.style.opacity = (0.25 + r() * 0.45).toFixed(2);
      if (k.shape === "firefly") {
        e.style.top = (10 + r() * 75).toFixed(1) + "vh";
        e.style.setProperty("--dx", (r() * 16 - 8).toFixed(1) + "vw");
        e.style.setProperty("--dy", (r() * 12 - 6).toFixed(1) + "vh");
        e.style.animation = "s-roam " + (16 + r() * 14).toFixed(1) + "s ease-in-out " + (-r() * 20).toFixed(1) + "s infinite alternate, s-glow " +
          (5 + r() * 6).toFixed(1) + "s ease-in-out " + (-r() * 8).toFixed(1) + "s infinite";
        if (still) { e.style.animation = "none"; }
      } else {
        e.style.transform = "scale(" + size.toFixed(2) + ")";
        e.style.setProperty("--dx", (r() * 14 - 7).toFixed(1) + "vw");
        e.style.setProperty("--rot", (k.shape === "snow" ? 0 : Math.round(r() * 540 - 270)) + "deg");
        var dur = (k.shape === "snow" ? 22 : 26) + r() * 22;
        e.style.animation = "s-fall " + dur.toFixed(1) + "s linear " + (-r() * dur).toFixed(1) + "s infinite";
        if (still) { e.style.animation = "none"; e.style.top = (r() * 96).toFixed(1) + "vh"; }
      }
      sky.appendChild(e);
    }
    document.body.appendChild(sky);
  });
})();
