/* ==========================================================================
   URBANKEY PROPERTIES - Elite Prestige Collection Application Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // --- INITIAL DATA & LOCAL STORAGE SETUP ---
  const DEFAULT_LISTINGS = [
    {
      name: "The Oakridge Estate",
      location: "Colombo Harbor",
      price: "42,000,000",
      type: "suburban",
      description: "Warm organic materials meet clean geometric concrete structures, blending seamlessly with native woodland grounds, custom fireplaces, and expansive gardens.",
      image: "assets/suburban_home.png"
    },
    {
      name: "Aether Penthouse Suite",
      location: "Mount Lavinia",
      price: "85,000,000",
      type: "penthouse",
      description: "Sleek multi-level glass ceilings hanging above the city line, boasting bespoke gold finishes, private glass elevators, and panoramic metropolitan terraces.",
      image: "assets/urban_penthouse.png"
    },
    {
      name: "The Miramar Horizon",
      location: "Galle Bay",
      price: "128,000,000",
      type: "villa",
      description: "Modern oceanfront sanctuaries featuring zero-edge infinity pools, bleached limestone architecture, custom outdoor lounges, and expansive glass portals facing the sea.",
      image: "assets/beachfront_villa.png"
    }
  ];

  let listings = JSON.parse(localStorage.getItem('prestige_listings'));
  if (!listings || listings.length === 0) {
    listings = DEFAULT_LISTINGS;
    localStorage.setItem('prestige_listings', JSON.stringify(listings));
  }

  // --- STATE ---
  let uploadedImageBase64 = null;


  // --- HEADER SCROLL DETECTOR ---
  const header = document.querySelector('.luxury-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });


  // --- SLIDING CATEGORIES DRAWER ---
  const drawerOverlay = document.getElementById('category-drawer-overlay');
  const categoryTrigger = document.getElementById('btn-category-trigger');
  const drawerClose = document.getElementById('btn-close-drawer');
  const drawerItems = document.querySelectorAll('.drawer-item');

  function openDrawer() {
    drawerOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawerOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  categoryTrigger.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  drawerOverlay.addEventListener('click', (e) => {
    if (e.target === drawerOverlay) closeDrawer();
  });

  drawerItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const type = item.getAttribute('data-type');
      closeDrawer();
      
      // Filter the listings catalog below
      filterAndRenderListings(type, 'all', 'all');
      
      // Scroll to estates section smoothly
      document.getElementById('estates').scrollIntoView({ behavior: 'smooth' });
    });
  });


  // --- 3D SPLIT PANEL HERO TILT ---
  const splitPanels = document.querySelectorAll('.split-panel');

  splitPanels.forEach(panel => {
    panel.addEventListener('mouseenter', () => {
      splitPanels.forEach(p => p.classList.remove('active'));
      panel.classList.add('active');
    });

    panel.addEventListener('mousemove', (e) => {
      const rect = panel.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // 3D rotations angles
      const rotateY = (x / rect.width) * 12;
      const rotateX = -(y / rect.height) * 12;
      
      const bg = panel.querySelector('.panel-bg');
      const hud = panel.querySelector('.panel-hud');
      
      bg.style.transform = `scale(1.06) rotateX(${rotateX * 0.4}deg) rotateY(${rotateY * 0.4}deg)`;
      hud.style.transform = `translateY(0) translateZ(20px) rotateX(${rotateX * 0.5}deg) rotateY(${rotateY * 0.5}deg)`;
    });

    panel.addEventListener('mouseleave', () => {
      const bg = panel.querySelector('.panel-bg');
      const hud = panel.querySelector('.panel-hud');
      
      bg.style.transform = 'scale(1) rotateX(0deg) rotateY(0deg)';
      hud.style.transform = 'translateY(30px) translateZ(0px) rotateX(0deg) rotateY(0deg)';
    });

    // Mobile/tablet click scroll to catalog
    panel.addEventListener('click', () => {
      const type = panel.getAttribute('data-property');
      filterAndRenderListings(type, 'all', 'all');
      document.getElementById('estates').scrollIntoView({ behavior: 'smooth' });
    });
  });


  // --- MAIN ESTATES GRID RENDERER ---
  const listingsGrid = document.getElementById('listings-grid');

  function renderListingsCatalog(filteredListings) {
    listingsGrid.innerHTML = '';
    
    if (filteredListings.length === 0) {
      listingsGrid.innerHTML = `
        <div class="no-listings-message" style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--prestige-charcoal-muted);">
          <p>No estates match your selected filter criteria. Please adjust your parameters.</p>
          <button id="btn-reset-catalog-filter" style="margin-top: 15px; padding: 8px 16px; background: var(--prestige-gold); border: none; color: white; cursor: pointer; border-radius: 4px;">Reset Filters</button>
        </div>
      `;
      document.getElementById('btn-reset-catalog-filter').addEventListener('click', () => {
        renderListingsCatalog(listings);
      });
      return;
    }

    filteredListings.forEach(prop => {
      const card = document.createElement('div');
      card.className = 'listing-card';
      
      // Formatting price with commas
      const formattedPrice = parseFloat(prop.price.replace(/,/g, '')).toLocaleString();
      const typeLabel = prop.type ? prop.type.charAt(0).toUpperCase() + prop.type.slice(1) : 'Estate';
      
      // Generate pre-filled WhatsApp link
      const waText = encodeURIComponent(`Hello UrbanKey Properties, I am interested in inquiring about "${prop.name}" located in ${prop.location} valued at LKR ${formattedPrice}.`);
      const waLink = `https://wa.me/94762033062?text=${waText}`;

      card.innerHTML = `
        <div class="card-img-wrapper">
          <img src="${prop.image}" alt="${prop.name}" class="card-img" onerror="this.src='assets/suburban_home.png'">
          <span class="card-type-tag">${typeLabel}</span>
        </div>
        <div class="card-content">
          <span class="card-coords">LOC: ${prop.location.toUpperCase()}</span>
          <h3 class="card-title">${prop.name}</h3>
          <span class="card-price">LKR ${formattedPrice}</span>
          <p class="card-desc">${prop.description}</p>
          <a href="${waLink}" target="_blank" class="btn-card-inquire">INQUIRE ON WHATSAPP</a>
        </div>
      `;
      
      listingsGrid.appendChild(card);
    });
  }

  function filterAndRenderListings(type, locationQuery, priceRange) {
    let result = listings;

    // Filter by Type
    if (type && type !== 'all') {
      result = result.filter(item => item.type === type);
    }

    // Filter by Location
    if (locationQuery && locationQuery !== 'all' && locationQuery.trim() !== '') {
      const query = locationQuery.toLowerCase().trim();
      result = result.filter(item => item.location.toLowerCase().includes(query));
    }

    // Filter by Price
    if (priceRange && priceRange !== 'all') {
      result = result.filter(item => {
        const priceNum = parseFloat(item.price.replace(/,/g, ''));
        if (priceRange === 'low') {
          return priceNum < 50000000;
        } else if (priceRange === 'med') {
          return priceNum >= 50000000 && priceNum <= 100000000;
        } else if (priceRange === 'high') {
          return priceNum > 100000000;
        }
        return true;
      });
    }

    renderListingsCatalog(result);
  }


  // --- SEARCH FORM HANDLER ---
  const searchFilterForm = document.getElementById('search-filter-form');
  const buyRentToggles = document.querySelectorAll('.buy-rent-toggle .toggle-option');
  
  buyRentToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      buyRentToggles.forEach(t => t.classList.remove('active'));
      toggle.classList.add('active');
    });
  });

  searchFilterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const type = document.getElementById('search-type').value;
    const location = document.getElementById('search-location').value;
    const price = document.getElementById('search-price').value;
    
    filterAndRenderListings(type, location, price);
    
    // Smooth scroll to catalog grid
    document.getElementById('estates').scrollIntoView({ behavior: 'smooth' });
  });


  // --- ADMIN AUTHENTICATION GATEWAY ---
  const adminAuthModal = document.getElementById('admin-auth-modal');
  const btnAdminNav = document.getElementById('btn-admin-nav');
  const btnCloseAuth = document.getElementById('btn-close-auth');
  const adminAuthForm = document.getElementById('admin-auth-form');
  const adminPasscodeInput = document.getElementById('admin-passcode');
  const adminSection = document.getElementById('admin-dashboard-section');
  const btnLockTerminal = document.getElementById('btn-lock-terminal');

  // Check Session storage for persisted auth
  if (sessionStorage.getItem('uk_admin_authenticated') === 'true') {
    unlockAdminDashboard();
  }

  function openAuthModal() {
    if (sessionStorage.getItem('uk_admin_authenticated') === 'true') {
      adminSection.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    adminAuthModal.classList.add('active');
    adminPasscodeInput.value = '';
    document.body.style.overflow = 'hidden';
  }

  function closeAuthModal() {
    adminAuthModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  btnAdminNav.addEventListener('click', openAuthModal);
  btnCloseAuth.addEventListener('click', closeAuthModal);
  adminAuthModal.addEventListener('click', (e) => {
    if (e.target === adminAuthModal) closeAuthModal();
  });

  // Handle Passcode check
  adminAuthForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const passcode = adminPasscodeInput.value;
    
    if (passcode === 'urbankey2026') {
      sessionStorage.setItem('uk_admin_authenticated', 'true');
      closeAuthModal();
      unlockAdminDashboard();
      
      // Scroll to dashboard section
      setTimeout(() => {
        adminSection.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } else {
      alert("ERROR: Security override failed. Invalid access passcode.");
      adminPasscodeInput.value = '';
    }
  });

  function unlockAdminDashboard() {
    adminSection.classList.add('active');
    btnAdminNav.textContent = 'ADMIN CONTROL';
    btnAdminNav.style.borderColor = 'var(--prestige-gold)';
    renderAdminLedger();
  }

  function lockAdminDashboard() {
    sessionStorage.removeItem('uk_admin_authenticated');
    adminSection.classList.remove('active');
    btnAdminNav.textContent = 'ADMIN PORTAL';
    btnAdminNav.style.borderColor = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  btnLockTerminal.addEventListener('click', lockAdminDashboard);


  // --- ADMIN LEDGER & INGESTION LOGIC ---
  const pSrcFile = document.getElementById('p-src-file');
  const pSrcUrl = document.getElementById('p-src-url');
  const pFileZone = document.getElementById('p-file-zone');
  const pUrlZone = document.getElementById('p-url-zone');
  const pImageFileInput = document.getElementById('p-image-file');
  const pImageUrlInput = document.getElementById('p-image-url');
  const pFileIndicator = document.getElementById('p-file-indicator');
  const btnClearLoadedFile = document.getElementById('btn-clear-loaded-file');
  const prestigeAdminForm = document.getElementById('prestige-admin-form');
  const adminLedgerTbody = document.getElementById('admin-ledger-tbody');
  const btnResetListing = document.getElementById('btn-reset-listing');

  // Toggle Input Sources
  pSrcFile.addEventListener('change', toggleImageSource);
  pSrcUrl.addEventListener('change', toggleImageSource);

  function toggleImageSource() {
    if (pSrcFile.checked) {
      pFileZone.style.display = 'block';
      pUrlZone.className = 'p-url-input-hidden';
      pImageUrlInput.required = false;
    } else {
      pFileZone.style.display = 'none';
      pUrlZone.className = 'p-url-input-visible';
      pImageUrlInput.required = true;
    }
  }

  // File Upload Drag & Drop
  pFileZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    pFileZone.classList.add('dragover');
  });

  pFileZone.addEventListener('dragleave', () => {
    pFileZone.classList.remove('dragover');
  });

  pFileZone.addEventListener('drop', (e) => {
    e.preventDefault();
    pFileZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  });

  pFileZone.addEventListener('click', () => {
    pImageFileInput.click();
  });

  pImageFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  });

  // Explicit Browse trigger wiring (helpful for mobile taps)
  const browseTrigger = document.getElementById('browse-trigger');
  if (browseTrigger) {
    browseTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      pImageFileInput.click();
    });
  }

  function processFile(file) {
    if (!file.type.startsWith('image/')) {
      alert("Error: File must be a valid image.");
      return;
    }
    const reader = new FileReader();
    reader.onload = function(event) {
      uploadedImageBase64 = event.target.result;
      pFileIndicator.classList.remove('file-loaded-indicator-hidden');
      pFileIndicator.querySelector('.file-indicator-name').textContent = `Loaded: ${file.name}`;
    };
    reader.readAsDataURL(file);
  }

  btnClearLoadedFile.addEventListener('click', (e) => {
    e.stopPropagation();
    resetFileLoad();
  });

  function resetFileLoad() {
    pImageFileInput.value = '';
    uploadedImageBase64 = null;
    pFileIndicator.classList.add('file-loaded-indicator-hidden');
  }

  // Render Admin Ledger Table
  function renderAdminLedger() {
    adminLedgerTbody.innerHTML = '';
    
    listings.forEach((prop, index) => {
      const tr = document.createElement('tr');
      const formattedPrice = parseFloat(prop.price.replace(/,/g, '')).toLocaleString();
      
      tr.innerHTML = `
        <td>
          <div class="table-thumbnail-wrapper">
            <img src="${prop.image}" alt="${prop.name}" onerror="this.src='assets/suburban_home.png'">
          </div>
        </td>
        <td>
          <span class="table-title">${prop.name}</span>
          <span class="table-loc">Loc: ${prop.location}</span>
        </td>
        <td><span class="table-price-val">LKR ${formattedPrice}</span></td>
        <td>
          <button class="btn-delete-row" data-index="${index}">DELETE</button>
        </td>
      `;
      
      adminLedgerTbody.appendChild(tr);
    });

    // Attach delete listeners
    document.querySelectorAll('.btn-delete-row').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.getAttribute('data-index'));
        deleteListingRecord(index);
      });
    });
  }

  function deleteListingRecord(index) {
    if (listings.length <= 1) {
      alert("ERROR: Security override failed. Portfolio ledger must contain at least one estate listing.");
      return;
    }
    
    const propName = listings[index].name;
    if (confirm(`Authorize permanent record deletion for "${propName}"?`)) {
      listings.splice(index, 1);
      localStorage.setItem('prestige_listings', JSON.stringify(listings));
      
      renderAdminLedger();
      renderListingsCatalog(listings);
      alert(`RECORD PURGED: "${propName}" removed from public listings.`);
    }
  }

  // Ingestion Form Submit (Only Create)
  prestigeAdminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('p-name').value.trim();
    const priceNum = parseFloat(document.getElementById('p-price').value);
    const location = document.getElementById('p-location').value.trim();
    const type = 'suburban';
    const description = document.getElementById('p-desc').value.trim();
    
    let finalImage = "assets/suburban_home.png"; // Default fallback
    
    if (pSrcFile.checked) {
      if (uploadedImageBase64) {
        finalImage = uploadedImageBase64;
      } else {
        alert("Please browse or drag an image file from your computer.");
        return;
      }
    } else {
      const url = pImageUrlInput.value.trim();
      if (url) {
        finalImage = url;
      } else {
        alert("Please provide a valid internet image URL.");
        return;
      }
    }

    const payload = {
      name,
      location,
      price: priceNum.toString(),
      type,
      description,
      image: finalImage
    };

    // Push new listing
    listings.push(payload);
    localStorage.setItem('prestige_listings', JSON.stringify(listings));
    
    // Refresh UI
    resetAdminForm();
    renderAdminLedger();
    renderListingsCatalog(listings);
    
    alert(`RECORD COMPILED: "${name}" has been published to the portfolio listings.`);
  });

  function resetAdminForm() {
    prestigeAdminForm.reset();
    document.getElementById('edit-index').value = "-1";
    pSrcFile.checked = true;
    toggleImageSource();
    resetFileLoad();
    pImageUrlInput.value = '';
  }

  btnResetListing.addEventListener('click', resetAdminForm);


  // --- APP INITIALIZER RUNS ---
  renderListingsCatalog(listings);

});
