// PS2 Retro Catalog Main JavaScript Application Logic (Improved GitHub API Error Handler)

const WHATSAPP_NUMBER = "5492964476309"; // Target WhatsApp (2964476309)
const ITEMS_PER_PAGE = 16; // 4 rows x 4 columns grid on desktop
const STORAGE_KEY = 'ps2_catalog_master_v9';
const ADMIN_PASSWORD = "040120"; // Required Password for Admin Mode

// App State
let catalogGames = [];
let currentCategory = "Todos los Juegos";
let searchQuery = "";
let currentPage = 1;
let cart = [];
let adminModeActive = localStorage.getItem('ps2_admin_mode_active') === 'true';
let userFavorites = [];
try {
  userFavorites = JSON.parse(localStorage.getItem('ps2_user_favorites') || '[]');
} catch(e) {
  userFavorites = [];
}
let currentSort = 'default'; // 'default', 'az', 'za'

// Default PS2 Games Catalog Initial Database
const defaultGamesList = [
  {
    id: "g_1786287279225",
    name: "Guitar Hero III",
    image: "https://archive.org/download/gh-3-c_202503/OIPfixed.jpeg",
    category: "Todos los Juegos",
    price: 4000,
    description: "Juego en DVD para PS2."
  },
  {
    id: "g1",
    name: "Dragon Ball Z: Budokai Tenkaichi 3 [Latino MOD]",
    category: "MODS",
    price: 4000,
    image: "https://images.launchbox-app.com/76fe49ea-b771-4758-b09d-7416ffa8a5d4.png",
    description: "Versión MOD definitiva en DVD con voces en Español Latino originales (Audio Latino), más de 160 personajes."
  },
  {
    id: "g2",
    name: "Grand Theft Auto: San Andreas",
    category: "Los más pedidos",
    price: 4000,
    image: "https://www.thevideogamecompany.com/cdn/shop/products/grand-theft-auto-gta-san-andreas-sony-playstation-2-ps2-710425274107-cover-art.jpg?v=1656648049&width=1267",
    description: "El rey indiscutible de PS2. Explora todo el estado de San Andreas en la piel de CJ."
  },
  {
    id: "g3",
    name: "God of War II",
    category: "Los más pedidos",
    price: 4000,
    image: "https://i5.walmartimages.com/asr/3ac8e0b5-76d1-4995-9570-d431696221eb_1.7ac304ae3667075f6348a7a065044d54.jpeg",
    description: "Kratos desafía a los Dioses del Olimpo en una épica aventura de acción y combate sangriento."
  },
  {
    id: "g4",
    name: "Resident Evil 4",
    category: "Los más pedidos",
    price: 4000,
    image: "https://cdn.mobygames.com/covers/4480917-resident-evil-4-playstation-2-front-cover.jpg",
    description: "Leon S. Kennedy debe rescatar a la hija del presidente en un pueblo hostil de Europa."
  },
  {
    id: "g5",
    name: "The Simpsons Hit & Run LATINO",
    category: "MODS",
    price: 4000,
    image: "https://www.lukiegames.com/assets/images/PS2/ps2_simpsons_hit_and_run-110214.jpg",
    description: "La obra maestra de Los Simpson doblada al Español Latino por los actores de voz originales."
  },
  {
    id: "g7",
    name: "Need for Speed: Most Wanted",
    category: "Todos los Juegos",
    price: 4000,
    image: "https://tse1.mm.bing.net/th/id/OIP.gDP7QBdqR9D0_GP68jQcagHaKG?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Carreras callejeras ilegales, persecuciones policiales extremas y la codiciada Blacklist."
  },
  {
    id: "g8",
    name: "Shadow of the Colossus",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse4.mm.bing.net/th/id/OIP.MZpKo4Yu9kX0AW1ZeJ7t8AHaJ-?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Enfrenta a 16 gigantescos colosos en una tierra prohibida para devolver la vida a tu amada."
  },
  {
    id: "g9",
    name: "Guitar Hero II",
    category: "Todos los Juegos",
    price: 4000,
    image: "https://www.lukiegames.com/assets/images/PS2/ps2_guitar_hero_ii-110214.jpg",
    description: "Demuestra tus habilidades de rockstar con los mejores clásicos del rock y metal mundial."
  },
  {
    id: "g10",
    name: "Silent Hill 2",
    category: "Los más pedidos",
    price: 4000,
    image: "https://www.lukiegames.com/assets/images/PS2/ps2_silent_hill_2-110214.jpg",
    description: "La máxima obra maestra del survival horror psicológico en una brumosa ciudad."
  },
  {
    id: "g11",
    name: "Crash Nitro Kart",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse1.mm.bing.net/th/id/OIP.tnqhCcYAXBJp6A83ZV2MuQHaKl?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Carreras alocadas con Crash Bandicoot y sus amigos para salvar la Tierra del emperador Velo."
  },
  {
    id: "g12",
    name: "Def Jam: Fight for NY",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse3.mm.bing.net/th/id/OIP.NknVwnU8rsaHJySt-U2URwHaMu?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Peleas callejeras épicas entre raperos legendarios de Nueva York."
  },
  {
    id: "g13",
    name: "BLACK",
    category: "Todos los Juegos",
    price: 4000,
    image: "https://tse1.mm.bing.net/th/id/OIP.qhT5OCK-ve0ydTKwy0NZ3wHaKU?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "El shooter en primera persona con la mejor calidad gráfica y explosiones de la consola."
  },
  {
    id: "g14",
    name: "Metal Gear Solid 3: Snake Eater",
    category: "Todos los Juegos",
    price: 4000,
    image: "https://www.lukiegames.com/assets/images/PS2/ps2_metal_gear_solid_3_snake_eater-110214.jpg",
    description: "Supervivencia y sigilo en la jungla soviética durante la Guerra Fría."
  },
  {
    id: "g15",
    name: "Mortal Kombat: Shaolin Monks",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse2.mm.bing.net/th/id/OIP.acT-zLF5YYPS2jKTeph7TwHaKn?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Aventura de acción cooperativa con Liu Kang y Kung Lao derrotando hordas de Outworld."
  },
  {
    id: "g16",
    name: "GTA Argentina MOD (Barrio Fino)",
    category: "MODS",
    price: 4000,
    image: "https://tse2.mm.bing.net/th/id/OIP._E3fSnxt9a4INC3I8Ac2ogHaE9?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "MOD argentino de GTA con colectivos, autos locales, música cumbia y graffitis autóctonos."
  },
  {
    id: "g17",
    name: "Bully",
    category: "Todos los Juegos",
    price: 4000,
    image: "https://tse2.mm.bing.net/th/id/OIP.BLhdOI7ynJhgKMJntZAKkQHaKp?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Encarna a Jimmy Hopkins para sobrevivir a la escuela preparatoria Bullworth Academy."
  },
  {
    id: "g18",
    name: "FIFA Street 2",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse1.mm.bing.net/th/id/OIP.gzqHLZpblXNIQpCt55HITwHaKY?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Fútbol callejero de estrellas con trucos, regates y jugadas espectaculares."
  },
  {
    id: "g19",
    name: "God of War I",
    category: "MODS",
    price: 4000,
    image: "https://th.bing.com/th/id/R.37b2d11a4457e35debae01428cdf2f74?rik=ccullnotKdwfUg&riu=http%3a%2f%2f2.bp.blogspot.com%2f-1pQo2CHmL2c%2fVIOlt_d1J_I%2fAAAAAAAAAJU%2fuF8Z9iaBQfY%2fs1600%2fvv.jpg&ehk=FELy08OeV3UgAL6A3URkPWtvIcWCR4IlXAY4ObQPx1s%3d&risl=&pid=ImgRaw&r=0",
    description: "El inicio de la leyenda de Kratos totalmente doblado al español castellano."
  },
  {
    id: "g20",
    name: "Need for Speed: Underground 2",
    category: "Los más pedidos",
    price: 4000,
    image: "https://tse3.mm.bing.net/th/id/OIP.sXaAPuYueEsqGVOW9A_oBgHaKl?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Tuning extremo y libertad total para conducir por la ciudad nocturna de Bayview."
  }
];

