/* Spirit's phone app. It reads the same lists her website shows (Spirit updates them herself), keeps only her
   whole stories (never the Shorts or teasers), and plays each one from YouTube. Nobody signs in. */
(function () {
  const $ = id => document.getElementById(id);
  const when = d => new Date(d + "T12:00:00Z").toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"});
  const idOk = v => typeof v === "string" && /^[A-Za-z0-9_-]{6,20}$/.test(v);
  const isShort = s => /\/shorts\//.test(s.url || "") || /#shorts?\b/i.test(s.title || "");

  function card(s, meta) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "film";
    const pic = document.createElement("span"); pic.className = "pic";
    const img = document.createElement("img");
    img.src = "https://i.ytimg.com/vi/" + s.video_id + "/mqdefault.jpg"; img.alt = "";
    /* a film taken down or made private on YouTube has only YouTube's small grey stand-in picture: leave it out */
    const gone = () => { const box = b.parentNode; b.remove(); if (box && !box.children.length) box.dispatchEvent(new Event("empty")); };
    img.addEventListener("load", () => { if (img.naturalWidth <= 120) gone(); });
    img.addEventListener("error", gone);
    pic.append(img);
    const t = document.createElement("span"); t.className = "t"; t.textContent = s.title;
    const m = document.createElement("span"); m.className = "m"; m.textContent = meta;
    b.append(pic, t, m);
    b.addEventListener("click", () => play(s));
    return b;
  }

  function shelf(file, box, keep, meta) {
    return fetch("../" + file, {cache: "no-cache"}).then(r => r.json()).then(list => {
      if (!Array.isArray(list)) return 0;
      const seen = new Set();
      list = list.filter(s => s && idOk(s.video_id) && keep(s) && !isShort(s) && !seen.has(s.video_id) && seen.add(s.video_id));
      list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      const el = $(box); el.textContent = "";
      for (const s of list) el.append(card(s, meta(s)));
      return list.length;
    }).catch(() => 0);
  }

  shelf("movies.json", "films", s => s.full === true, s => s.date ? when(s.date) : "").then(n => {
    if (!n) $("films").innerHTML = '<p class="quiet">Her films will appear here.</p>';
  });
  $("films").addEventListener("empty", () => { $("films").innerHTML = '<p class="quiet">Her films will appear here.</p>'; });
  $("tales").addEventListener("empty", () => { $("tales-box").hidden = true; });
  shelf("stories.json", "tales", () => true, s => [s.place, s.date && when(s.date)].filter(Boolean).join(" · ")).then(n => {
    if (n) $("tales-box").hidden = false;
  });

  /* the player: the film plays inside the app, and Back (or the phone's back button) closes it */
  function play(s) {
    $("player-title").textContent = s.title;
    $("player-frame").src = "https://www.youtube-nocookie.com/embed/" + s.video_id + "?autoplay=1&playsinline=1&rel=0&modestbranding=1";
    $("player-yt").href = "https://www.youtube.com/watch?v=" + s.video_id;
    $("player").hidden = false;
    history.pushState({film: s.video_id}, "");
  }
  function stop() { $("player-frame").src = "about:blank"; $("player").hidden = true; }
  $("player-close").addEventListener("click", () => history.state && history.state.film ? history.back() : stop());
  window.addEventListener("popstate", stop);

  /* adding to the home screen */
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const dismissed = () => { try { return localStorage.getItem("spirit-install-closed") === "1"; } catch (e) { return false; } };
  $("install-close").addEventListener("click", () => {
    $("install").hidden = true; try { localStorage.setItem("spirit-install-closed", "1"); } catch (e) {}
  });
  let later = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); later = e;
    if (standalone || dismissed()) return;
    $("install-text").textContent = "Keep Spirit on your home screen, like an app.";
    $("install-btn").hidden = false; $("install").hidden = false;
  });
  $("install-btn").addEventListener("click", () => {
    if (!later) return;
    later.prompt(); later.userChoice.finally(() => { later = null; $("install").hidden = true; });
  });
  if (ios && !standalone && !dismissed()) {
    $("install-text").textContent = "To keep Spirit on your home screen: tap Share, then “Add to Home Screen”.";
    $("install").hidden = false;
  }

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
