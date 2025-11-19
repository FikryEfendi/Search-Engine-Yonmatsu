// ============================================
// SCRIPT.JS - SEARCH ENGINE LOGIC (MODIFIED FOR database.json)
// ============================================

// State Management
let currentState = {
    character: '',
    selectedKata: '',
    selectedKalimat: '',
    level: 0
};

// Database akan diload dari database.json
let database = {};

// DOM Elements
const searchInput = document.getElementById('searchInput');
const level1Section = document.getElementById('level1Section');
const level2Section = document.getElementById('level2Section');
const level3Section = document.getElementById('level3Section');
const level1Results = document.getElementById('level1Results');
const level2Results = document.getElementById('level2Results');
const level1Count = document.getElementById('level1Count');
const level2Count = document.getElementById('level2Count');
const scrollTopBtn = document.getElementById('scrollTopBtn');

// ============================================
// LOAD DATABASE FROM JSON FILE
// ============================================
async function loadDatabase() {
    try {
        const response = await fetch('database.json');
        if (!response.ok) {
            throw new Error('Gagal memuat database.json');
        }
        database = await response.json();
        console.log('✅ Database berhasil dimuat:', database);
        searchInput.disabled = false;
        searchInput.placeholder = 'Masukkan 1 Karakter (a, b, c, ...)';
    } catch (error) {
        console.error('❌ Error loading database:', error);
        alert('Gagal memuat database. Pastikan file database.json ada di folder yang sama.');
        searchInput.placeholder = 'Error: Database tidak dapat dimuat';
        searchInput.disabled = true;
    }
}

// Load database saat halaman dimuat
window.addEventListener('load', () => {
    loadDatabase();
    searchInput.focus();
});

// Scroll to Top Button
window.addEventListener('scroll', function () {
    if (window.pageYOffset > 300) {
        scrollTopBtn.classList.add('show');
    } else {
        scrollTopBtn.classList.remove('show');
    }
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// LEVEL 1: Input Karakter → Tampilkan Kata Dasar
// ============================================
searchInput.addEventListener('input', function (e) {
    const input = e.target.value.trim().toLowerCase();

    if (input === '') {
        resetAllLevels();
        return;
    }

    const firstChar = input.charAt(0);

    // Cek apakah karakter ada di database
    if (database[firstChar]) {
        currentState.character = firstChar;
        currentState.level = 1;
        displayLevel1(firstChar);
        hideLevel2();
        hideLevel3();
    } else {
        resetAllLevels();
        alert(`Karakter "${firstChar}" belum tersedia dalam database.\nCoba karakter lain seperti: a, b, c, dll.`);
    }
});

function displayLevel1(character) {
    const kataDasar = Object.keys(database[character]);
    
    level1Results.innerHTML = '';
    level1Count.textContent = `${kataDasar.length} Kata Tersedia`;

    kataDasar.forEach((kata, index) => {
        const card = document.createElement('div');
        card.className = 'kata-card';
        card.style.animationDelay = `${index * 0.05}s`;
        card.innerHTML = `<div class="kata-text">${kata.toUpperCase()}</div>`;

        card.addEventListener('click', () => selectKata(character, kata));
        level1Results.appendChild(card);
    });

    level1Section.classList.remove('hidden');
    setTimeout(() => {
        level1Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// ============================================
// LEVEL 2: Klik Kata → Tampilkan Kalimat
// ============================================
function selectKata(character, kata) {
    currentState.selectedKata = kata;
    currentState.level = 2;
    displayLevel2(character, kata);
    hideLevel3();

    setTimeout(() => {
        level2Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function displayLevel2(character, kata) {
    const kalimatObj = database[character][kata];

    if (!kalimatObj) {
        alert('Kalimat tidak tersedia untuk kata ini.');
        return;
    }

    // Ambil semua kalimat (keys dari object)
    const kalimatList = Object.keys(kalimatObj);

    level2Results.innerHTML = '';
    level2Count.textContent = `${kalimatList.length} Kalimat dari kata "${kata}"`;

    kalimatList.forEach((kalimat, index) => {
        const card = document.createElement('div');
        card.className = 'kalimat-card';
        card.style.animationDelay = `${index * 0.08}s`;
        card.innerHTML = `
            <span class="kalimat-number">${index + 1}</span>
            <span class="kalimat-text">${kalimat}</span>
        `;
        card.addEventListener('click', () => selectKalimat(character, kata, kalimat));
        level2Results.appendChild(card);
    });

    level2Section.classList.remove('hidden');
}

// ============================================
// LEVEL 3: Klik Kalimat → Tampilkan Detail
// ============================================
function selectKalimat(character, kata, kalimat) {
    currentState.selectedKalimat = kalimat;
    currentState.level = 3;
    displayLevel3(character, kata, kalimat);

    setTimeout(() => {
        level3Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function displayLevel3(character, kata, kalimat) {
    const detail = database[character][kata][kalimat];

    if (!detail) {
        alert('Detail tidak tersedia untuk kalimat ini.');
        return;
    }

    // ✅ INFORMASI TEXT
    const infoContent = document.getElementById('infoContent');
    infoContent.innerHTML = `
        <p style="font-size: 1.1em; line-height: 1.8; color: #333;">
            ${detail.teks}
        </p>
    `;

    // ✅ IMAGE SECTION
    const imageContent = document.getElementById('imageContent');
    if (detail.foto && detail.foto !== '') {
        imageContent.innerHTML = `
            <img src="${detail.foto}" alt="${kalimat}" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x400?text=Gambar+Tidak+Tersedia';">
        `;
    } else {
        imageContent.innerHTML = '<p style="text-align: center; color: #999;">Gambar tidak tersedia</p>';
    }

    // ✅ VIDEO SECTION
    const videoContent = document.getElementById('videoContent');
    if (detail.video && detail.video !== '') {
        videoContent.innerHTML = `
            <video controls style="width: 100%; max-height: 500px;">
                <source src="${detail.video}" type="video/mp4">
                Browser Anda tidak mendukung tag video.
            </video>
        `;
    } else {
        videoContent.innerHTML = '<p style="text-align: center; color: #999;">Video tidak tersedia</p>';
    }

    level3Section.classList.remove('hidden');
}

// ============================================
// NAVIGATION & RESET
// ============================================
function backToLevel1() {
    hideLevel2();
    hideLevel3();
    currentState.level = 1;
    currentState.selectedKata = '';
    currentState.selectedKalimat = '';
    setTimeout(() => {
        level1Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function backToLevel2() {
    hideLevel3();
    currentState.level = 2;
    currentState.selectedKalimat = '';
    setTimeout(() => {
        level2Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// ============================================
// UTILITIES
// ============================================
function hideLevel1() { level1Section.classList.add('hidden'); }
function hideLevel2() { level2Section.classList.add('hidden'); }
function hideLevel3() { level3Section.classList.add('hidden'); }

function resetAllLevels() {
    hideLevel1();
    hideLevel2();
    hideLevel3();
    currentState = { character: '', selectedKata: '', selectedKalimat: '', level: 0 };
}

// ============================================
// SHORTCUTS
// ============================================
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        searchInput.value = '';
        resetAllLevels();
        searchInput.focus();
    }
    if (e.key === 'Backspace' && searchInput !== document.activeElement) {
        if (currentState.level === 3) backToLevel2();
        else if (currentState.level === 2) backToLevel1();
    }
});

// ============================================
// INIT
// ============================================
console.log('🔍 Yonmatsu Search Engine Ready!');