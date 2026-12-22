const DEST_EMAIL = "bandyrakoto@gmail.com";

const FALLBACK_PIZZAS = [
  { id: "margherita", nom: "Margherita", prix: 18000, ingredients: "Sauce tomate, mozzarella, basilic frais", image: "assets/margherita.webp" },
  { id: "reine", nom: "Reine", prix: 22000, ingredients: "Sauce tomate, mozzarella, jambon, champignons", image: "assets/reine.webp" },
  { id: "pepperoni", nom: "Pepperoni", prix: 24000, ingredients: "Sauce tomate, mozzarella, pepperoni croustillant", image: "assets/pepperoni.webp" },
  { id: "quatre-fromages", nom: "Quatre Fromages", prix: 25000, ingredients: "Mozzarella, emmental, gorgonzola, parmesan", image: "assets/quatre-fromages.webp" },
  { id: "calzone", nom: "Calzone", prix: 24000, ingredients: "Pizza chausson : tomate, jambon, champignons, œuf, fromage", image: "assets/calzone.webp" },
  { id: "hawaienne", nom: "Hawaïenne", prix: 22000, ingredients: "Sauce tomate, mozzarella, jambon, ananas", image: "assets/hawaienne.webp" },
  { id: "poulet-bbq", nom: "Poulet BBQ", prix: 25000, ingredients: "Poulet mariné, sauce barbecue, oignons rouges, mozzarella", image: "assets/poulet-bbq.webp" },
  { id: "vegetarienne", nom: "Végétarienne", prix: 20000, ingredients: "Poivrons, champignons, olives noires, oignons, tomates", image: "assets/vegetarienne.webp" },
  { id: "fruits-de-mer", nom: "Fruits de Mer", prix: 28000, ingredients: "Crevettes, calamars, ail, persil, mozzarella", image: "assets/fruits-de-mer.webp" },
  { id: "orientale", nom: "Orientale", prix: 24000, ingredients: "Merguez, poivrons, oignons, œuf, épices douces", image: "assets/orientale.webp" }
];

function formatAr(price) {
  return `${Number(price).toLocaleString("fr-FR").replace(/\u202f/g, " ")} Ar`;
}

function createObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".pizza-card, .reveal").forEach((el) => observer.observe(el));
}

function renderPizzas(pizzas, usedFallback = false) {
  const grid = document.getElementById("pizza-grid");
  const select = document.getElementById("pizza-select");
  if (!grid) return;

  grid.innerHTML = "";

  if (usedFallback) {
    const notice = document.createElement("p");
    notice.className = "fallback-notice";
    notice.textContent = "Carte chargée en mode secours (vérifiez data.json si vous ouvrez le fichier en local).";
    grid.before(notice);
  }

  if (select) {
    select.innerHTML = "";
  }

  pizzas.forEach((pizza) => {
    const formattedPrice = formatAr(pizza.prix);

    const card = document.createElement("article");
    card.className = "pizza-card";

    const thumb = document.createElement("div");
    thumb.className = "pizza-thumb";

    const img = document.createElement("img");
    img.src = pizza.image;
    img.alt = `Pizza ${pizza.nom}`;
    img.loading = "lazy";
    thumb.appendChild(img);

    const body = document.createElement("div");
    body.className = "pizza-body";

    const top = document.createElement("div");
    top.className = "pizza-top";

    const title = document.createElement("h3");
    title.textContent = pizza.nom;

    const price = document.createElement("span");
    price.className = "pizza-price";
    price.textContent = formattedPrice;

    top.append(title, price);

    const desc = document.createElement("p");
    desc.className = "pizza-desc";
    desc.textContent = pizza.ingredients;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn pizza-btn";
    btn.textContent = "Choisir cette pizza";
    btn.addEventListener("click", () => {
      if (select) {
        select.value = `${pizza.nom} (${formattedPrice})`;
      }
      document.getElementById("commande")?.scrollIntoView({ behavior: "smooth" });
    });

    body.append(top, desc, btn);
    card.append(thumb, body);
    grid.appendChild(card);

    if (select) {
      const option = document.createElement("option");
      option.value = `${pizza.nom} (${formattedPrice})`;
      option.textContent = `${pizza.nom} — ${formattedPrice}`;
      select.appendChild(option);
    }
  });

  createObserver();
}

async function loadMenu() {
  try {
    const res = await fetch("data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP error");
    const data = await res.json();
    if (!Array.isArray(data.pizzas) || data.pizzas.length === 0) {
      throw new Error("Invalid data");
    }
    renderPizzas(data.pizzas, false);
  } catch {
    renderPizzas(FALLBACK_PIZZAS, true);
  }
}

function initOrderForm() {
  const form = document.getElementById("order-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const pizza = document.getElementById("pizza-select")?.value || "";
    const qty = document.getElementById("quantity")?.value || "1";
    const mode = document.getElementById("mode")?.value || "";
    const name = document.getElementById("client-name")?.value.trim() || "";
    const address = document.getElementById("client-address")?.value.trim() || "";

    const subject = encodeURIComponent(`Commande Tana Pizza — ${pizza} x${qty}`);
    const body = encodeURIComponent(
      [
        "Bonjour Tana Pizza,",
        "",
        `Nom : ${name}`,
        `Pizza : ${pizza}`,
        `Quantité : ${qty}`,
        `Mode : ${mode}`,
        `Adresse / Remarque : ${address || "Non précisée"}`,
        "",
        "Merci de confirmer la disponibilité avant préparation."
      ].join("\n")
    );

    window.location.href = `mailto:${DEST_EMAIL}?subject=${subject}&body=${body}`;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadMenu();
  initOrderForm();
});