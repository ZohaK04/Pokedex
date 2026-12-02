// ============================================================
//  POKEDEX — Step 2: arrow keys, search, tabs, handheld look
//  Data comes from https://pokeapi.co (free, no API key needed)
// ============================================================

const API = "https://pokeapi.co/api/v2";

// Grab the parts of the page we'll use over and over
const listEl = document.getElementById("pokemon-list");
const detailsEl = document.getElementById("details");
const searchEl = document.getElementById("search");
const tabButtons = document.querySelectorAll(".tab");

// Caches: remember data we've already fetched so we don't ask twice.
const pokemonCache = {}; // { 25: {...pikachu data...} }
const speciesCache = {}; // { 25: {...pikachu description data...} }

// The highest any base stat goes is 255, so bars are stat / 255.
const MAX_STAT = 255;

// The tab order, used for the left/right arrow keys
const TABS = ["info", "stats", "moves"];

// "State": the things the app needs to remember right now.
let currentId = null;       // which Pokémon is selected (a number)
let currentTab = "info";    // which tab is open


// ------------------------------------------------------------
// Small helper: 7 -> "#007"
// ------------------------------------------------------------
function formatNumber(id) {
    return "#" + String(id).padStart(3, "0");
}


// ------------------------------------------------------------
// 1. Load the list of the first 151 Pokémon
// ------------------------------------------------------------
async function loadPokemonList() {
    const response = await fetch(`${API}/pokemon?limit=151`);
    const data = await response.json();

    listEl.innerHTML = "";

    data.results.forEach((pokemon, index) => {
        const id = index + 1;

        const li = document.createElement("li");
        li.textContent = `${formatNumber(id)} ${pokemon.name}`;
        li.dataset.id = id;
        li.dataset.name = pokemon.name; // used by the search box

        li.addEventListener("click", () => showPokemon(id));
        listEl.appendChild(li);
    });

    // Start on Bulbasaur so the screen isn't empty
    showPokemon(1);
}


// ------------------------------------------------------------
// 2. Fetching (with caches)
// ------------------------------------------------------------
async function getPokemon(id) {
    if (!pokemonCache[id]) {
        const response = await fetch(`${API}/pokemon/${id}`);
        pokemonCache[id] = await response.json();
    }
    return pokemonCache[id];
}

// "Species" is a separate endpoint that holds the Pokédex description text
async function getSpecies(id) {
    if (!speciesCache[id]) {
        const response = await fetch(`${API}/pokemon-species/${id}`);
        speciesCache[id] = await response.json();
    }
    return speciesCache[id];
}


// ------------------------------------------------------------
// 3. Select a Pokémon
// ------------------------------------------------------------
async function showPokemon(id) {
    currentId = id;

    // Highlight it in the list and scroll it into view
    document.querySelectorAll("#pokemon-list li").forEach(li => {
        const isSelected = Number(li.dataset.id) === id;
        li.classList.toggle("selected", isSelected);
        if (isSelected) {
            li.scrollIntoView({ block: "nearest" });
        }
    });

    detailsEl.innerHTML = `<p class="hint">Loading...</p>`;

    // Fetch both at the same time instead of one after the other
    const [pokemon, species] = await Promise.all([getPokemon(id), getSpecies(id)]);

    // If the user pressed ↓ quickly, a newer Pokémon may already be selected.
    // In that case, throw this (old) result away.
    if (id !== currentId) return;

    renderScreen(pokemon, species);
}


// ------------------------------------------------------------
// 4. Draw the screen: sprite + name + types, then the open tab
// ------------------------------------------------------------
function renderScreen(pokemon, species) {
    const typesHTML = pokemon.types
        .map(t => `<span class="type type-${t.type.name}">${t.type.name}</span>`)
        .join("");

    // Pick which tab's content to show
    let tabHTML;
    if (currentTab === "info") {
        tabHTML = renderInfo(pokemon, species);
    } else if (currentTab === "stats") {
        tabHTML = renderStats(pokemon);
    } else {
        tabHTML = renderMoves(pokemon);
    }

    detailsEl.innerHTML = `
        <div class="screen-header">
            <img class="sprite" src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
            <div>
                <h2>${pokemon.name}</h2>
                <p class="number">${formatNumber(pokemon.id)}</p>
                <div class="types">${typesHTML}</div>
            </div>
        </div>
        <div class="tab-content">${tabHTML}</div>
    `;
}


