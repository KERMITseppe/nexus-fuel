// De reservering: het formulier telt één reservering op een gratis teller (alleen een getal, geen naam
// of mailadres) en toont dan in een pop-up het nummer. Je gegevens gaan nergens heen tot jij op
// "Stuur je gegevens naar Nexus" drukt: dat opent een mail naar Seppe met alles al ingevuld.
const COUNTER = "https://abacus.jasoncameron.dev/hit/nexus-fuel-kermitseppe/reserveringen";
const TO = "r1095571@student.thomasmore.be";

const form = document.getElementById("form");
const send = document.getElementById("send");
const status = document.getElementById("status");
const pop = document.getElementById("pop");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const naam = form.naam.value.trim(), mail = form.mail.value.trim(), model = form.model.value, bericht = form.bericht.value.trim();

  send.disabled = true;
  status.textContent = "Even reserveren...";
  let nummer = null;
  try {
    const r = await fetch(COUNTER, { cache: "no-store" });
    if (r.ok) nummer = (await r.json()).value;
  } catch (err) { /* geen verbinding met de teller */ }
  send.disabled = false;

  if (!Number.isFinite(nummer)) {
    status.textContent = "De teller is nu niet bereikbaar. Probeer het zo meteen nog eens.";
    return;
  }
  status.textContent = "";

  document.getElementById("num").textContent = nummer;
  document.getElementById("pop-model").textContent = model;
  const body = `Naam: ${naam}\nE-mail: ${mail}\nModel: ${model}\nReservering nummer: ${nummer}\n\n${bericht}`;
  document.getElementById("mailbtn").href =
    `mailto:${TO}?subject=${encodeURIComponent(`Reservering ${nummer}: ${model}`)}&body=${encodeURIComponent(body)}`;
  pop.showModal();
});

// "Stuur je gegevens naar Nexus": de mail gaat open, er valt confetti in de kleuren van Nexus,
// de pop-up gaat dicht en daarna ga je terug naar de home pagina.
// De pagina doet het zelf in deze volgorde, zodat het ook werkt als de gsm geen mail-app opent:
// de pop-up dicht, confetti, dan de mail, dan terug naar home.
document.getElementById("mailbtn").addEventListener("click", (e) => {
  e.preventDefault();
  const mailto = e.currentTarget.href;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  pop.close();
  if (!still) confetti();
  setTimeout(() => { location.href = mailto; }, 300);
  setTimeout(() => { location.href = "./"; }, still ? 900 : 2400);
});

function confetti() {
  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10";
  document.body.appendChild(c);
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr);
  const colours = ["#fe7f9c", "#f1ebf5", "#e8402a", "#ffb300", "#4fc3f7"];
  const bits = Array.from({ length: 160 }, (_, i) => ({
    x: W / 2 + (Math.random() - 0.5) * 60, y: H * 0.45,
    vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 12,
    w: 6 + Math.random() * 6, h: 3 + Math.random() * 5,
    a: Math.random() * Math.PI, va: (Math.random() - 0.5) * 0.4,
    col: colours[i % colours.length],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, W, H);
    g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1.6) / 0.6);
    for (const b of bits) {
      b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.a += b.va;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.col;
      g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
    }
    if (t < 2.2) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

document.getElementById("close").addEventListener("click", () => pop.close());
pop.addEventListener("click", (e) => { if (e.target === pop) pop.close(); });