// ADMIN MODE TOGGLE SYSTEM (Password Protected: 040120)
function toggleAdminMode() {
  try { playClickSound(); } catch(e){}
  
  if (!adminModeActive) {
    const inputPass = prompt("🔑 Ingrese la contraseña de Administrador:");
    if (inputPass === ADMIN_PASSWORD) {
      adminModeActive = true;
      localStorage.setItem('ps2_admin_mode_active', 'true');
      updateAdminUI();
      showToast("🔓 Modo Admin Activado con éxito.");
    } else if (inputPass !== null) {
      alert("❌ Contraseña incorrecta. Acceso denegado.");
    }
  } else {
    adminModeActive = false;
    localStorage.setItem('ps2_admin_mode_active', 'false');
    updateAdminUI();
    showToast("🔒 Vista de Cliente Activada.");
  }
}

function updateAdminUI() {
  const btn = document.getElementById('admin-toggle-btn');
  const status = document.getElementById('admin-status-indicator');

  if (adminModeActive) {
    document.body.classList.add('admin-mode');
    if (btn) {
      btn.innerHTML = '🔓 Modo Admin: ON';
      btn.classList.add('active');
    }
    if (status) {
      status.innerHTML = '🔓 Modo Admin Activo (Edición Habilitada)';
      status.style.color = 'var(--yellow-glow)';
    }
  } else {
    document.body.classList.remove('admin-mode');
    if (btn) {
      btn.innerHTML = '🔑 Modo Admin';
      btn.classList.remove('active');
    }
    if (status) {
      status.innerHTML = '📌 Vista de Cliente';
      status.style.color = 'var(--cyan-glow)';
    }
  }
}

// Toast Notifications
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

// Reset/Change GitHub Token
function resetGitHubToken() {
  const currentToken = localStorage.getItem('ps2_github_token') || "";
  const newToken = prompt("🔑 Ingrese o actualice su Personal Access Token (PAT) de GitHub:\n\n(Asegúrate de haber marcado el permiso 'repo' al generar el Token en GitHub)", currentToken);
  if (newToken !== null && newToken.trim() !== "") {
    localStorage.setItem('ps2_github_token', newToken.trim());
    showToast("🔑 Token de GitHub guardado.");
  }
}