// ---------- INFO TAB ----------
function renderInfo(pokemon, species) {
    // flavor_text_entries has descriptions in many languages and games.
    // .find() returns the FIRST one that matches our condition.
    const entry = species.flavor_text_entries.find(e => e.language.name === "en");
    // The raw text contains odd line-break characters, so swap them for spaces
    const description = entry ? entry.flavor_text.replace(/[\n\f]/g, " ") : "No data.";

    // PokeAPI gives height in decimetres and weight in hectograms
    const heightM = pokemon.height / 10;
    const weightKg = pokemon.weight / 10;

    const abilities = pokemon.abilities.map(a => a.ability.name).join(", ");

    return `
        <p class="description">${description}</p>
        <div class="info-row"><span>Height</span><span>${heightM} m</span></div>
        <div class="info-row"><span>Weight</span><span>${weightKg} kg</span></div>
        <div class="info-row"><span>Abilities</span><span>${abilities}</span></div>
    `;
}


// ---------- STATS TAB ----------
function renderStats(pokemon) {
    // Shorter labels so they fit the small screen
    const shortNames = {
        "hp": "HP",
        "attack": "ATK",
        "defense": "DEF",
        "special-attack": "SP.A",
        "special-defense": "SP.D",
        "speed": "SPD",
    };

    let total = 0;

    const rows = pokemon.stats.map(s => {
        total += s.base_stat;
        const percent = (s.base_stat / MAX_STAT) * 100;
        return `
            <div class="stat">
                <span>${shortNames[s.stat.name]}</span>
                <span>${s.base_stat}</span>
                <div class="bar"><div class="bar-fill" style="width: ${percent}%"></div></div>
            </div>`;
    }).join("");

    return rows + `<div class="stat total"><span>TOTAL</span><span>${total}</span></div>`;
}


// ---------- MOVES TAB ----------
function renderMoves(pokemon) {
    // Turn [{ move: { name: "razor-leaf" } }, ...] into ["razor leaf", ...]
    const moveNames = pokemon.moves
        .map(m => m.move.name.replace(/-/g, " "))
        .sort();

    const items = moveNames.map(name => `<li>${name}</li>`).join("");
    return `
        <p class="moves-count">${moveNames.length} moves</p>
        <ul class="moves">${items}</ul>
    `;
}


// ------------------------------------------------------------
// 5. Tabs
// ------------------------------------------------------------
function switchTab(tabName) {
    currentTab = tabName;

    // Light up the right button
    tabButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    // Redraw using cached data (no new fetch needed)
    if (currentId && pokemonCache[currentId] && speciesCache[currentId]) {
        renderScreen(pokemonCache[currentId], speciesCache[currentId]);
    }
}

tabButtons.forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});


// ------------------------------------------------------------
// 6. Search box
// ------------------------------------------------------------
// The "input" event fires on every keystroke.
searchEl.addEventListener("input", () => {
    const query = searchEl.value.trim().toLowerCase();

    document.querySelectorAll("#pokemon-list li").forEach(li => {
        const matchesName = li.dataset.name.includes(query);
        const matchesNumber = li.dataset.id === query.replace("#", "").replace(/^0+/, "");
        // Show the item if it matches, hide it if not
        li.hidden = !(query === "" || matchesName || matchesNumber);
    });
});


// ------------------------------------------------------------
// 7. Arrow-key browsing
// ------------------------------------------------------------
// Only the items NOT hidden by the search count when moving up/down.
function getVisibleIds() {
    return [...document.querySelectorAll("#pokemon-list li:not([hidden])")]
        .map(li => Number(li.dataset.id));
}

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault(); // stop the whole page from scrolling

        const ids = getVisibleIds();
        if (ids.length === 0) return;

        let position = ids.indexOf(currentId);
        if (event.key === "ArrowDown") {
            position = position + 1;
        } else {
            position = position - 1;
        }

        // Keep the position inside the list (no going past the ends)
        position = Math.max(0, Math.min(ids.length - 1, position));
        showPokemon(ids[position]);
    }

    // Left/right switch tabs, but not while typing in the search box
    // (there they should move the text cursor like normal).
    if (document.activeElement === searchEl) return;

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const step = event.key === "ArrowRight" ? 1 : -1;
        // % wraps around: from "moves", going right takes you back to "info"
        const index = (TABS.indexOf(currentTab) + step + TABS.length) % TABS.length;
        switchTab(TABS[index]);
    }
});


// Kick everything off
loadPokemonList();
