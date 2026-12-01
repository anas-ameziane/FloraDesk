
const dialog = document.getElementById("plant-dialog");
const INPUT1 = document.getElementById("plant-name")
const INPUT3 = document.getElementById("plant-category")
const INPUT4 = document.getElementById("plant-exposure")
const INPUT5 = document.getElementById("plant-price")
const INPUT6 = document.getElementById("plant-scientific")
const INPUT7 = document.getElementById("plant-image")
const btn1 = document.getElementById("btn-add-plant");
const btn2 = document.getElementById("btn-cancel-dialog");
const btnClose = document.getElementById("btn-close-dialog");

function showmodale() {
    dialog.showModal();
}
function closePlantDialog() {
    dialog.close();

}

btn1.addEventListener("click", showmodale);
btnClose.addEventListener("click", closePlantDialog);
btn2.addEventListener("click", closePlantDialog);
document.getElementById("plant-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const plant = {
        name: INPUT1.value,
        category: INPUT3.value,
        exposure: INPUT4.value,
        quantity: Number(document.getElementById("plant-quantity").value),
        price: Number(INPUT5.value),
        scientific: INPUT6.value,
        image: INPUT7.value
    };

    plants.push(plant);

    affcards();
    closePlantDialog();

    e.target.reset();
});

const plants = [];

function creerCarte(plante) {
    const carte = document.createElement("article");
    const image = document.createElement("img");
    const titre = document.createElement("h3");
    const categorie = document.createElement("span");
    const exposition = document.createElement("p");
    const prix = document.createElement("p");
    const actions = document.createElement("div");

    carte.className =
        "bg-white border border-[#DFE7DC] rounded-xl shadow-sm flex flex-col p-4 gap-3";

    image.src = plante.image || "";
    image.alt = `Image de ${plante.name}`;
    image.className = "w-full h-48 object-cover rounded-lg";

    titre.textContent = plante.name;
    titre.className = "text-xl font-bold text-[#1D3025]";

    categorie.textContent = plante.category || "Catégorie inconnue";
    categorie.className = "text-sm font-semibold text-[#527A5A]";

    exposition.textContent = `Exposition : ${plante.exposure || "Non précisée"}`;
    exposition.className = "text-sm text-[#66766B]";

    prix.textContent = `${plante.price ?? "Prix non défini"} €`;
    prix.className = "text-lg font-bold text-[#1D3025]";

    actions.className = "flex gap-2 mt-auto";

    carte.append(
        image,
        titre,
        categorie,
        exposition,
        prix,
        actions
    );

    return carte;
}