// Initialize Catalog Data
async function initData() {
  let masterData = [];

  try {
    const response = await fetch('games.json?t=' + Date.now());
    if (response.ok) {
      masterData = await response.json();
    }
  } catch (e) {
    console.log("Cargando datos locales por defecto...");
  }

  if (!Array.isArray(masterData) || masterData.length === 0) {
    masterData = [...defaultGamesList];
  }

  catalogGames = masterData;
  saveCatalogToStorage();

  const storedCart = localStorage.getItem('ps2_user_cart');
  if (storedCart) {
    try {
      cart = JSON.parse(storedCart);
    } catch (e) {
      cart = [];
    }
  }

  updateAdminUI();
  updateCartBadge();
  updateFavsBadge();
  renderCatalog();
  renderSliderMasPedidos();
}

// Save catalog games to localStorage
function saveCatalogToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalogGames));
  } catch(e) {
    console.error("Error saving catalog:", e);
  }
}

// OPTION 1: PUBLISH DIRECTLY TO GITHUB API FROM BROWSER ADMIN MODE
async function publishToGitHub() {
  if (!adminModeActive) return;

  let token = localStorage.getItem('ps2_github_token');
  if (!token) {
    const inputToken = prompt("🔑 Ingrese su Personal Access Token (PAT) de GitHub:\n\n(Debes generarlo en GitHub -> Settings -> Developer settings -> Personal access tokens -> Generate new token (classic) y marcar la casilla 'repo')");
    if (!inputToken || !inputToken.trim()) return;
    token = inputToken.trim();
    localStorage.setItem('ps2_github_token', token);
  }

  showToast("⏳ Publicando cambios a GitHub API...");

  const repoOwner = "alangarzon7";
  const repoName = "catalogo-ps2";
  const filePath = "games.json";
  const apiUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${filePath}`;

  const authHeader = token.startsWith('github_pat_') ? `Bearer ${token}` : `token ${token}`;

  try {
    // 1. Fetch current SHA of games.json
    let sha = "";
    const getRes = await fetch(apiUrl, {
      headers: {
        'Authorization': authHeader,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (getRes.ok) {
      const getData = await getRes.json();
      sha = getData.sha;
    } else if (getRes.status === 404) {
      localStorage.removeItem('ps2_github_token');
      alert("❌ Error 404: El Token ingresado no tiene permisos sobre tu repositorio 'catalogo-ps2'.\n\nSOLUCIÓN:\n1. Ve a https://github.com/settings/tokens\n2. Presiona 'Generate new token (classic)'\n3. MARCA LA CASILLA 'repo' (Full control of private repositories / Public repos)\n4. Copia el nuevo token ghp_... y vuélvelo a pegar aquí.");
      return;
    }

    // 2. Format JSON content
    const jsonString = JSON.stringify(catalogGames, null, 2);
    const base64Content = btoa(unescape(encodeURIComponent(jsonString)));

    // 3. Put games.json directly to GitHub repository!
    const putBody = {
      message: "Update games.json via Web App Admin Mode",
      content: base64Content,
      branch: "main"
    };
    if (sha) putBody.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json'
      },
      body: JSON.stringify(putBody)
    });

    if (putRes.ok) {
      showToast("🚀 ¡Publicado a GitHub con éxito! En ~30s estará visible para todos tus clientes.");
      try { playAddCartSound(); } catch(e){}
    } else {
      const errData = await putRes.json();
      if (errData.message && (errData.message.includes('Bad credentials') || getRes.status === 401)) {
        localStorage.removeItem('ps2_github_token');
        alert("❌ Token de GitHub inválido o vencido. Haz clic de nuevo en Publicar para ingresar un Token correcto.");
      } else {
        alert("❌ Error al publicar en GitHub: " + (errData.message || "Verifique credenciales de GitHub"));
      }
    }
  } catch (err) {
    alert("❌ Error de conexión al publicar: " + err.message);
  }
}

// Export current games to games.json file
function exportCatalogJSON() {
  try { playAddCartSound(); } catch(e){}
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(catalogGames, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "games.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  alert("☁️ Archivo 'games.json' descargado.\n\nPara que tus clientes en GitHub Pages vean los nuevos juegos y fotos, reemplaza el archivo games.json en tu carpeta o pídemelo por el chat!");
}

// Save cart to local storage
function saveCartToStorage() {
  try {
    localStorage.setItem('ps2_user_cart', JSON.stringify(cart));
  } catch(e) {}
  updateCartBadge();
}

// Universal SVG Placeholder
function getSVGPlaceholder(title) {
  const cleanTitle = (title || 'Juego PS2').replace(/["'<>]/g, "");
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect width="300" height="420" fill="#0b0f1a"/><rect x="10" y="10" width="280" height="400" fill="#141a2e" stroke="#00f0ff" stroke-width="2" rx="8"/><text x="150" y="50" fill="#00f0ff" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">PLAYSTATION 2</text><line x1="20" y1="70" x2="280" y2="70" stroke="#ff007f" stroke-width="2"/><text x="150" y="210" fill="#ffffff" font-family="sans-serif" font-size="16" font-weight="bold" text-anchor="middle">${cleanTitle}</text><text x="150" y="380" fill="#00ff88" font-family="sans-serif" font-size="14" text-anchor="middle">DVD GAME DISC</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
}

// Escape HTML safely for dynamic strings
function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Request a game not currently listed in the catalog via WhatsApp
function requestCustomGameWhatsApp(customName = '') {
  try { playClickSound(); } catch(e){}
  const gameTitle = (customName || '').trim();
  let message = "🎮 *CONSULTA POR JUEGO DE PS2 EN DVD (RÍO GRANDE)*\n\n";
  if (gameTitle) {
    message += `Hola! Busqué *"${gameTitle}"* en el catálogo y no lo encontré. ¿Lo tendrías disponible para grabar en DVD?`;
  } else {
    message += "Hola! Quería consultar si conseguís o grabás un juego de PS2 que no vi en el catálogo.";
  }
  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, '_blank');
}

// Clean and validate image URL
function sanitizeImageUrl(url, title) {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return getSVGPlaceholder(title);
  }
  let cleanUrl = url.trim();
  if (cleanUrl.startsWith('http://')) {
    cleanUrl = cleanUrl.replace('http://', 'https://');
  }
  return cleanUrl;
}

// Filter games based on section tab, search query & sort order
function getFilteredGames() {
  let list = catalogGames.filter(game => {
    let matchCategory = false;
    if (currentCategory === "Todos los Juegos") {
      matchCategory = true;
    } else if (currentCategory === "Favoritos") {
      matchCategory = isFavorite(game.id);
    } else {
      matchCategory = (game.category === currentCategory);
    }

    const matchSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        (game.description && game.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchSearch;
  });

  // Apply sorting: A-Z / Z-A / Default (Catálogo)
  if (currentSort === 'az') {
    list.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  } else if (currentSort === 'za') {
    list.sort((a, b) => b.name.localeCompare(a.name, 'es', { sensitivity: 'base' }));
  }

  return list;
}

// Render Catalog Grid
function renderCatalog() {
  const gridContainer = document.getElementById('catalog-grid');
  const paginationContainer = document.getElementById('pagination-wrapper');
  const countLabel = document.getElementById('catalog-count');

  if (!gridContainer) return;

  const filtered = getFilteredGames();
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (countLabel) {
    const sectionName = currentCategory === 'Favoritos' ? 'en Favoritos' : (currentCategory === 'Todos los Juegos' ? 'en catálogo' : `en ${currentCategory}`);
    countLabel.textContent = `Mostrando ${filtered.length} juegos ${sectionName} (Página ${currentPage} de ${totalPages})`;
  }

  if (pageItems.length === 0) {
    const isFavTab = currentCategory === 'Favoritos';
    const trimmedQuery = searchQuery.trim();
    const safeQuery = escapeHTML(trimmedQuery);
    const requestBtnHtml = (!isFavTab)
      ? `<button type="button" id="empty-request-wa-btn" class="btn-neon btn-green" style="margin: 16px auto 0; justify-content: center;">
           📲 ${trimmedQuery ? `Pedir "${safeQuery}" por WhatsApp` : 'Consultar por otro juego en WhatsApp'}
         </button>`
      : '';

    gridContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; color: var(--text-muted);">
        <h3 style="font-family: var(--font-heading); color: var(--magenta-glow); font-size: 1.3rem;">
          ${isFavTab ? '¡No tienes juegos en Favoritos todavía!' : '¡No se encontraron juegos!'}
        </h3>
        <p style="margin-top: 8px;">
          ${isFavTab ? 'Toca el corazón ❤️ en la portada de cualquier juego para armar tu lista de preferidos.' : '¿Buscás un título en especial? Escribinos y te confirmamos si lo tenemos para grabar en DVD.'}
        </p>
        ${requestBtnHtml}
      </div>
    `;

    const emptyReqBtn = document.getElementById('empty-request-wa-btn');
    if (emptyReqBtn) {
      emptyReqBtn.addEventListener('click', () => requestCustomGameWhatsApp(trimmedQuery));
    }

    paginationContainer.innerHTML = '';
    return;
  }

  // Render cards
  gridContainer.innerHTML = pageItems.map(game => {
    let badgeClass = 'game-badge';
    if (game.category === 'MODS') badgeClass += ' badge-mods';
    if (game.category === 'Los más pedidos') badgeClass += ' badge-pedidos';

    const imgSrc = sanitizeImageUrl(game.image, game.name);
    const isFav = isFavorite(game.id);

    return `
      <div class="game-card" onmouseenter="try{playHoverSound();}catch(e){}">
        <div class="card-image-wrapper" onclick="openQuickviewModal('${game.id}')" title="Ver detalles y carátula de ${game.name}">
          <img src="${imgSrc}" alt="${game.name}" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='${getSVGPlaceholder(game.name)}';">
          <button class="btn-card-fav ${isFav ? 'active' : ''}" onclick="toggleFavorite('${game.id}', event)" title="${isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}">
            ${isFav ? '❤️' : '🤍'}
          </button>
          <div class="card-quick-actions">
            <button class="btn-card-action" onclick="openEditGameModal('${game.id}'); event.stopPropagation();" title="Editar juego">✏️</button>
            <button class="btn-card-action delete" onclick="deleteGame('${game.id}'); event.stopPropagation();" title="Eliminar juego">🗑️</button>
          </div>
          <span class="${badgeClass}">${game.category}</span>
        </div>
        <div class="card-content">
          <h3 class="game-title" onclick="openQuickviewModal('${game.id}')" title="${game.name}">${game.name}</h3>
          <p class="game-desc">${game.description || 'Juego en formato DVD para consola Playstation 2.'}</p>
          <div class="card-footer">
            <span class="game-price">$${(game.price || 4000).toLocaleString('es-AR')}</span>
            <button class="btn-add-quote" onclick="addToCart('${game.id}'); event.stopPropagation();" title="Agregar ${game.name} al carrito">
              <span class="btn-cart-icon">🛒</span>
              <span class="btn-text-full">Agregar al carrito</span>
              <span class="btn-text-mobile">Agregar</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  renderPagination(totalPages);
}

// Render Pagination Controls
function renderPagination(totalPages) {
  const container = document.getElementById('pagination-wrapper');
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `
    <button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">
      ◀ Anterior
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">
        ${i}
      </button>
    `;
  }

  html += `
    <button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">
      Ver Siguiente Página ▶
    </button>
  `;

  container.innerHTML = html;
}

// ===================================================
// HORIZONTAL CAROUSEL / SLIDER: LOS MÁS PEDIDOS ($4.000)
// ===================================================
function renderSliderMasPedidos() {
  const track = document.getElementById('slider-track');
  if (!track) return;

  const masPedidos = catalogGames.filter(g => g.category === 'Los más pedidos');

  if (masPedidos.length === 0) {
    track.innerHTML = `<p style="color: var(--text-muted); padding: 20px;">No hay juegos en la sección de Los más pedidos.</p>`;
    return;
  }

  track.innerHTML = masPedidos.map(game => {
    const imgSrc = sanitizeImageUrl(game.image, game.name);
    const isFav = isFavorite(game.id);
    return `
      <div class="slider-card" onmouseenter="try{playHoverSound();}catch(e){}">
        <div class="slider-card-img-wrap" onclick="openQuickviewModal('${game.id}')" title="Ver detalles y carátula de ${game.name}">
          <img src="${imgSrc}" alt="${game.name}" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='${getSVGPlaceholder(game.name)}';">
          <span class="slider-card-tag">🔥 MÁS PEDIDOS</span>
          <button class="btn-card-fav ${isFav ? 'active' : ''}" onclick="toggleFavorite('${game.id}', event)" title="${isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}">
            ${isFav ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="slider-card-body">
          <h3 class="slider-card-title" onclick="openQuickviewModal('${game.id}')" title="${game.name}">${game.name}</h3>
          <div class="slider-card-footer">
            <span class="slider-card-price">$${(game.price || 4000).toLocaleString('es-AR')}</span>
            <button class="slider-card-btn" onclick="addToCart('${game.id}'); event.stopPropagation();" title="Agregar al carrito">
              🛒 Agregar
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  updateSliderNavButtons();
  initSliderDrag();
}

function scrollSlider(direction) {
  try { playClickSound(); } catch(e){}
  const track = document.getElementById('slider-track');
  if (!track) return;

  const scrollStep = Math.max(200, Math.floor(track.clientWidth * 0.75));
  track.scrollBy({ left: direction * scrollStep, behavior: 'smooth' });

  setTimeout(updateSliderNavButtons, 350);
}

function updateSliderNavButtons() {
  const track = document.getElementById('slider-track');
  const prevBtn = document.getElementById('slider-prev-btn');
  const nextBtn = document.getElementById('slider-next-btn');
  if (!track || !prevBtn || !nextBtn) return;

  const atStart = track.scrollLeft <= 10;
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 10;

  prevBtn.disabled = atStart;
  nextBtn.disabled = atEnd;
}

let sliderDragState = { isDown: false, startX: 0, scrollLeft: 0 };
function initSliderDrag() {
  const track = document.getElementById('slider-track');
  if (!track || track.dataset.dragInitialized) return;
  track.dataset.dragInitialized = 'true';

  track.addEventListener('scroll', updateSliderNavButtons, { passive: true });

  track.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    sliderDragState.isDown = true;
    track.classList.add('dragging');
    sliderDragState.startX = e.pageX - track.offsetLeft;
    sliderDragState.scrollLeft = track.scrollLeft;
  });

  track.addEventListener('mouseleave', () => {
    sliderDragState.isDown = false;
    track.classList.remove('dragging');
  });

  track.addEventListener('mouseup', () => {
    sliderDragState.isDown = false;
    track.classList.remove('dragging');
    updateSliderNavButtons();
  });

  track.addEventListener('mousemove', (e) => {
    if (!sliderDragState.isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - sliderDragState.startX) * 1.5;
    track.scrollLeft = sliderDragState.scrollLeft - walk;
  });
}

