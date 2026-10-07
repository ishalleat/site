/**
 * hallaTheStore (hTS) - Master JavaScript
 * Handles:
 * - Time-based automatic Dark Mode (18:00 - 06:00)
 * - Manual Theme Toggle Switch with localStorage persistence
 * - Left Drawer Navbar (Slide-in / Slide-out)
 * - Dynamic file downloader (E-Katalog hallaTheStore)
 * - Toast notification feedback
 * - Interactive product modal & category filtering
 */

(function () {
  'use strict';

  // State Management
  const STORAGE_KEY = 'hts_user_theme_preference';
  let isManualOverride = localStorage.getItem(STORAGE_KEY) !== null;

  /* ==========================================================================
     1. Dark Mode System (Automatic 18:00 - 06:00 + Manual Toggle Switch)
     ========================================================================== */

  /**
   * Determine if current local time is between 6 PM (18:00) and 6 AM (06:00)
   * @returns {boolean}
   */
  function isNightHour() {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  }

  /**
   * Resolve appropriate theme:
   * Prioritize user manual preference, otherwise use time-based automatic mode
   */
  function determineActiveTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    // Time-based automatic
    return isNightHour() ? 'dark' : 'light';
  }

  /**
   * Apply theme to <html> and update all toggle buttons
   * @param {'dark'|'light'} theme 
   * @param {boolean} notify 
   */
  function applyTheme(theme, notify = false) {
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeToggleUI(theme);

    if (notify) {
      const modeName = theme === 'dark' ? 'Mode Malam (Dark)' : 'Mode Terang (Light)';
      showToast(`🌙 Beralih ke ${modeName}`, 'info');
    }
  }

  /**
   * Updates all theme switchers in header & drawer
   */
  function updateThemeToggleUI(theme) {
    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach((btn) => {
      const label = btn.querySelector('.theme-btn-text');
      if (label) {
        label.textContent = theme === 'dark' ? 'Gelap' : 'Terang';
      }
      btn.setAttribute('aria-label', `Ganti ke mode ${theme === 'dark' ? 'terang' : 'gelap'}`);
    });

    const statusBadges = document.querySelectorAll('.time-auto-badge');
    statusBadges.forEach((badge) => {
      if (isManualOverride) {
        badge.textContent = 'Manual';
        badge.title = 'Pengaturan manual aktif. Klik reset untuk kembali ke jadwal otomatis.';
      } else {
        const night = isNightHour();
        badge.textContent = night ? 'Auto 18-06 (Malam)' : 'Auto 06-18 (Siang)';
        badge.title = 'Otomatis gelap jam 18:00 - 06:00';
      }
    });
  }

  /**
   * Toggle theme manually
   */
  function toggleThemeManual() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    isManualOverride = true;
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next, true);
  }

  /**
   * Initialize theme system & schedule periodic check if on auto
   */
  function initThemeSystem() {
    const initialTheme = determineActiveTheme();
    applyTheme(initialTheme, false);

    // Bind all theme toggle buttons
    document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleThemeManual();
      });
    });

    // Check every minute if still on auto mode
    setInterval(() => {
      if (!isManualOverride) {
        const expected = isNightHour() ? 'dark' : 'light';
        const current = document.documentElement.getAttribute('data-theme');
        if (expected !== current) {
          applyTheme(expected, true);
        }
      }
    }, 60000);
  }

  /* ==========================================================================
     2. Left Drawer Navbar (Off-canvas slide-in)
     ========================================================================== */
  function initLeftDrawer() {
    const drawer = document.getElementById('leftNavbarDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const openBtns = document.querySelectorAll('.open-drawer-btn');
    const closeBtns = document.querySelectorAll('.close-drawer-btn');

    if (!drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add('active');
      backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      drawer.classList.remove('active');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    }

    openBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openDrawer();
      });
    });

    closeBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeDrawer();
      });
    });

    backdrop.addEventListener('click', closeDrawer);

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        closeDrawer();
      }
    });

    // Close drawer when clicking internal smooth scroll anchors
    drawer.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => {
        closeDrawer();
      });
    });
  }

  /* ==========================================================================
     3. Download File System (E-Katalog & Brosur Produk)
     ========================================================================== */
  function initDownloadCatalog() {
    const downloadBtns = document.querySelectorAll('.trigger-download-catalog');

    downloadBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();

        // Generate and trigger download of genuine comprehensive Catalog file
        generateAndDownloadCatalogFile();
        showToast('📥 Mengunduh Katalog Lengkap hallaTheStore...', 'success');
      });
    });
  }

  function generateAndDownloadCatalogFile() {
    const catalogContent = `==================================================================
           HALLATHESTORE (hTS) - OFFICIAL PRODUCT CATALOG 2026
                   Modern Lifestyle & Daily Essentials
==================================================================

Official Store Links:
- Shopee    : https://shopee.co.id/hallathestore
- Tokopedia : https://tokopedia.com/hallathestore
- WhatsApp  : +62 812-3456-7890
- Instagram : @hallathestore
- TikTok    : @hallathestore

------------------------------------------------------------------
DAFTAR PRODUK UNGGULAN & SPESIFIKASI:
------------------------------------------------------------------

1. hTS Urban Stealth Backpack Pro (Anti-Air & Port USB)
   - Kategori    : Fashion & Aksesoris
   - Bahan       : Premium Cordura 1000D Waterproof
   - Kompartemen : Laptop up to 15.6 inch, hidden passport pocket
   - Harga Normal: Rp 389.000
   - Harga Promo : Rp 279.000 (Diskon 28%)
   - Garansi     : 1 Tahun Resleting & Jahitan

2. hTS Wireless Noise-Cancelling Buds Neo
   - Kategori    : Audio & Gadget
   - Driver      : 13mm Bio-Diaphragm High Definition
   - Fitur       : Active Noise Cancelling (ANC), Bluetooth 5.4, IPX5
   - Baterai     : 36 Jam Total Playback dengan Case
   - Harga Normal: Rp 450.000
   - Harga Promo : Rp 299.000 (Diskon 33%)

3. hTS Smart Minimalist Leather Wallet (RFID Blocking)
   - Kategori    : Leather Goods
   - Bahan       : Genuine Crazy Horse Full-Grain Leather
   - Fitur       : Quick card ejection mechanism, RFID Blocking
   - Kapasitas   : 8-10 Kartu + Slot Uang Kertas
   - Harga Normal: Rp 199.000
   - Harga Promo : Rp 149.000

4. hTS Heavyweight Oversized Graphic Tee (240 GSM)
   - Kategori    : Apparel
   - Bahan       : 100% Combed Cotton Heavyweight 240 GSM
   - Sablon      : High Density Plastisol Doff
   - Ukuran      : M, L, XL, XXL (Unisex)
   - Harga Normal: Rp 185.000
   - Harga Promo : Rp 129.000

5. hTS Thermal Vacuum Tumbler Explorer 650ml
   - Kategori    : Lifestyle
   - Material    : Double-wall Food Grade SUS 316 Stainless Steel
   - Ketahanan   : Dingin 24 Jam, Panas 12 Jam
   - Harga Normal: Rp 220.000
   - Harga Promo : Rp 165.000

------------------------------------------------------------------
KEUNTUNGAN BERBELANJA DI HALLATHESTORE:
------------------------------------------------------------------
* 100% Produk Original Teruji & Bergaransi
* Pengiriman Cepat Hari Ini (Same Day & Instant Tersedia)
* Cashback Ekstra & Gratis Ongkir s/d Rp 50.000 di Marketplace
* Layanan Pelanggan Ramah & Responsif 24/7

Terima kasih telah mempercayai hallaTheStore!
Dokumen ini diterbitkan secara resmi oleh hTS Digital System.
==================================================================`;

    const blob = new Blob([catalogContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Antropolog- Pendidikan.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /* ==========================================================================
     4. Toast Notifications
     ========================================================================== */
  function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-msg toast-${type}`;
    toast.innerHTML = `
      <span style="font-size: 1.1rem;">${type === 'success' ? '✅' : type === 'info' ? 'ℹ️' : '🔔'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 400);
    }, 3500);
  }

  /* ==========================================================================
     5. Product Filter & Search (For produk.html)
     ========================================================================== */
  function initProductCatalogPage() {
    const filterBtns = document.querySelectorAll('.pill-btn');
    const searchInput = document.querySelector('.search-input');
    const productCards = document.querySelectorAll('.catalog-card');

    if (!filterBtns.length && !searchInput && !productCards.length) return;

    let activeCategory = 'all';
    let searchQuery = '';

    function filterItems() {
      productCards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        const name = (card.querySelector('.product-name')?.textContent || '').toLowerCase();
        const desc = (card.querySelector('.product-desc-snippet')?.textContent || '').toLowerCase();

        const matchesCat = activeCategory === 'all' || cat === activeCategory;
        const matchesSearch = !searchQuery || name.includes(searchQuery) || desc.includes(searchQuery);

        if (matchesCat && matchesSearch) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.3s ease';
        } else {
          card.style.display = 'none';
        }
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-filter') || 'all';
        filterItems();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        filterItems();
      });
    }
  }

  /* ==========================================================================
     6. Product Modal Detail Viewer
     ========================================================================== */
  const PRODUCT_DETAILS = {
    '1': {
      title: 'hTS Urban Stealth Backpack Pro',
      category: 'Tas & Aksesoris',
      price: 'Rp 279.000',
      oldPrice: 'Rp 389.000',
      discount: '28% OFF',
      rating: '4.9 (420+ Terjual)',
      specs: [
        { label: 'Bahan', value: 'Cordura 1000D Waterproof + DWR Coating' },
        { label: 'Kapasitas', value: '25 Liter (Muat Laptop hingga 15.6")' },
        { label: 'Fitur', value: 'Port USB Charging, Hidden Anti-Theft Pocket' },
        { label: 'Resleting', value: 'YKK Waterproof Reversed Zipper' },
        { label: 'Garansi', value: '1 Tahun Tukar Baru' }
      ],
      desc: 'Dirancang untuk mobilitas tinggi, tas ini memiliki konstruksi kokoh tahan percikan air ekstrem dengan bantalan ergonomis bernapas di punggung.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Backpack',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Backpack'
    },
    '2': {
      title: 'hTS Wireless Buds Neo (ANC & Hi-Fi)',
      category: 'Audio & Gadget',
      price: 'Rp 299.000',
      oldPrice: 'Rp 450.000',
      discount: '33% OFF',
      rating: '4.9 (850+ Terjual)',
      specs: [
        { label: 'Koneksi', value: 'Bluetooth 5.4 Low Latency (40ms)' },
        { label: 'Driver', value: '13mm Bio-Diaphragm Dynamic Driver' },
        { label: 'Peredam Bising', value: 'Active Noise Cancelling s/d -35dB' },
        { label: 'Baterai', value: 'Total 36 Jam (8 jam earbuds + 28 jam case)' },
        { label: 'Waterproof', value: 'IPX5 Sweat & Rain Resistant' }
      ],
      desc: 'Earbuds nirkabel generasi mutakhir dengan bass bertenaga dan audio beresolusi tinggi, sempurna untuk musik, meeting kerja, maupun gaming.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Buds',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Buds'
    },
    '3': {
      title: 'hTS Minimalist RFID Leather Wallet',
      category: 'Leather Goods',
      price: 'Rp 149.000',
      oldPrice: 'Rp 199.000',
      discount: '25% OFF',
      rating: '4.8 (310+ Terjual)',
      specs: [
        { label: 'Bahan', value: 'Crazy Horse Genuine Top-Grain Leather' },
        { label: 'Teknologi', value: 'RFID / NFC Anti-Skimming Shielding' },
        { label: 'Kapasitas', value: 'Hingga 10 Kartu + Klip Uang Kertas' },
        { label: 'Mekanisme', value: 'One-Click Pop Up Slider' },
        { label: 'Dimensi', value: '9.8 x 6.5 x 1.4 cm (Ultra Slim)' }
      ],
      desc: 'Dompet pria elegan dengan tombol geser instan untuk mengeluarkan kartu secara bertingkat. Melindungi data kartu kredit dari pencurian digital.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Wallet',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Wallet'
    },
    '4': {
      title: 'hTS Heavyweight Oversized Tee 240 GSM',
      category: 'Apparel',
      price: 'Rp 129.000',
      oldPrice: 'Rp 185.000',
      discount: '30% OFF',
      rating: '4.9 (1.2k+ Terjual)',
      specs: [
        { label: 'Bahan', value: '100% Combed Heavyweight Cotton 240 GSM' },
        { label: 'Fitting', value: 'Drop Shoulder Boxy Oversized Cut' },
        { label: 'Sablon', value: 'High Density Plastisol Doff Premium' },
        { label: 'Ukuran', value: 'M, L, XL, XXL (Unisex)' },
        { label: 'Kerah', value: 'Rib 3.5cm Kokoh Tahan Molor' }
      ],
      desc: 'Kaos boxy premium dengan gramasi tebal yang tidak menerawang, jatuh dengan siluet sempurna untuk gaya kasual streetwear kontemporer.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Tee',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Tee'
    },
    '5': {
      title: 'hTS Vacuum Tumbler Explorer 650ml',
      category: 'Lifestyle',
      price: 'Rp 165.000',
      oldPrice: 'Rp 220.000',
      discount: '25% OFF',
      rating: '4.9 (590+ Terjual)',
      specs: [
        { label: 'Material', value: 'Double-wall Food Grade SUS 316 Stainless' },
        { label: 'Isolasi Panas', value: 'Hingga 12 Jam Panas (>65°C)' },
        { label: 'Isolasi Dingin', value: 'Hingga 24 Jam Dingin dengan Es batu' },
        { label: 'Tutup', value: 'Anti Bocor dengan Gagang Silikon Ergonomis' },
        { label: 'Kapasitas', value: '650 ml (Cocok untuk Daily Hydration)' }
      ],
      desc: 'Tumbler tahan banting berbahan stainless steel food grade SUS 316 yang aman untuk kopi panas maupun minuman dingin segar sepanjang hari.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Tumbler',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Tumbler'
    },
    '6': {
      title: 'hTS Magnetic Wireless Desk Lamp & Charger',
      category: 'Smart Home',
      price: 'Rp 219.000',
      oldPrice: 'Rp 295.000',
      discount: '26% OFF',
      rating: '4.8 (215+ Terjual)',
      specs: [
        { label: 'Output Charger', value: '15W Fast Qi Wireless Charging Pad' },
        { label: 'Pencahayaan', value: '3 Mode Warna Cahaya (Warm, White, Natural)' },
        { label: 'Dimming', value: 'Stepless Touch Brightness Control' },
        { label: 'Desain', value: 'Floating Ring Anti-Stres Minimalist' },
        { label: 'Power', value: 'USB Type-C 9V/2A' }
      ],
      desc: 'Lampu meja estetik dengan bantalan pengisi daya nirkabel cepat untuk smartphone Anda, memberikan nuansa hangat sekaligus produktif.',
      shopeeUrl: 'https://shopee.co.id/search?keyword=hallaTheStore%20Lamp',
      tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=hallaTheStore%20Lamp'
    }
  };

  function initProductModal() {
    const modalBackdrop = document.getElementById('productDetailModal');
    if (!modalBackdrop) return;

    const closeBtn = modalBackdrop.querySelector('.modal-close-btn');
    const triggerBtns = document.querySelectorAll('.view-detail-btn');

    function openModal(productId) {
      const item = PRODUCT_DETAILS[productId] || PRODUCT_DETAILS['1'];

      // Populate data
      document.getElementById('modalProductTitle').textContent = item.title;
      document.getElementById('modalProductCategory').textContent = item.category;
      document.getElementById('modalProductPrice').textContent = item.price;
      document.getElementById('modalProductOldPrice').textContent = item.oldPrice;
      document.getElementById('modalProductDiscount').textContent = item.discount;
      document.getElementById('modalProductRating').textContent = item.rating;
      document.getElementById('modalProductDesc').textContent = item.desc;

      // Populate specs
      const specsContainer = document.getElementById('modalProductSpecs');
      if (specsContainer) {
        specsContainer.innerHTML = item.specs.map(s => `
          <div class="specs-item">
            <span>${s.label}</span>
            <span>${s.value}</span>
          </div>
        `).join('');
      }

      // Populate marketplace links
      const shopeeBtn = document.getElementById('modalShopeeLink');
      const tokpedBtn = document.getElementById('modalTokopediaLink');
      if (shopeeBtn) shopeeBtn.href = item.shopeeUrl;
      if (tokpedBtn) tokpedBtn.href = item.tokopediaUrl;

      modalBackdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modalBackdrop.classList.remove('active');
      document.body.style.overflow = '';
    }

    triggerBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pid = btn.getAttribute('data-product-id') || '1';
        openModal(pid);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('active')) {
        closeModal();
      }
    });
  }

  /* ==========================================================================
     Initialize on DOM Ready
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeSystem();
    initLeftDrawer();
    initDownloadCatalog();
    initProductCatalogPage();
    initProductModal();
  });

  // Global helper for toast
  window.htsToast = showToast;
})();

