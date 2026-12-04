# 🌿 FloraDesk – Gestion de pépinière

FloraDesk est une application web de gestion d'inventaire pour une pépinière. Elle permet de suivre les plantes en stock, de repérer celles à réapprovisionner et de consulter la météo d'une ville, le tout depuis le navigateur.

L'application est réalisée en HTML, Tailwind CSS et JavaScript, sans framework ni étape de build. L'inventaire est enregistré dans le navigateur avec `localStorage`.

## 📸 Captures d'écran

**Tableau de bord et météo**

![Tableau de bord de FloraDesk](docs/screenshots/tableau-de-bord.jpg)

**Inventaire**

![Inventaire des plantes](docs/screenshots/inventaire.jpg)

**Ajout d'une plante**

![Fenêtre d'ajout d'une plante](docs/screenshots/ajout-plante.jpg)

## ✨ Fonctionnalités

- **Tableau de bord** : nombre de références, quantité totale, valeur du stock en DH et nombre de plantes en stock critique, calculés à partir de l'inventaire.
- **Inventaire** : chaque plante est affichée sous forme de carte avec photo, nom, nom scientifique, catégorie, exposition, quantité et prix.
- **Gestion des plantes** : ajout, modification et suppression (avec confirmation).
- **Validation du formulaire** : contrôle du nom, de la quantité, du prix, du nom scientifique et de l'URL de l'image, avec messages d'erreur.
- **Stock critique** : les plantes ayant 5 unités ou moins sont signalées sur leur carte et comptées sur le tableau de bord.
- **Recherche, filtre et tri** : recherche par nom, filtre par catégorie, tri par nom, prix ou quantité, et réinitialisation des filtres.
- **Météo** : recherche d'une ville et affichage de la température, du vent et des précipitations via l'API Open-Meteo.
- **Sauvegarde locale** : l'inventaire est conservé dans le navigateur avec `localStorage`. Au premier lancement, 120 plantes de démonstration sont chargées depuis `data/plants.json`.

## 🛠️ Technologies utilisées

- **HTML5** : structure des pages, élément `<dialog>` pour la fenêtre d'ajout et de modification
- **Tailwind CSS** (chargé par CDN) : mise en page, avec un thème de couleurs personnalisé dans `tailwind.config.js`
- **JavaScript** (ES6+, sans framework) : manipulation du DOM, `fetch` / `async`-`await`, `localStorage`, expressions régulières
- **Open-Meteo API** : géocodage de la ville et météo actuelle
- **Google Fonts** : police Inter
- **Unsplash** : photos des plantes de démonstration

## 📁 Structure du projet

```text
FloraDesk/
├── assets/
│   └── logoplants.png     # icône du site
├── data/
│   └── plants.json        # 120 plantes de démonstration
├── docs/
│   └── screenshots/       # captures d'écran du README
├── index.html             # tableau de bord et météo
├── inventaire.html        # inventaire : cartes, recherche, filtre, tri
├── script.js              # logique de l'application
├── tailwind.config.js     # thème Tailwind (couleurs « flora »)
├── .gitignore
└── README.md
```

## 🚀 Instructions de lancement

**Prérequis :** un navigateur récent et une connexion Internet (Tailwind CSS, la police, les photos et la météo sont chargés en ligne).

1. Cloner le dépôt :

   ```bash
   git clone https://github.com/anas-ameziane/FloraDesk.git
   cd FloraDesk
   ```

2. Lancer un serveur local à la racine du projet, au choix :

   - **VS Code** : installer l'extension *Live Server*, puis clic droit sur `index.html` → « Open with Live Server ».
   - **Python** :

     ```bash
     python -m http.server 5501
     ```

   - **Node.js** :

     ```bash
     npx serve .
     ```

3. Ouvrir l'adresse affichée dans le navigateur (par exemple `http://localhost:5501`).

> Le serveur local est nécessaire : les plantes de démonstration sont chargées avec `fetch` depuis `data/plants.json`, ce que le navigateur bloque quand `index.html` est ouvert par double-clic.

**Revenir aux données de démonstration :** ouvrir la console du navigateur (F12), exécuter `localStorage.removeItem("flora-plants")`, puis recharger la page.

## 👨‍💻 Auteur

**Anas Ameziane** – 2026
