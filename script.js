const API = "./data/plants.json";
const STORAGE = "flora-plants";

let plants = [];
let editingIndex = null;

const grid = document.getElementById("plant-grid");
const form = document.getElementById("plant-form");
const dialog = document.getElementById("plant-dialog");
const btnAdd = document.getElementById("btn-add-plant");
const btnCancel = document.getElementById("btn-cancel-dialog");
const count = document.getElementById("plants-count");
const emptyState = document.getElementById("empty-state");
const recherche = document.getElementById("search");
const btnMeteo = document.getElementById("Recherche");
const sort = document.getElementById("sort");
const categorie = document.getElementById("filter-category");
const nameInput = document.getElementById("plant-name");
const scientificInput = document.getElementById("plant-scientific");
const quantityInput = document.getElementById("plant-quantity");
const priceInput = document.getElementById("plant-price");
const imageInput = document.getElementById("plant-image");

function setText(id, text) {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
}

function checkName() {
    const ok = /^[\p{L}\s'-]{2,50}$/u.test(nameInput.value.trim());
    setText("error-name", ok ? "" : "2 à 50 caractères : lettres, espaces, tirets ou apostrophes.");
    return ok;
}

function checkScientific() {
    const value = scientificInput.value.trim();
    const ok = value === "" || /^[\p{L}\s.-]{2,80}$/u.test(value);
    setText("error-scientific", ok ? "" : "Lettres, espaces, points ou tirets uniquement.");
    return ok;
}

function checkQuantity() {
    const ok = /^\d+$/.test(quantityInput.value.trim());
    setText("error-quantity", ok ? "" : "Nombre entier positif uniquement.");
    return ok;
}

function checkPrice() {
    const ok = /^\d+(\.\d{1,2})?$/.test(priceInput.value.trim());
    setText("error-price", ok ? "" : "Prix positif avec 2 décimales maximum.");
    return ok;
}

function checkImage() {
    const value = imageInput.value.trim();
    const ok = value === "" || /^https?:\/\/\S+$/i.test(value);
    setText("error-image", ok ? "" : "L'URL doit commencer par http:// ou https://");
    return ok;
}

function validateForm() {
    const results = [checkName(), checkScientific(), checkQuantity(), checkPrice(), checkImage()];
    return !results.includes(false);
}

if (nameInput) nameInput.addEventListener("input", checkName);
if (scientificInput) scientificInput.addEventListener("input", checkScientific);
if (quantityInput) quantityInput.addEventListener("input", checkQuantity);
if (priceInput) priceInput.addEventListener("input", checkPrice);
if (imageInput) imageInput.addEventListener("input", checkImage);

function savePlants() {
    localStorage.setItem(STORAGE, JSON.stringify(plants));
}

async function loadPlants() {
    const saved = localStorage.getItem(STORAGE);

    if (saved) {
        plants = JSON.parse(saved);
    } else {
        try {
            const response = await fetch(API);

            if (!response.ok) {
                throw new Error("Erreur de chargement");
            }

            const data = await response.json();

            plants = data.plants.map(plant => ({
                ...plant,
                local: false
            }));

        } catch (error) {
            console.error(error);
            plants = [];
        }
    }

    refresh();
}

function refresh() {
    trier();
    updateTotal();
    updateStats(plants);
}

if (btnMeteo) {
    btnMeteo.addEventListener("click", function (e) {
        e.preventDefault();
        fetchDatameteo();
    });
}

async function fetchDatameteo() {
    try {
        const cityInput = document.getElementById("city");

        if (!cityInput) {
            throw new Error('Input with id="city" not found in the HTML');
        }

        const city = cityInput.value.trim();
        if (city === "") {
            throw new Error("Please enter a city name");
        }

        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        if (!geoRes.ok) throw new Error("Geocoding service error");

        const geo = await geoRes.json();

        if (!geo.results || geo.results.length === 0) {
            throw new Error("City not found");
        }

        const { latitude, longitude, name, country } = geo.results[0];

        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m&timezone=auto`);
        if (!weatherRes.ok) throw new Error("Weather service error");

        const info = await weatherRes.json();

        setText("weather-city", `${name}, ${country}`);
        setText("weather-temp", ` ${info.current.temperature_2m} °C`);
        setText("weather-rain", ` ${info.current.precipitation} mm`);
        setText("weather-wind", ` ${info.current.wind_speed_10m} km/h`);
    } catch (error) {
        console.error(error);
        setText("weather-city", error.message);
        setText("weather-temp", "");
        setText("weather-rain", "");
        setText("weather-wind", "");
    }
}

function createCard(plant) {
    const card = document.createElement("article");
    card.className = "bg-white border border-[#DFE7DC] rounded-xl flex flex-col gap-1";
    card.dataset.id = plant.id;

    const image = document.createElement("img");
    image.src = plant.image || "";
    image.alt = plant.name;
    image.className = "w-full h-48 object-cover rounded-lg";

    if (!plant.image) {
        image.classList.add("hidden");
    }

    const name = document.createElement("h3");
    name.textContent = plant.name;
    name.className = "text-xl font-bold text-[#1D3025]";

    const scientificName = document.createElement("p");
    scientificName.textContent = plant.scientificName || "Nom scientifique non disponible";
    scientificName.className = "text-sm italic text-[#66766B]";

    const category = document.createElement("p");
    category.textContent = plant.category || "Sans catégorie";
    category.className = "text-sm font-semibold text-[#527A5A]";

    const exposure = document.createElement("p");
    exposure.textContent = "Exposition : " + (plant.exposition || "Non précisée");
    exposure.className = "text-sm text-[#66766B]";

    const quantity = document.createElement("p");
    quantity.textContent = "Quantité : " + plant.quantity;
    quantity.className = "text-sm text-[#66766B]";

    if (Number(plant.quantity) <= 5) {
        quantity.textContent += " · Stock critique";
        quantity.className = "text-sm bg-red-600 w-[50%] px-1 rounded-xl text-white";
    }

    const price = document.createElement("p");
    price.textContent = plant.price + " DH";
    price.className = "text-lg font-bold text-[#1D3025]";

    const btnmod = document.createElement("button");
    btnmod.textContent = "modifier";
    btnmod.dataset.action = "modifier";
    btnmod.className = "text-sm bg-blue-600 w-[50%] px-1 rounded-md m-2 text-white";

    const btnsup = document.createElement("button");
    btnsup.textContent = "supprimer";
    btnsup.dataset.action = "supprimer";
    btnsup.className = "text-sm bg-red-600 w-[50%] px-1 rounded-md m-2 text-white";

    const con = document.createElement("div");
    con.className = "flex gap-2";
    con.append(btnmod, btnsup);

    card.append(image, name, scientificName, category, exposure, quantity, price, con);

    return card;
}

function displayPlants(list) {
    if (!grid) return;

    grid.innerHTML = "";

    list.forEach(plant => {
        grid.appendChild(createCard(plant));
    });

    if (count) {
        count.textContent = list.length + " plantes";
    }

    if (emptyState) {
        emptyState.classList.toggle("hidden", list.length > 0);
    }
}

function openDialog() {
    if (!dialog) return;
    editingIndex = null;
    setText("plant-dialog-title", "Ajouter une plante");
    dialog.showModal();
}

function closeDialog() {
    if (!dialog) return;
    dialog.close();
    editingIndex = null;
    if (form) form.reset();
    ["error-name", "error-scientific", "error-quantity", "error-price", "error-image"]
        .forEach(id => setText(id, ""));
}

if (btnAdd) btnAdd.addEventListener("click", openDialog);
if (btnCancel) btnCancel.addEventListener("click", closeDialog);

if (form) {
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!validateForm() || !form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const data = {
            name: nameInput.value.trim(),
            scientificName: scientificInput.value.trim(),
            category: document.getElementById("plant-category").value,
            exposition: document.getElementById("plant-exposure").value,
            quantity: Number(quantityInput.value),
            price: Number(priceInput.value),
            image: imageInput.value.trim()
        };

        if (editingIndex !== null) {
            plants[editingIndex] = { ...plants[editingIndex], ...data };
        } else {
            plants.push({ id: Date.now(), ...data, local: true });
        }

        savePlants();
        refresh();
        closeDialog();
    });
}

function updateTotal() {
    setText("total", plants.length);
}

function supprimerPlantes(index) {
    if (index === -1) return;

    if (confirm("Voulez-vous vraiment supprimer cet élément ?")) {
        plants.splice(index, 1);
        savePlants();
        refresh();
    }
}

function modifierPlante(index) {
    if (index === -1 || !dialog) return;

    editingIndex = index;
    const plante = plants[index];

    setText("plant-dialog-title", "Modifier une plante");
    nameInput.value = plante.name;
    scientificInput.value = plante.scientificName || "";
    quantityInput.value = plante.quantity;
    priceInput.value = plante.price;
    imageInput.value = plante.image || "";
    document.getElementById("plant-category").value = plante.category || "";
    document.getElementById("plant-exposure").value = plante.exposition || "";

    dialog.showModal();
}

if (grid) {
    grid.addEventListener("click", function (e) {
        const action = e.target.dataset.action;
        if (!action) return;

        const card = e.target.closest("article");
        const index = plants.findIndex(p => String(p.id) === card.dataset.id);

        if (action === "supprimer") supprimerPlantes(index);
        if (action === "modifier") modifierPlante(index);
    });
}

function trier() {
    const nom = recherche ? recherche.value.trim().toLowerCase() : "";
    const cat = categorie ? categorie.value : "";
    const selectedSort = sort ? sort.value : "";

    const resultat = plants.filter(plant =>
        plant.name.toLowerCase().includes(nom) &&
        (cat === "" || plant.category === cat));

    if (selectedSort === "price-asc") {
        resultat.sort((a, b) => a.price - b.price);
    } else if (selectedSort === "price-desc") {
        resultat.sort((a, b) => b.price - a.price);
    } else if (selectedSort === "quantity-asc") {
        resultat.sort((a, b) => a.quantity - b.quantity);
    } else if (selectedSort === "quantity-desc") {
        resultat.sort((a, b) => b.quantity - a.quantity);
    } else if (selectedSort === "name-asc") {
        resultat.sort((a, b) => a.name.localeCompare(b.name));
    } else if (selectedSort === "name-desc") {
        resultat.sort((a, b) => b.name.localeCompare(a.name));
    }

    displayPlants(resultat);
}

function resetFilters(event) {
    event.preventDefault();
    if (recherche) recherche.value = "";
    if (categorie) categorie.value = "";
    if (sort) sort.value = "toutes";
    trier();
}

if (recherche) recherche.addEventListener("input", trier);
if (categorie) categorie.addEventListener("change", trier);
if (sort) sort.addEventListener("change", trier);

["btn-reset-filters", "btnres"].forEach(id => {
    const button = document.getElementById(id);
    if (button) button.addEventListener("click", resetFilters);
});

loadPlants();