function handleCategoryPriceDefault(catSelectId, priceInputId) {
  const catSelect = document.getElementById(catSelectId);
  const priceInput = document.getElementById(priceInputId);
  if (!catSelect || !priceInput) return;

  priceInput.value = 4000;
}

function goToPage(page) {
  try { playClickSound(); } catch(e){}
  currentPage = page;
  renderCatalog();
  const sec = document.getElementById('catalog-section');
  if (sec) {
    window.scrollTo({ top: sec.offsetTop - 90, behavior: 'smooth' });
  }
}

// Filter Tabs Handler
function selectTab(catName) {
  try { playClickSound(); } catch(e){}
  currentCategory = catName;
  currentPage = 1;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === catName);
  });

  renderCatalog();
}

// Search Handler
function handleSearch(val) {
  searchQuery = val;
  currentPage = 1;
  renderCatalog();
}

// Sort Selection Handler
function handleSortChange(val) {
  try { playClickSound(); } catch(e){}
  currentSort = val;
  currentPage = 1;
  renderCatalog();
}

// User Favorites System
function isFavorite(gameId) {
  return userFavorites.includes(gameId);
}

function toggleFavorite(gameId, event) {
  if (event) {
    event.stopPropagation();
  }
  try { playClickSound(); } catch(e){}

  const idx = userFavorites.indexOf(gameId);
  const game = catalogGames.find(g => g.id === gameId);
  const gameName = game ? game.name : 'Juego';

  if (idx > -1) {
    userFavorites.splice(idx, 1);
    showToast(`🤍 "${gameName}" quitado de Favoritos`);
  } else {
    userFavorites.push(gameId);
    showToast(`❤️ "${gameName}" guardado en Favoritos`);
  }

  try {
    localStorage.setItem('ps2_user_favorites', JSON.stringify(userFavorites));
  } catch(e){}

  updateFavsBadge();
  updateQuickviewFavBtn(gameId);
  renderCatalog();
  renderSliderMasPedidos();
}

