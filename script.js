const API = "./data/plants.json";
const STORAGE = "flora-plants-added";
 
let plants = [];
const totalprods = document.getElementById("totaleprod")
const grid = document.getElementById("plant-grid");
const form = document.getElementById("plant-form");
const dialog = document.getElementById("plant-dialog");
const btnAdd = document.getElementById("btn-add-plant");
const btnCancel = document.getElementById("btn-cancel-dialog");
const count = document.getElementById("plants-count");
const emptyState = document.getElementById("empty-state");
const totale = document.getElementById("total-plante");
const totalplnts = document.getElementById("totalplnt")
const critic = document.getElementById("critical-count")
const recherche = document.getElementById("search")
const btnMeteo = document.getElementById("Recherche");
const rules = {
    "plant-name": {
        regex: /^[\p{L}\s'-]{2,50}$/u,
        message: "2 à 50 caractères : lettres, espaces, tirets ou apostrophes."
    },
    "plant-scientific": {
        regex: /^[\p{L}\s.-]{2,80}$/u,
        message: "Lettres, espaces, points ou tirets uniquement.",
        optional: true
    },
    "plant-quantity": {
        regex: /^\d+$/,
        message: "Nombre entier positif uniquement."
    },
    "plant-price": {
        regex: /^\d+(\.\d{1,2})?$/,
        message: "Prix positif avec 2 décimales maximum."
    },
    "plant-image": {
        regex: /^https?:\/\/\S+$/i,
        message: "L'URL doit commencer par http:// ou https://",
        optional: true
    }
};
function validateForm() {
    let valid = true;
 
    for (const id in rules) {
        const input = document.getElementById(id);
        if (!input) continue;
 
        const rule = rules[id];
        const value = input.value.trim();
        let error = "";
 
        if (value === "") {
            if (!rule.optional) error = "Ce champ est obligatoire.";
        } else if (!rule.regex.test(value)) {
            error = rule.message;
        }
 
        input.setCustomValidity(error);
        if (error) valid = false;
    }
 
    return valid;
}
for (const id in rules) {
    const input = document.getElementById(id);
    if (input) {
        input.addEventListener("input", function () {
            input.setCustomValidity("");
        });
    }
}
function getSavedPlants() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE)) || [];
    } catch {
        return [];
    }
}
function savePlants() {
    const localPlants = plants.filter(plant => plant.local === true);
    localStorage.setItem(STORAGE, JSON.stringify(localPlants));
}
async function loadPlants() {
    try {
        const response = await fetch(API);
 
        if (!response.ok) {
            throw new Error("Erreur de chargement");
        }
 
        const data = await response.json();
 
        const apiPlants = data.plants.map(plant => ({
            ...plant,
            local: false
        }));
 
        plants = [...apiPlants, ...getSavedPlants()];
 
    } catch (error) {
        console.error(error);
        plants = getSavedPlants();
    }
 
    displayPlants(plants);
    updateTotal();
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
      
   
        const geo = await geoRes.json();
        console.log(geo.results);
    
        if (!geo.results || geo.results.length === 0) {
            
            throw new Error("City not found");
          
        }
        const { latitude, longitude, name, country } = geo.results[0];
       
 
        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m&timezone=auto`);
    
        if (!weatherRes.ok) throw new Error("Weather request failed");
        const info = await weatherRes.json();
 
        if (infor) infor.textContent = `${name}, ${country}`;
        if (temp) temp.textContent = ` ${info.current.temperature_2m} °C`;
        
        if (prec) prec.textContent = ` ${info.current.precipitation} mm`;
        if (wind) wind.textContent = ` ${info.current.wind_speed_10m} km/h` 
    } catch (error) {
        console.error(error);
        if (infor) infor.textContent = error.message;
        if (temp) temp.textContent = "";
        if (prec) prec.textContent = "";
        if (wind) wind.textContent = "";
            }
}
 
function createCard(plant) {
    const card = document.createElement("article");
 
    card.className = "bg-white border border-[#DFE7DC] rounded-xl flex flex-col gap-1";
 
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
 
    if (Number(plant.quantity) < 6) {
        quantity.textContent += " · Stock critique";
        quantity.className = "text-sm bg-red-600 w-[50%]  px-1 rounded-xl text-[#66766B]";
    }
 
    const price = document.createElement("p");
    price.textContent = plant.price + " DH";
    price.className = "text-lg font-bold text-[#1D3025]";
 
    const btnmod = document.createElement("button")
    btnmod.textContent = "modifier"
    btnmod.className = "text-sm bg-blue-600 w-[50%]  px-1 rounded-md m-2 text-[#66766B]";
 
    const btnsup = document.createElement("button")
    btnsup.textContent = "supprimer"
    btnsup.className = "text-sm bg-red-600 w-[50%]  px-1 rounded-md m-2 text-[#66766B]";
    const con = document.createElement("div")
    con.className = "flex gap-2"
    con.append(btnmod, btnsup)
 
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
        grid.prepend(createCard(plant));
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
        dialog.showModal();
 
        document.getElementById("plant-dialog-title").textContent = "Ajouter une plante"
    }
}
 
function closeDialog() {
    if (dialog) {
        dialog.close();
    }
}
 
if (btnAdd) {
    btnAdd.addEventListener("click", openDialog);
}
 
if (btnCancel) {
    btnCancel.addEventListener("click", closeDialog);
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
 
            name: document.getElementById("plant-name").value.trim(),
 
            scientificName: document.getElementById("plant-scientific").value.trim(),
 
            category: document.getElementById("plant-category").value,
 
            exposition: document.getElementById("plant-exposure").value,
 
            quantity: Number(document.getElementById("plant-quantity").value),
 
            price: Number(document.getElementById("plant-price").value),
 
            image: document.getElementById("plant-image").value.trim(),
 
            local: true
        };
 
        plants.push(plant);
 
        savePlants();
        displayPlants(plants);
        updateTotal();
        form.reset();
        closeDialog();
    });
}
function updateTotal() {
    const totalElement = document.getElementById("total");
    if (!totalElement) return;
    totalElement.textContent = plants.length;
}
 
function supprimerPlantes(index) {
    if (confirm("Voulez-vous vraiment supprimer cet élément ?")) {
        plants.splice(index, 1);
 
        displayPlants(plants);
        updateTotal();
    }
}
function modifierplants(index) {
 
}
 
let editingIndex = null; 
if (grid) {
    grid.addEventListener("click", function (e) {
        if (e.target.textContent === "supprimer") {
            const card = e.target.closest("article");
            const cards = Array.from(grid.children);
            const index = cards.indexOf(card);
            supprimerPlantes(index);
        }
    });
    grid.addEventListener("click", function (e) {
        if (e.target.textContent === "modifier") {
            if (dialog) dialog.showModal();
            document.getElementById("plant-dialog-title").textContent = "modifier une plante"
            const card = e.target.closest("article");
            const cards = Array.from(grid.children);
            const index = cards.indexOf(card);
            editingIndex = index; 
            const plante = plants[index];
            document.getElementById("plant-name").value = plante.name;
            document.getElementById("plant-scientific").value = plante.scientificName;
            document.getElementById("plant-quantity").value = plante.quantity;
            document.getElementById("plant-category").value = plante.category;
            document.getElementById("plant-price").value = plante.price;
            document.getElementById("plant-exposure").value = plante.exposition;
            document.getElementById("plant-image").value = plante.image;
        }
    });
}
 
if (recherche) {
    recherche.addEventListener("input", () => {
        const nom = recherche.value.trim().toLowerCase()
 
        const rechercheParNom = plants.filter(plant => plant.name.toLowerCase().includes(nom))
 
        displayPlants(rechercheParNom);
    })
}
 const sort = document.getElementById("sort")
 function trier(plantes) {
  const selectedSort = sort.value;

  const resultat = [...plantes];

  if (selectedSort == "price-asc") {
    console.log("prixCroissant");
    resultat.sort((a, b) => a.price - b.price );
  } else if (selectedSort == "price-desc") {
    console.log("prixDecroissant");
    resultat.sort((a, b) => b.price - a.price);
  } else if (selectedSort == "quantity-asc") {
    console.log("stockCroissant");
    resultat.sort((a, b) => a.quantity - b.quantity);
  } else if (selectedSort == "quantity-desc") {
    console.log("stockDecroissant");
    resultat.sort((a, b) => b.quantity - a.quantity);
  } else if (selectedSort == "name-asc") {
    console.log("nomAZ");
    resultat.sort((a, b) => a.name.localeCompare(b.name));
  } else if (selectedSort == "name-desc") {
    console.log("nomZA");
    resultat.sort((a, b) => b.name.localeCompare(a.name));
  }
  console.log(selectedSort);
 console.log(resultat);
  displayPlants(resultat);
}
sort.addEventListener("change", () => {

    
        trier(plants);
        

})

loadPlants();