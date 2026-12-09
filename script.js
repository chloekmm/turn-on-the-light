// Hi. Of course you're reading the source.
const $ = (id) => document.getElementById(id);
const room = $("room"), lamp = $("lamp"), say = $("say"), card = $("card");
const TOTAL = Object.keys(CONTENT.jokes).length;
const found = new Set();
let lit = false;

CONTENT.photos.forEach((photo, i) => {
  const button = document.createElement("button");
  button.className = "photo";
  button.style.setProperty("--tilt", [-4, 3, -2, 5, -3, 2][i % 6] + "deg");
  button.setAttribute("aria-label", "Photo: " + photo.caption);
  const src = "photos/" + photo.file;
  const img = new Image();
  img.alt = "";
  let missing = false;
  img.onerror = () => {
    missing = true;
    const empty = document.createElement("span");
    empty.className = "empty";
    empty.textContent = "Add " + photo.file;
    img.replaceWith(empty);
  };
  img.src = src;
  button.append(img);
  button.onclick = () => openCard("", photo.caption, missing ? "" : src);
  $("photos").append(button);
});

function openCard(title, note, src) {
  $("cardTitle").textContent = title;
  $("cardTitle").hidden = !title;
  $("cardNote").textContent = note;
  $("cardNote").hidden = !note;
  $("cardImg").hidden = !src;
  if (src) $("cardImg").src = src; else $("cardImg").removeAttribute("src");
  card.setAttribute("aria-label", title || "Photo");
  if (title) card.removeAttribute("aria-label");
  card.showModal();
}

function updateWords() {
  if (!lit) {
    const who = CONTENT.name ? ", " + CONTENT.name : "";
    say.textContent = `It’s dark in here${who}.\nPull the cord.`;
  } else if (found.size < TOTAL) {
    say.textContent = `Tap around. ${found.size} of ${TOTAL + 1} found.`;
  } else {
    say.textContent = "6 down. 7 is the letter.";
  }
}

function find(key) {
  found.add(key);
  if (found.size === TOTAL) $("envelope").hidden = !lit;
  updateWords();
}

function aimLight() {
  const r = room.getBoundingClientRect(), l = lamp.getBoundingClientRect();
  room.style.setProperty("--lx", l.left - r.left + l.width / 2 + "px");
  room.style.setProperty("--ly", l.top - r.top + l.height * 0.3 + "px");
}

lamp.onclick = () => {
  const cord = lamp.querySelector(".cord");
  cord.classList.add("pulled");
  setTimeout(() => cord.classList.remove("pulled"), 160);
  lit = !lit;
  aimLight();
  room.classList.toggle("lit", lit);
  lamp.setAttribute("aria-pressed", lit);
  lamp.setAttribute("aria-label", lit ? "Lamp. Pull the cord to turn it off" : "Lamp. Pull the cord to turn it on");
  $("wall").inert = !lit;
  document.querySelectorAll(".desk .thing").forEach((el) => (el.inert = !lit));
  $("envelope").hidden = !(lit && found.size === TOTAL);
  if (lit && !found.has("lamp")) {
    find("lamp");
    setTimeout(() => lit && !card.open && openCard(CONTENT.jokes.lamp.title, CONTENT.jokes.lamp.note), 1500);
  }
  updateWords();
};

document.querySelectorAll("[data-joke]").forEach((el) => {
  el.onclick = () => {
    const joke = CONTENT.jokes[el.dataset.joke];
    openCard(joke.title, joke.note);
    find(el.dataset.joke);
  };
});

$("envelope").onclick = () => {
  const { title, body, signoff } = CONTENT.letter;
  openCard(title, body + "\n\n" + signoff);
  say.textContent = "7 of 7.";
};

$("close").onclick = () => card.close();
card.onclick = (e) => { if (e.target === card) card.close(); };

// Type 6 then 7.
let last = "";
addEventListener("keydown", (e) => {
  if (last === "6" && e.key === "7") {
    room.classList.remove("sixseven");
    void room.offsetWidth;
    room.classList.add("sixseven");
  }
  last = e.key;
});

addEventListener("resize", aimLight);
aimLight();
updateWords();
console.log("%cOf course you opened the console.", "font-size:18px;color:#e5486d");
console.log("Click the page, then type 67.");