function updateFavsBadge() {
  const badge = document.getElementById('favs-count-badge');
  if (badge) {
    badge.textContent = userFavorites.length;
  }
}

// Quick View Modal
function openQuickviewModal(gameId) {
  try { playModalSound(); } catch(e){}
  const game = catalogGames.find(g => g.id === gameId);
  if (!game) return;

  const modal = document.getElementById('quickview-modal');
  if (!modal) return;

  const qvImage = document.getElementById('qv-image');
  const qvBadge = document.getElementById('qv-badge');
  const qvTitle = document.getElementById('qv-title');
  const qvPrice = document.getElementById('qv-price');
  const qvDesc = document.getElementById('qv-desc');
  const qvAddBtn = document.getElementById('qv-add-btn');

  if (qvImage) {
    qvImage.src = sanitizeImageUrl(game.image, game.name);
    qvImage.alt = game.name;
    qvImage.onerror = () => { qvImage.src = getSVGPlaceholder(game.name); };
  }

  if (qvBadge) {
    qvBadge.textContent = game.category || 'Todos los Juegos';
    qvBadge.className = 'game-badge';
    if (game.category === 'MODS') qvBadge.classList.add('badge-mods');
    if (game.category === 'Los más pedidos') qvBadge.classList.add('badge-pedidos');
  }

  if (qvTitle) qvTitle.textContent = game.name;
  if (qvPrice) qvPrice.textContent = `$${(game.price || 4000).toLocaleString('es-AR')}`;
  if (qvDesc) {
    qvDesc.textContent = game.description || 'Juego en formato físico DVD para consola Sony PlayStation 2. Grabado y probado individualmente para garantizar su óptimo rendimiento en consolas con chip.';
  }

  if (qvAddBtn) {
    qvAddBtn.onclick = () => {
      addToCart(game.id);
      closeQuickviewModal();
    };
  }

  updateQuickviewFavBtn(game.id);

  modal.classList.add('active');
}

