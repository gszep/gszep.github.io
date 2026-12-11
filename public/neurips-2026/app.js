(() => {
  "use strict";
  const slides = [...document.querySelectorAll(".slide")];
  const panels = [...document.querySelectorAll(".panel")];
  let current = 0, activePanel = null;
  const $ = id => document.getElementById(id);
  const top = () => window.scrollTo({top:0, behavior:"instant"});
  function show(index, updateHash = true) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    activePanel = null;
    panels.forEach(p => p.hidden = true);
    $("deck").hidden = false;
    slides.forEach((s, i) => s.hidden = i !== current);
    $("previous").disabled = current === 0;
    $("next").disabled = current === slides.length - 1;
    $("position").textContent = `${current + 1} / ${slides.length}`;
    document.querySelector("#progress span").style.width = `${(current + 1) / slides.length * 100}%`;
    if (updateHash) history.replaceState(null,"",`#${slides[current].id}`);
    $("announcement").textContent = slides[current].querySelector("h1").textContent;
    top();
  }
  function panel(id) {
    if (!panels.some(p => p.id === id)) return;
    activePanel = id;
    $("deck").hidden = true;
    panels.forEach(p => p.hidden = p.id !== id);
    $("position").textContent = "Follow-up";
    $("previous").disabled = false;
    $("next").disabled = true;
    history.replaceState(null,"",`#${id}`); top();
  }
  document.querySelectorAll("[data-panel]").forEach(b => b.addEventListener("click", e => {e.preventDefault();panel(b.dataset.panel);}));
  document.querySelectorAll(".close-panel").forEach(b => b.addEventListener("click", () => show(current)));
  document.querySelector("[data-home]").addEventListener("click",e => {e.preventDefault();show(0);});
  $("previous").addEventListener("click", () => show(activePanel ? current : current - 1));
  $("next").addEventListener("click", () => show(current + 1));
  async function fullscreen() {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {await document.documentElement.requestFullscreen();} catch { $("announcement").textContent = "Fullscreen is unavailable; slide controls still work."; }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      try {await document.exitFullscreen();} catch {}
    } else $("announcement").textContent = "Fullscreen is unavailable in this browser; use the regular view.";
  }
  $("fullscreen").addEventListener("click", fullscreen);
  document.addEventListener("fullscreenchange",() => {$("fullscreen").textContent = document.fullscreenElement ? "Exit fullscreen" : "Fullscreen";});
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === "Escape" && activePanel) {e.preventDefault();show(current);return;}
    if (activePanel) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") {e.preventDefault();show(current + 1);}
    if (e.key === "ArrowLeft" || e.key === "PageUp") {e.preventDefault();show(current - 1);}
    if (e.key === "Home") {e.preventDefault();show(0);}
    if (e.key === "End") {e.preventDefault();show(slides.length - 1);}
    if (e.key.toLowerCase() === "f") fullscreen();
  });
  const topics = [...document.querySelectorAll(".topic")];
  function filter() {
    const q = $("topic-search").value.trim().toLowerCase();
    topics.forEach(t => t.hidden = !t.dataset.search.includes(q));
    document.querySelectorAll(".topic-group").forEach(g => g.hidden = ![...g.querySelectorAll(".topic")].some(t => !t.hidden));
    $("search-count").textContent = `${topics.filter(t=>!t.hidden).length} of ${topics.length} grouped entries`;
  }
  $("topic-search").addEventListener("input", filter);
  filter();
  function routeFromHash() {
    const hash = location.hash.slice(1), found = slides.findIndex(s=>s.id===hash);
    if (panels.some(p=>p.id===hash)) panel(hash);
    else show(found >= 0 ? found : 0, false);
  }
  window.addEventListener("hashchange", routeFromHash);
  routeFromHash();
})();
