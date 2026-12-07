const API = "./data/plants.json";
const STORAGE = "flora-plants";

let plants = [];
let editingIndex = null;

const totalprods = document.getElementById("totaleprod");
const grid = document.getElementById("plant-grid");
const form = document.getElementById("plant-form");
const dialog = document.getElementById("plant-dialog");
const btnAdd = document.getElementById("btn-add-plant");
const btnCancel = document.getElementById("btn-cancel-dialog");
const btnClose = document.getElementById("btn-close-dialog");
const count = document.getElementById("plants-count");
const emptyState = document.getElementById("empty-state");
const totale = document.getElementById("total-plante");
const totalplnts = document.getElementById("totalplnt");
const critic = document.getElementById("critical-count");
const recherche = document.getElementById("search");
const btnMeteo = document.getElementById("Recherche");
const sort = document.getElementById("sort");
const categorie = document.getElementById("filter-category");
const btnReset = document.getElementById("btn-reset-filters");
const btnRes = document.getElementById("btnres");
const nameInput = document.getElementById("plant-name");
const scientificInput = document.getElementById("plant-scientific");
const quantityInput = document.getElementById("plant-quantity");
const priceInput = document.getElementById("plant-price");
const imageInput = document.getElementById("plant-image");

function checkName() {
    const error = document.getElementById("error-name");
    const ok = /^[\p{L}\s'-]{2,50}$/u.test(nameInput.value.trim());
    if (error) error.textContent = ok ? "" : "2 à 50 caractères : lettres, espaces, tirets ou apostrophes.";
    return ok;
}

function checkScientific() {
    const error = document.getElementById("error-scientific");
    const value = scientificInput.value.trim();
    const ok = value === "" || /^[\p{L}\s.-]{2,80}$/u.test(value);
    if (error) error.textContent = ok ? "" : "Lettres, espaces, points ou tirets uniquement.";
    return ok;
}

function checkQuantity() {
    const error = document.getElementById("error-quantity");
    const ok = /^\d+$/.test(quantityInput.value.trim());
    if (error) error.textContent = ok ? "" : "Nombre entier positif uniquement.";
    return ok;
}

function checkPrice() {
    const error = document.getElementById("error-price");
    const ok = /^\d+(\.\d{1,2})?$/.test(priceInput.value.trim());
    if (error) error.textContent = ok ? "" : "Prix positif avec 2 décimales maximum.";
    return ok;
}

function checkImage() {
    const error = document.getElementById("error-image");
    const value = imageInput.value.trim();
    const ok = value === "" || /^https?:\/\/\S+$/i.test(value);
    if (error) error.textContent = ok ? "" : "L'URL doit commencer par http:// ou https://";
    return ok;
}

function validateForm() {
    const nameOk = checkName();
    const scientificOk = checkScientific();
    const quantityOk = checkQuantity();
    const priceOk = checkPrice();
    const imageOk = checkImage();
    return nameOk && scientificOk && quantityOk && priceOk && imageOk;
}

function clearErrors() {
    const errorName = document.getElementById("error-name");
    const errorScientific = document.getElementById("error-scientific");
    const errorQuantity = document.getElementById("error-quantity");
    const errorPrice = document.getElementById("error-price");
    const errorImage = document.getElementById("error-image");
    if (errorName) errorName.textContent = "";
    if (errorScientific) errorScientific.textContent = "";
    if (errorQuantity) errorQuantity.textContent = "";
    if (errorPrice) errorPrice.textContent = "";
    if (errorImage) errorImage.textContent = "";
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
    const infor = document.getElementById("weather-city");
    const temp = document.getElementById("weather-temp");
    const prec = document.getElementById("weather-rain");
    const wind = document.getElementById("weather-wind");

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

        if (!geoRes.ok) {
            throw new Error("Erreur de chargement");
        }

        const geo = await geoRes.json();

        if (!geo.results || geo.results.length === 0) {
            throw new Error("City not found");
        }

        const { latitude, longitude, name, country } = geo.results[0];

        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m&timezone=auto`);

        if (!weatherRes.ok) {
            throw new Error("Erreur de chargement");
        }

        const info = await weatherRes.json();

        if (infor) infor.textContent = `${name}, ${country}`;
        if (temp) temp.textContent = ` ${info.current.temperature_2m} °C`;
        if (prec) prec.textContent = ` ${info.current.precipitation} mm`;
        if (wind) wind.textContent = ` ${info.current.wind_speed_10m} km/h`;
    } catch (error) {
        console.error(error);
        if (infor) infor.textContent = error.message;
        if (temp) temp.textContent = "";
        if (prec) prec.textContent = "";
        if (wind) wind.textContent = "";
        infor.textContent = "check you internet"

        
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
    btnmod.className = "text-sm bg-blue-600 w-[50%] px-1 rounded-md m-2 text-white";

    const btnsup = document.createElement("button");
    btnsup.textContent = "supprimer";
    btnsup.className = "text-sm bg-red-600 w-[50%] px-1 rounded-md m-2 text-white";

    const con = document.createElement("div");
    con.className = "flex gap-2";
    con.append(btnmod, btnsup);

    card.append(
        image,
        name,
        scientificName,
        category,
        exposure,
        quantity,
        price,
        con
    );

    return card;
}

function displayPlants(plants) {
    if (!grid) return;

    grid.innerHTML = "";

    plants.forEach(plant => {
        grid.appendChild(createCard(plant));
    });

    if (count) {
        count.textContent = plants.length + " plantes";
    }

    if (emptyState) {
        emptyState.classList.toggle("hidden", plants.length > 0);
    }
}

function openDialog() {
    if (dialog) {
        editingIndex = null;
        document.getElementById("plant-dialog-title").textContent = "Ajouter une plante";
        dialog.showModal();
    }
}

function closeDialog() {
     
        dialog.close();
        editingIndex = null;
        if (form) form.reset();
        clearErrors();

    
}

if (btnAdd) {
    btnAdd.addEventListener("click", openDialog);
}

if (btnCancel) {
    btnCancel.addEventListener("click", closeDialog);
}

if (btnClose) {
    btnClose.addEventListener("click", closeDialog);
}

if (form) {
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!validateForm() || !form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const plant = {
            id: Date.now(),
            name: nameInput.value.trim(),
            scientificName: scientificInput.value.trim(),
            category: document.getElementById("plant-category").value,
            exposition: document.getElementById("plant-exposure").value,
            quantity: Number(quantityInput.value),
            price: Number(priceInput.value),
            image: imageInput.value.trim(),
            local: true
        };

        if (editingIndex !== null) {
            plant.id = plants[editingIndex].id;
            plant.local = plants[editingIndex].local;
            plants[editingIndex] = plant;
        } else {
            plants.push(plant);
        }

        savePlants();
        refresh();
         dialog.close();
    });
}

function updateTotal() {
    const totalElement = document.getElementById("total");
    if (!totalElement) return;
    totalElement.textContent = plants.length;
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
    if (index === -1) return;
    if (!dialog) return;

    editingIndex = index;
    const plante = plants[index];

    document.getElementById("plant-dialog-title").textContent = "Modifier une plante";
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
        const card = e.target.closest("article");
        if (!card) return;

        const index = plants.findIndex(p => String(p.id) === card.dataset.id);

        if (e.target.textContent === "supprimer") {
            supprimerPlantes(index);
        }

        if (e.target.textContent === "modifier") {
            modifierPlante(index);
        }
    });
}

function trier() {
    const nom = recherche ? recherche.value.trim().toLowerCase() : "";
    const cat = categorie ? categorie.value : "";
    const selectedSort = sort ? sort.value : "";

    const resultat = plants.filter(plant =>
        plant.name.toLowerCase().includes(nom) &&
        (cat === "" || plant.category === cat));

    if (selectedSort == "price-asc") {
        resultat.sort((a, b) => a.price - b.price);
    } else if (selectedSort == "price-desc") {
        resultat.sort((a, b) => b.price - a.price);
    } else if (selectedSort == "quantity-asc") {
        resultat.sort((a, b) => a.quantity - b.quantity);
    } else if (selectedSort == "quantity-desc") {
        resultat.sort((a, b) => b.quantity - a.quantity);
    } else if (selectedSort == "name-asc") {
        resultat.sort((a, b) => a.name.localeCompare(b.name));
    } else if (selectedSort == "name-desc") {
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
if (btnReset) btnReset.addEventListener("click", resetFilters);
if (btnRes) btnRes.addEventListener("click", resetFilters);


function updateStats(plants) {
    const totalReferences = plants.reduce((count) => count + 1, 0);
    const totalQuantity = plants.reduce((sum, plant) => sum + plant.quantity, 0);
    const totalValue = plants.reduce((sum, plant) => sum + plant.quantity * plant.price, 0);
    const criticalCount = plants.reduce((count, plant) => {
        if (plant.quantity <= 5) {
            return count + 1;
        }
        return count;
    }, 0);

    if (totalplnts) totalplnts.textContent = totalReferences;
    if (totale) totale.textContent = totalQuantity;
    if (totalprods) totalprods.textContent = totalValue + " DH";
    if (critic) critic.textContent = criticalCount;

}

loadPlants();