function updateQuickviewFavBtn(gameId) {
  const qvFavBtn = document.getElementById('qv-fav-btn');
  if (!qvFavBtn) return;
  const isFav = isFavorite(gameId);
  qvFavBtn.innerHTML = isFav ? '❤️ En Favoritos' : '🤍 Guardar en Favoritos';
  qvFavBtn.onclick = (e) => {
    toggleFavorite(gameId, e);
  };
}

function closeQuickviewModal() {
  try { playClickSound(); } catch(e){}
  const modal = document.getElementById('quickview-modal');
  if (modal) modal.classList.remove('active');
}

// Add New Game Form Modal Functions
function openAddGameModal() {
  if (!adminModeActive) return;
  try { playModalSound(); } catch(e){}
  const catSelect = document.getElementById('game-category');
  const priceInput = document.getElementById('game-price');
  if (catSelect && priceInput) {
    priceInput.value = 4000;
  }
  const modal = document.getElementById('add-game-modal');
  if (modal) modal.classList.add('active');
}

function closeAddGameModal() {
  try { playClickSound(); } catch(e){}
  const modal = document.getElementById('add-game-modal');
  if (modal) modal.classList.remove('active');
}

function saveNewGame(event) {
  if (event) event.preventDefault();

  const nameInput = document.getElementById('game-name');
  const imageInput = document.getElementById('game-image');
  const categorySelect = document.getElementById('game-category');
  const priceInput = document.getElementById('game-price');
  const descInput = document.getElementById('game-desc');

  if (!nameInput || !nameInput.value.trim()) return false;

  const rawImage = imageInput && imageInput.value.trim() ? imageInput.value.trim() : '';

  const newGame = {
    id: "g_" + Date.now(),
    name: nameInput.value.trim(),
    image: sanitizeImageUrl(rawImage, nameInput.value.trim()),
    category: categorySelect ? categorySelect.value : "Todos los Juegos",
    price: priceInput ? (parseInt(priceInput.value) || 4000) : 4000,
    description: descInput ? (descInput.value.trim() || 'Juego en DVD para PS2.') : 'Juego en DVD para PS2.'
  };

  catalogGames.unshift(newGame);
  saveCatalogToStorage();

  closeAddGameModal();

  const form = document.getElementById('add-game-form');
  if (form) form.reset();

  currentCategory = "Todos los Juegos";
  currentPage = 1;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === "Todos los Juegos");
  });

  renderCatalog();
  renderSliderMasPedidos();
  showToast(`✨ Juego "${newGame.name}" agregado. Presiona "☁️ Publicar a Clientes" para subir a GitHub.`);
  try { playAddCartSound(); } catch(e){}
  return false;
}

