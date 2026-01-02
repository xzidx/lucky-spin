const summonVideo = document.getElementById('summon-video');
const summonContainer = document.getElementById('summon-container');
const flash = document.getElementById('flash');
const result = document.getElementById('result-screen');
const lobby = document.getElementById('lobby');

const rewardCard = document.getElementById('reward-card');
const starsEl = document.getElementById('stars');
const itemImg = document.getElementById('item-img');
const itemNameEl = document.querySelector('.item-name');

const sounds = {
    1: document.getElementById('s1'),
    2: document.getElementById('s2'),
    3: document.getElementById('s3'),
    4: document.getElementById('s4'),
    5: document.getElementById('s5'),
};

// Make all sounds loud
Object.values(sounds).forEach(s => s.volume = 1.0);

let starResult = null;
let isSpinning = false;

// Load spinCount from localStorage or start at 0
let spinCount = parseInt(localStorage.getItem('spinCount') || '0');

// Save spinCount whenever it changes
function saveSpinCount() {
    localStorage.setItem('spinCount', spinCount);
}

// Gacha roll
function rollRarity() {
    spinCount++;
    saveSpinCount(); // persist spin count

    // Pity: every 10th spin is guaranteed 5★
    if (spinCount % 10 === 0) return 5;

    const pool = [
        { star: 5, weight: 1 },
        { star: 4, weight: 10 },
        { star: 3, weight: 20 },
        { star: 2, weight: 30 },
        { star: 1, weight: 50 },
    ];

    let total = pool.reduce((s, r) => s + r.weight, 0);
    let rand = Math.random() * total;

    for (let r of pool) {
        rand -= r.weight;
        if (rand <= 0) return r.star;
    }
}

/* Start Spin */
function playGacha() {
    if (isSpinning) return;
    isSpinning = true;

    lobby.style.display = 'none';
    summonContainer.style.display = 'block';
    starResult = null;

    summonVideo.currentTime = 120; // start at 120s
    summonVideo.play();
}

/* Skip spin ONLY on ENTER key */
document.addEventListener('keydown', e => {
    if (e.code === 'Enter') {
        if (!isSpinning || starResult) return;

        starResult = rollRarity();

        // Only skip for 1★–4★
        if (starResult < 5) {
            endGacha(starResult);
        }
    }
});

/* Auto-end normal spins after 5s from 120s */
summonVideo.ontimeupdate = () => {
    if (!starResult && summonVideo.currentTime >= 125) { // 120 + 5s
        starResult = rollRarity();

        if (starResult < 5) {
            endGacha(starResult);
        }
        // 5★ spins continue until video ends
    }
};

/* Video ended handler */
summonVideo.onended = () => {
    if (!starResult) starResult = rollRarity();
    endGacha(starResult);
};

function endGacha(star) {
    summonVideo.pause();
    summonVideo.ontimeupdate = null;
    summonVideo.onended = null;

    const images = {
        1: "item1.png",
        2: "item2.png",
        3: "item3.png",
        4: "item4.png",
        5: "item5.png",
    };
    itemImg.src = images[star];

    const names = {
        1: "Normal Candy x1",
        2: "Normal Candy x2",
        3: "Jelly x1",
        4: "Milkita x1",
        5: "Speacial gift",
    };
    itemNameEl.textContent = names[star];

    rewardCard.className = `reward-card star-${star}`;
    starsEl.textContent = "★".repeat(star);

    const sound = sounds[star];
    sound.currentTime = 0;
    sound.play().catch(() => {});

    flash.classList.add('active-flash');

    setTimeout(() => {
        summonContainer.style.display = 'none';
        result.style.display = 'flex';
        isSpinning = false;
    }, 300);
}
