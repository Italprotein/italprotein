/* Measured, seamless marquee loops; every moving group has enough content
   to cover the complete visible rail, including on wide monitors. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const configs = [
    [".announcement-marquee .marquee-window",".marquee-track",".marquee-group",54],
    [".network-rail",".network-track",".network-group",43],
    [".research-rail",".research-track",".research-group",45],
    [".nda-name-rail",".nda-name-track",".nda-name-group",43]
  ];
  function start(viewport, trackSelector, groupSelector, speed) {
    let track = viewport.querySelector(trackSelector);
    // The dynamically created NDA rail has groups directly inside its viewport.
    if (!track && groupSelector === ".nda-name-group") {
      const groups = Array.from(viewport.children).filter(el => el.matches(groupSelector));
      if (!groups.length) return;
      track = document.createElement("div");
      track.className = "nda-name-track";
      viewport.appendChild(track);
      groups.forEach(el => track.appendChild(el));
    }
    if (!track || track.dataset.loopReady) return;
    const groups = Array.from(track.children).filter(el => el.matches(groupSelector));
    const first = groups[0];
    if (!first || !first.children.length) return;
    const originals = Array.from(first.children).filter(el=>!el.hasAttribute("data-seamless-copy"));
    if (!originals.length) return;
    if (groupSelector === ".research-group") originals.forEach((el,i)=>el.dataset.tone=String(i%3));
    track.dataset.loopReady = "true";
    viewport.dataset.loopViewport = "true";
    first.dataset.loopGroup = "true";
    first.removeAttribute("aria-hidden");
    first.inert = false;
    groups.slice(1).forEach(el=>el.remove());
    // Eager loading avoids logos appearing late on already-moving cards.
    originals.forEach(el=>el.querySelectorAll("img").forEach(img=>img.loading="eager"));
    let queued = false, needsForce = false, lastWidth = -1;
    function copy(el) {
      const node=el.cloneNode(true);
      node.dataset.seamlessCopy="";
      node.setAttribute("aria-hidden","true");
      node.inert=true;
      node.removeAttribute("id");
      node.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));
      node.querySelectorAll("img").forEach(img=>img.loading="eager");
      return node;
    }
    function rebuild(force=false) {
      queued=false;
      const width=viewport.clientWidth;
      if(width<=0 || (!force && Math.abs(width-lastWidth)<1))return;
      lastWidth=width;
      track.style.setProperty("animation","none","important");
      track.querySelectorAll("[data-loop-duplicate]").forEach(el=>el.remove());
      first.querySelectorAll("[data-seamless-copy]").forEach(el=>el.remove());
      if(reduced.matches){track.style.removeProperty("--loop-distance");return;}
      let groupWidth=first.getBoundingClientRect().width;
      if(groupWidth<=0){lastWidth=-1;return;}
      // Add full runs, not partial runs. The trailing group spacing is included.
      const repeats=Math.max(1,Math.ceil((width+48)/groupWidth));
      for(let n=1;n<repeats;n++)originals.forEach(el=>first.appendChild(copy(el)));
      const second=first.cloneNode(true);
      second.dataset.loopDuplicate="";
      second.setAttribute("aria-hidden","true");
      second.inert=true;
      second.removeAttribute("id");
      second.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));
      track.appendChild(second);
      // Measure actual distance between group starts, not an assumed percentage.
      const distance=second.getBoundingClientRect().left-first.getBoundingClientRect().left;
      if(distance<=0){lastWidth=-1;return;}
      track.style.setProperty("--loop-distance",distance+"px");
      track.style.setProperty("--loop-duration",Math.max(8,distance/speed)+"s");
      void track.offsetWidth;
      track.style.removeProperty("animation");
    }
    function schedule(force=false){
      needsForce=needsForce||force;
      if(queued)return;
      queued=true;requestAnimationFrame(()=>{const f=needsForce;needsForce=false;rebuild(f);});
    }
    rebuild(true);
    if("ResizeObserver" in window)new ResizeObserver(()=>schedule()).observe(viewport);
    else addEventListener("resize",()=>schedule(),{passive:true});
    if(document.fonts?.ready)document.fonts.ready.then(()=>schedule(true));
    if(reduced.addEventListener)reduced.addEventListener("change",()=>schedule(true));
    else reduced.addListener(()=>schedule(true));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule(true);});
  }
  function init(){configs.forEach(([v,t,g,s])=>document.querySelectorAll(v).forEach(el=>start(el,t,g,s)));}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
