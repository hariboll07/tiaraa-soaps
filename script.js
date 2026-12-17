const price = 99;
const whatsappNumber = "918374771603"; // Business number including country code, digits only
const el = id => document.getElementById(id);
const cart = el("cart");
let selected = 1;
let bars = Number(localStorage.getItem("tiaraa-papaya")) || 0;

function selectQty(delta) {
  selected = Math.max(1, selected + delta);
  el("qty").textContent = selected;
  el("amount").textContent = "₹" + selected * price;
}

function updateBag(quantity) {
  bars = Math.max(0, quantity);
  localStorage.setItem("tiaraa-papaya", bars);
  el("count").textContent = bars > 99 ? "99+" : bars;
  el("count").parentElement.setAttribute("aria-label", `Shopping bag, ${bars} ${bars === 1 ? "item" : "items"}`);
  el("units").textContent = bars;
  el("empty").hidden = bars > 0;
  el("order").hidden = !bars;
  const total = "₹" + price * bars;
  el("subtotal").textContent = total;
  const message = bars
    ? `Hello Tiaraa! I'd like to order Tiaraa Papaya Soap (125 g).\nQuantity: ${bars} × ₹${price}\nSubtotal: ${total}\nPlease confirm availability and delivery charges.`
    : "Hello Tiaraa! Is the 125 g Papaya Soap available?";
  el("whatsapp").href = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message);
}

function openBag() {
  cart.showModal();
}

function add() {
  updateBag(bars + selected);
  selectQty(1 - selected);
  openBag();
}

updateBag(bars);

function searchSoap() {
  el("search").showModal();
}
function filterSoap(value) {
  const match = "tiaraa papaya soap 125 g ₹99".includes(value.trim().toLowerCase().replace(/125g/g, "125 g"));
  el("results").querySelector("a").hidden = !match;
  el("results").querySelector("p").hidden = match;
}

// Public footer details. Use full profile URLs for Facebook and Instagram.
const address = "RR Entrepreneurs\nKankipadu, Krishna District\nAndhra Pradesh – 521151, India";
const contact = {
  office: address,
  shopAddress: address,
  phone: "+91 8374771603",
  alternate: "+91 7995004155",
  email: "tiaraanaturals@gmail.com",
  facebook: "",
  instagram: ""
};

for (const key of ["office", "shopAddress", "phone", "alternate", "email"]) {
  el(key).textContent = contact[key];
}
for (const key of ["phone", "alternate"]) {
  el(key).href = "tel:" + contact[key].replace(/[^+0-9]/g, "");
}
if (contact.email) el("email").href = "mailto:" + contact.email;
for (const key of ["facebook", "instagram", "gmail"]) {
  const link = el(key);
  const url = key === "gmail" ? el("email").getAttribute("href") : contact[key];
  if (url) {
    link.href = url;
    link.title = link.getAttribute("aria-label");
  } else {
    link.setAttribute("aria-disabled", "true");
    link.title = link.getAttribute("aria-label") + " · Coming soon";
  }
}

el("why-toggle").addEventListener("click", function () {
  const expanded = this.getAttribute("aria-expanded") !== "true";
  this.setAttribute("aria-expanded", String(expanded));
  this.textContent = expanded ? "Read less" : "Read more";
  el("more-copy").hidden = !expanded;
});

// Product gallery
const slides = el("slides");
const dots = [...el("dots").children];
// A copy of the first slide keeps the automatic loop moving forward.
const loopStart = slides.firstElementChild.cloneNode(true);
loopStart.setAttribute("aria-hidden", "true");
slides.append(loopStart);
let current = 0;
const viewer = el("viewer");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let timer;
function schedule() {
  clearTimeout(timer);
  if (!motion.matches && !viewer.open && !document.hidden) {
    timer = setTimeout(() => showPhoto(current + 1), 5000);
  }
}
function showPhoto(index) {
  if (index === dots.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    slides.animate([
      {transform: "translateX(-" + current * 100 + "%)"},
      {transform: "translateX(-" + index * 100 + "%)"}
    ], {duration: 500, easing: "ease-in-out"});
    slides.style.transition = "none";
    slides.style.transform = "translateX(0%)";
    void slides.offsetWidth;
    slides.style.transition = "";
  }
  current = (index + dots.length) % dots.length;
  slides.style.transform = "translateX(-" + current * 100 + "%)";
  dots.forEach((dot, i) => {
    dot.setAttribute("aria-current", String(i === current));
    slides.children[i].setAttribute("aria-hidden", String(i !== current));
  });
  schedule();
}
el("enlarge").onclick = () => {
  const photo = slides.children[current];
  clearTimeout(timer);
  el("largePhoto").src = photo.src;
  el("largePhoto").alt = photo.alt;
  viewer.showModal();
};
el("dismissPhoto").onclick = () => viewer.close();
viewer.addEventListener("close", schedule);
motion.addEventListener("change", schedule);
el("prev").onclick = () => showPhoto(current - 1);
el("next").onclick = () => showPhoto(current + 1);
dots.forEach((dot, i) => dot.onclick = () => showPhoto(i));
let startX;
slides.addEventListener("touchstart", e => { startX = e.touches[0].clientX; clearTimeout(timer); }, {passive:true});
slides.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX;
  showPhoto(current + (Math.abs(dx) < 45 ? 0 : dx < 0 ? 1 : -1));
});
slides.addEventListener("touchcancel", schedule);
document.addEventListener("visibilitychange", schedule);
schedule();
