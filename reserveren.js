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

document.getElementById("close").addEventListener("click", () => pop.close());
pop.addEventListener("click", (e) => { if (e.target === pop) pop.close(); });