// EDIT GAME MODAL FUNCTIONS (UPDATE)
function openEditGameModal(gameId) {
  if (!adminModeActive) return;
  try { playModalSound(); } catch(e){}
  const game = catalogGames.find(g => g.id === gameId);
  if (!game) return;

  document.getElementById('edit-game-id').value = game.id;
  document.getElementById('edit-game-name').value = game.name;
  document.getElementById('edit-game-image').value = game.image.startsWith('data:image/svg+xml') ? '' : game.image;
  document.getElementById('edit-game-category').value = game.category;
  document.getElementById('edit-game-price').value = game.price || 4000;
  document.getElementById('edit-game-desc').value = game.description || '';

  const modal = document.getElementById('edit-game-modal');
  if (modal) modal.classList.add('active');
}

function closeEditGameModal() {
  try { playClickSound(); } catch(e){}
  const modal = document.getElementById('edit-game-modal');
  if (modal) modal.classList.remove('active');
}

function clearEditImage() {
  document.getElementById('edit-game-image').value = '';
}

function saveEditedGame(event) {
  if (event) event.preventDefault();

  const gameId = document.getElementById('edit-game-id').value;
  const game = catalogGames.find(g => g.id === gameId);
  if (!game) return false;

  const newName = document.getElementById('edit-game-name').value.trim();
  const newImage = document.getElementById('edit-game-image').value.trim();
  const newCat = document.getElementById('edit-game-category').value;
  const newPrice = parseInt(document.getElementById('edit-game-price').value) || 4000;
  const newDesc = document.getElementById('edit-game-desc').value.trim();

  game.name = newName || game.name;
  game.image = sanitizeImageUrl(newImage, game.name);
  game.category = newCat;
  game.price = newPrice;
  game.description = newDesc;

  saveCatalogToStorage();
  closeEditGameModal();
  renderCatalog();
  renderSliderMasPedidos();
  showToast(`✏️ Juego "${game.name}" actualizado.`);
  try { playAddCartSound(); } catch(e){}
  return false;
}

// DELETE GAME FUNCTION (DELETE)
function deleteGame(gameId) {
  if (!adminModeActive) return;
  const game = catalogGames.find(g => g.id === gameId);
  if (!game) return;

  if (confirm(`¿Estás seguro de que deseas eliminar "${game.name}" del catálogo?`)) {
    try { playClickSound(); } catch(e){}
    catalogGames = catalogGames.filter(g => g.id !== gameId);

    cart = cart.filter(i => i.id !== gameId);
    saveCartToStorage();

    saveCatalogToStorage();
    renderCatalog();
    renderSliderMasPedidos();
    showToast(`🗑️ Juego "${game.name}" eliminado.`);
  }
}

// Reset Catalog to initial default games (Password protected)
function resetCatalogToDefault() {
  if (!adminModeActive) {
    const inputPass = prompt("🔑 Ingrese la contraseña de Administrador para restablecer:");
    if (inputPass !== ADMIN_PASSWORD) {
      alert("❌ Acceso denegado.");
      return;
    }
  }

  if (confirm("¿Deseas restablecer el catálogo a los juegos por defecto? (Se borrarán las modificaciones)")) {
    catalogGames = [...defaultGamesList];
    saveCatalogToStorage();
    currentPage = 1;
    renderCatalog();
    renderSliderMasPedidos();
    showToast("🔄 Catálogo restablecido a valores iniciales");
  }
}

// Cart & Quotation Functions
function addToCart(gameId) {
  try { playAddCartSound(); } catch(e){}
  const game = catalogGames.find(g => g.id === gameId);
  if (!game) return;

  const existing = cart.find(item => item.id === gameId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: game.id,
      name: game.name,
      price: game.price || 4000,
      image: game.image,
      quantity: 1
    });
  }

  saveCartToStorage();
  showToast(`🛒 "${game.name}" agregado al carrito`);
}

function updateCartBadge() {
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalSum = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const badge = document.getElementById('cart-count-badge');
  if (badge) {
    badge.textContent = totalItems;
  }

  const floatingCount = document.getElementById('floating-cart-count');
  if (floatingCount) {
    floatingCount.textContent = totalItems;
  }

  const floatingTotal = document.getElementById('floating-cart-total');
  if (floatingTotal) {
    floatingTotal.textContent = `$${totalSum.toLocaleString('es-AR')}`;
  }
}

function openCartModal() {
  try { playModalSound(); } catch(e){}
  renderCartModalContent();
  const modal = document.getElementById('cart-modal');
  if (modal) modal.classList.add('active');
}

function closeCartModal() {
  try { playClickSound(); } catch(e){}
  const modal = document.getElementById('cart-modal');
  if (modal) modal.classList.remove('active');
}

function updateQuantity(gameId, change) {
  try { playClickSound(); } catch(e){}
  const item = cart.find(i => i.id === gameId);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== gameId);
  }
  saveCartToStorage();
  renderCartModalContent();
}

function removeFromCart(gameId) {
  try { playClickSound(); } catch(e){}
  cart = cart.filter(i => i.id !== gameId);
  saveCartToStorage();
  renderCartModalContent();
}

function renderCartModalContent() {
  const listContainer = document.getElementById('cart-items-list');
  const totalLabel = document.getElementById('cart-total-price');
  const shippingFill = document.getElementById('shipping-progress-bar-fill');
  const shippingText = document.getElementById('shipping-progress-text');

  if (!listContainer) return;

  const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);
  const progressPercent = Math.min(100, Math.round((totalQuantity / 5) * 100));

  if (shippingFill) {
    shippingFill.style.width = `${progressPercent}%`;
  }

  if (shippingText) {
    if (totalQuantity === 0) {
      shippingText.innerHTML = `🚚 Agrega 5 juegos para calificar para <strong>ENVÍO A DOMICILIO en Río Grande</strong> (0/5)`;
    } else if (totalQuantity < 5) {
      const remaining = 5 - totalQuantity;
      shippingText.innerHTML = `🚚 Agrega <strong>${remaining} ${remaining === 1 ? 'juego más' : 'juegos más'}</strong> para calificar para <strong>ENVÍO A DOMICILIO en Río Grande</strong> (${totalQuantity}/5)`;
    } else {
      shippingText.innerHTML = `🎉 ¡Meta alcanzada! Tienes <strong>${totalQuantity} juegos</strong>. Calificas para <strong>ENVÍO A DOMICILIO en Río Grande</strong>.`;
    }
  }

  if (cart.length === 0) {
    listContainer.innerHTML = `
      <div style="text-align: center; padding: 30px; color: var(--text-muted);">
        <p>Tu carrito está vacío.</p>
        <p style="font-size: 0.85rem; margin-top: 6px;">Selecciona juegos del catálogo presionando "🛒 Agregar al carrito".</p>
      </div>
    `;
    if (totalLabel) totalLabel.textContent = "$0";
    return;
  }

  let totalSum = 0;

  listContainer.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    totalSum += itemTotal;
    const imgSrc = sanitizeImageUrl(item.image, item.name);

    return `
      <div class="cart-item">
        <img class="cart-item-img" src="${imgSrc}" alt="${item.name}" onerror="this.onerror=null; this.src='${getSVGPlaceholder(item.name)}';">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price.toLocaleString('es-AR')} x ${item.quantity} = $${itemTotal.toLocaleString('es-AR')}</div>
        </div>
        <div class="cart-qty-controls">
          <button class="btn-qty" onclick="updateQuantity('${item.id}', -1)">-</button>
          <span>${item.quantity}</span>
          <button class="btn-qty" onclick="updateQuantity('${item.id}', 1)">+</button>
          <button class="btn-qty" style="background: rgba(255, 0, 127, 0.2); border-color: var(--magenta-glow); margin-left: 6px;" onclick="removeFromCart('${item.id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join('');

  if (totalLabel) {
    totalLabel.textContent = `$${totalSum.toLocaleString('es-AR')}`;
  }
}

// Send Order directly via WhatsApp to number 2964476309
function sendWhatsAppOrder() {
  if (cart.length === 0) {
    alert("Tu carrito está vacío. Agrega al menos un juego para enviar el pedido.");
    return;
  }

  try { playAddCartSound(); } catch(e){}

  let message = "🎮 *PEDIDO DE JUEGOS DE PS2 EN DVD*\n\n";
  message += "Hola, quisiera realizar el siguiente pedido:\n\n";

  let totalSum = 0;
  cart.forEach((item, index) => {
    const itemSubtotal = item.price * item.quantity;
    totalSum += itemSubtotal;
    message += `${index + 1}. *${item.name}* (x${item.quantity}) - $${itemSubtotal.toLocaleString('es-AR')}\n`;
  });

  message += `\n💰 *TOTAL A PAGAR:* $${totalSum.toLocaleString('es-AR')}\n`;
  message += "📍 *ZONA:* Río Grande, Tierra del Fuego\n";
  message += "💳 *MEDIO DE PAGO:* Los juegos se pagan al momento de la entrega.\n\n";
  message += "📌 Por favor confírmame disponibilidad para coordinar la entrega o envío. ¡Muchas gracias!";

  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappURL, '_blank');
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initData();

  let searchDebounceTimer = null;
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        handleSearch(e.target.value);
      }, 120);
    });
  }

  // Keyboard shortcut: Escape closes active modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartModal();
      closeQuickviewModal();
      closeAddGameModal();
      closeEditGameModal();
    }
  });

  // Close modals when clicking on background overlay
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });
});

