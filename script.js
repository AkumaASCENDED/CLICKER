let totalClicks = 0;
let balance = 0;
let totalEarned = 0;
let clickPower = 1;
let purchases = 0;

let clickTimes = [];

let lastGPMUpdate = Date.now();
let incomeHistory = [];

// улучшенный клик:
let clickUpgradeLevel = 0;
let clickUpgradeCost = 40;

const baseUpgradeCost = 40;
const clickPowerGrowth = 1.1;
const clickUpgradePriceGrowth = 1.2;

// автокликер:
let autoClickerLevel = 0;
let autoClickerCost = 400;

const autoClickerFixedCost = 500;
const autoClickerPriceGrowth = 0.15;

// Множитель:
let multiplierLevel = 0;
let baseMultiplier = 1.2;
let multiplier = 1;
let multiplierGoal = 2500;

// ТЕГИ
const clickButton = document.querySelector('#click');
const clicksDisplay = document.querySelector('#clicks');
const balanceDisplay = document.querySelector('#balance');
const clickPowerDisplay = document.querySelector('#click-power');

const buyedClickPowerLevelDisplay = document.querySelector('#buyed-clickPower-level');
const buyedClickPowerInfoDisplay = document.querySelector('#buyed-clickPower-info');
const buyedAutoClickerLevelDisplay = document.querySelector('#buyed-autoClicker-level');
const buyedAutoClickerInfoDisplay = document.querySelector('#buyed-autoClicker-info');
const buyedMultiplierLevelDisplay = document.querySelector('#buyed-multiplier-level');
const buyedMultiplierInfoDisplay = document.querySelector('#buyed-multiplier-info');

const buyedClickPowerCard = document.querySelector('#buyed-click-power-card');
const buyedAutoClickerCard = document.querySelector('#buyed-auto-clicker-card');
const buyedMultiplierCard = document.querySelector('#buyed-multiplier-card');
const buyedUpgrades = document.querySelector('#buyed-upgrades');

const clickerArea = document.querySelector('.clicker');

const upgradeButton = document.querySelector('#buy-click-upgrade');
const purchasesDisplay = document.querySelector('#purchases-count');
const autoClickerButton = document.querySelector('#buy-auto-clicker');
const multiplierButton = document.querySelector('#buy-multiplier');

const cpsDisplay = document.querySelector('#cps-value');
const autoCPSDisplay = document.querySelector('#auto-cps-value');

const multiplierDisplay = document.querySelector('#multiplier-value');
const gpmDisplay = document.querySelector('#gpm-value');

// Профиль
const profileButton = document.querySelector('.player-profile');
const profileOverlay = document.querySelector('#profile-overlay');
const profileClose = document.querySelector('#profile-close');

const profileTotalClicks = document.querySelector('#profile-total-clicks');
const profileTotalEarned = document.querySelector('#profile-total-earned');
const profileBalance = document.querySelector('#profile-balance');

const profilePlayTime = document.querySelector('#profile-play-time');
const profileClickPower = document.querySelector('#profile-click-power');
const profileAutoLevel = document.querySelector('#profile-auto-level');
const profileMultiplier = document.querySelector('#profile-multiplier');
const profileClickLevel = document.querySelector('#profile-click-level');

const offlineIncomeRate = 0.25;
const maxOfflineTime = 8 * 60 * 60 * 1000;

let totalPlayTime = 0;
let gameStartTime = Date.now();

function formatPlayTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    return `${hours} ч ${minutes} мин`;
}

function updateDisplay() {
    clicksDisplay.textContent = totalClicks;
    balanceDisplay.textContent = Math.ceil(balance);
    clickPowerDisplay.textContent = `+${getClickPower().toFixed(1)} за нажатие`;

    buyedClickPowerLevelDisplay.textContent = `Усиленный клик (уровень ${clickUpgradeLevel})`;
    buyedClickPowerInfoDisplay.textContent = `Ваш Усиленный клик прямо сейчас дает вам +${(clickPower - 1).toFixed(1)} за нажатие`;

    buyedAutoClickerLevelDisplay.textContent = `Автокликер (уровень ${autoClickerLevel})`;
    buyedAutoClickerInfoDisplay.textContent = `+${(clickPower * autoClickerLevel).toFixed(1)} авто CPS (${autoClickerLevel} кликов в секунду)`;

    multiplierDisplay.textContent = `x${multiplier.toFixed(2)}`;

    buyedMultiplierLevelDisplay.textContent = `Множитель (уровень ${multiplierLevel})`;
    buyedMultiplierInfoDisplay.textContent = `увеличивает ваш доход от всех источников в x${multiplier.toFixed(2)} раз`;

    if (purchases > 0) {
        buyedUpgrades.classList.remove('hidden');
    } else {
        buyedUpgrades.classList.add('hidden');
    }

    if (clickUpgradeLevel > 0) {
        buyedClickPowerCard.classList.remove('hidden');
    } else {
        buyedClickPowerCard.classList.add('hidden');
    }

    if (autoClickerLevel > 0) {
        buyedAutoClickerCard.classList.remove('hidden');
    } else {
        buyedAutoClickerCard.classList.add('hidden');
    }

    if (multiplierLevel > 0) {
        buyedMultiplierCard.classList.remove('hidden');
    } else {
        buyedMultiplierCard.classList.add('hidden');
    }

    autoCPSDisplay.textContent = (getClickPower() * autoClickerLevel).toFixed(1);
    autoClickerButton.textContent = `Купить — ${autoClickerCost}`;
    autoClickerButton.disabled = balance < autoClickerCost;

    purchasesDisplay.textContent = `Покупок: ${purchases}`;

    upgradeButton.textContent = `Купить — ${clickUpgradeCost}`;
    upgradeButton.disabled = balance < clickUpgradeCost;

    multiplierButton.textContent = `Купить — ${multiplierGoal} кликов`;
    multiplierButton.disabled = totalClicks < multiplierGoal;

    profileTotalClicks.textContent = totalClicks;
    profileTotalEarned.textContent = Math.ceil(totalEarned);
    profileBalance.textContent = Math.ceil(balance);

    profilePlayTime.textContent = formatPlayTime(
        totalPlayTime + (Date.now() - gameStartTime)
    );
    profileClickPower.textContent = `+${getClickPower().toFixed(1)}`;
    profileAutoLevel.textContent = autoClickerLevel;
    profileMultiplier.textContent = `x${multiplier.toFixed(2)}`;
    profileClickLevel.textContent = clickUpgradeLevel;
}

function gameTick() {
    generateAutoIncome();
    updateGPM();
    updateDisplay();
}

function saveGame() {
    const gameData = {
        version: 1,

        totalClicks,
        balance,
        totalEarned,
        totalPlayTime: totalPlayTime + (Date.now() - gameStartTime),
        savedAt: Date.now(),

        clickPower,
        purchases,

        clickUpgradeLevel,
        clickUpgradeCost,

        autoClickerLevel,
        autoClickerCost,

        multiplierLevel,
        multiplierGoal
    };

    try {
        localStorage.setItem('saveClicker', JSON.stringify(gameData));
    } catch (e) {
        console.warn('Не удалось сохранить игру:', e);
    }
}

function loadGame() {
    let savedData;

    try {
        savedData = localStorage.getItem('saveClicker');
    } catch (e) {
        console.warn('Не удалось получить сохранение:', e);
        return;
    }

    if (!savedData) {
        return;
    }

    let gameData;

    try {
        gameData = JSON.parse(savedData);
    } catch (e) {
        return;
    }

    if (
        !gameData ||
        typeof gameData !== 'object' ||
        Array.isArray(gameData) ||
        (gameData.version !== undefined && gameData.version !== 1)
    ) {
        return;
    }

    const validData =
        Number.isSafeInteger(gameData.totalClicks) &&
        gameData.totalClicks >= 0 &&

        Number.isFinite(gameData.balance) &&
        gameData.balance >= 0 &&

        Number.isFinite(gameData.totalEarned) &&
        gameData.totalEarned >= gameData.balance &&

        Number.isFinite(gameData.totalPlayTime) &&
        gameData.totalPlayTime >= 0 &&

        Number.isFinite(gameData.clickPower) &&
        gameData.clickPower > 0 &&
        gameData.clickPower <= 1e12 &&

        Number.isSafeInteger(gameData.purchases) &&
        gameData.purchases >= 0 &&

        Number.isSafeInteger(gameData.clickUpgradeLevel) &&
        gameData.clickUpgradeLevel >= 0 &&
        gameData.clickUpgradeLevel <= 100000 &&

        Number.isFinite(gameData.clickUpgradeCost) &&
        gameData.clickUpgradeCost > 0 &&

        Number.isSafeInteger(gameData.autoClickerLevel) &&
        gameData.autoClickerLevel >= 0 &&
        gameData.autoClickerLevel <= 100000 &&

        Number.isFinite(gameData.autoClickerCost) &&
        gameData.autoClickerCost > 0 &&

        Number.isSafeInteger(gameData.multiplierLevel) &&
        gameData.multiplierLevel >= 0 &&
        gameData.multiplierLevel <= 1000 &&

        Number.isSafeInteger(gameData.multiplierGoal) &&
        gameData.multiplierGoal === 2500 * (gameData.multiplierLevel + 1) &&

        gameData.purchases >=
            gameData.clickUpgradeLevel +
            gameData.autoClickerLevel +
            gameData.multiplierLevel &&

        (
            gameData.savedAt === undefined ||
            (
                Number.isFinite(gameData.savedAt) &&
                gameData.savedAt > 0
            )
        );

    if (!validData) {
        return;
    }

    const loadedMultiplier = baseMultiplier ** gameData.multiplierLevel;

    if (!Number.isFinite(loadedMultiplier)) {
        return;
    }

    totalClicks = gameData.totalClicks;
    balance = gameData.balance;
    totalEarned = gameData.totalEarned;
    totalPlayTime = gameData.totalPlayTime;

    clickPower = gameData.clickPower;
    purchases = gameData.purchases;

    clickUpgradeLevel = gameData.clickUpgradeLevel;
    clickUpgradeCost = gameData.clickUpgradeCost;

    autoClickerLevel = gameData.autoClickerLevel;
    autoClickerCost = gameData.autoClickerCost;

    multiplierLevel = gameData.multiplierLevel;
    multiplierGoal = gameData.multiplierGoal;

    multiplier = loadedMultiplier;
    gameStartTime = Date.now();

    if (gameData.savedAt !== undefined) {
        const offlineTime = Math.min(
            Math.max(Date.now() - gameData.savedAt, 0),
            maxOfflineTime
        );

        const offlineIncome = getClickPower() *
            autoClickerLevel *
            offlineIncomeRate *
            (offlineTime / 1000);

        balance += offlineIncome;
        totalEarned += offlineIncome;
    }
}


function getClickPower() {
    return Math.ceil(clickPower * multiplier * 10) / 10;
}

// анимация кликов
function showClickFeedback() {
    const feedback = document.createElement('span');

    feedback.classList.add('click-feedback');
    feedback.textContent = `+${getClickPower().toFixed(1)}`;

    clickerArea.append(feedback);

    feedback.addEventListener('animationend', function() {
        feedback.remove();
    }, { once: true });
}

// кпс игрока
function updateCPS() {
    const currentTime = Date.now();

    clickTimes = clickTimes.filter(function(time) {
        return currentTime - time <= 1000;
    });

    const cps = clickTimes.length;

    cpsDisplay.textContent = cps;
}

function updateGPM() {
    const currentTime = Date.now();
    const previousUpdate = lastGPMUpdate;

    const income = incomeHistory.filter(function(item) {
        return item.time > previousUpdate &&
               item.time <= currentTime;
    });

    const gpm = income.reduce(function(total, item) {
        return total + item.amount;
    }, 0);

    gpmDisplay.textContent = gpm.toFixed(1);

    incomeHistory = incomeHistory.filter(function(item) {
        return item.time > currentTime;
    });

    lastGPMUpdate = currentTime;
}

function generateAutoIncome() {
    if (autoClickerLevel === 0) return;

    const autoIncome = getClickPower() * autoClickerLevel;

    balance += autoIncome;
    totalEarned += autoIncome;

    incomeHistory.push({
        amount: autoIncome,
        time: Date.now()
    });
}

// Игровая кнопка:
clickButton.addEventListener('click', function() {
    totalClicks += 1;

    const clickIncome = getClickPower();

    balance += clickIncome;
    totalEarned += clickIncome;

    clickTimes.push(Date.now());

    incomeHistory.push({
        amount: clickIncome,
        time: Date.now()
    });

    updateCPS();
    updateDisplay();
    showClickFeedback();
});

// МАГАЗИН:
// Покупка усиленного клика:
upgradeButton.addEventListener('click', function() {
    if (balance < clickUpgradeCost) {
        return;
    }

    balance -= clickUpgradeCost;
    clickUpgradeLevel += 1;
    purchases += 1;

    clickPower = Number(
        (clickPower * clickPowerGrowth).toFixed(3)
    );

    clickUpgradeCost = Math.ceil(
        baseUpgradeCost + (clickUpgradeCost * clickUpgradePriceGrowth)
    );

    updateDisplay();
    saveGame();
});

// Автокликер:
autoClickerButton.addEventListener('click', function() {
    if (balance < autoClickerCost) {
        return;
    }

    balance -= autoClickerCost;
    autoClickerLevel += 1;
    purchases += 1;

    autoClickerCost = Math.ceil(
        autoClickerCost +
        autoClickerFixedCost +
        autoClickerCost * autoClickerPriceGrowth
    );

    updateDisplay();
    saveGame();
});

// Множитель:
multiplierButton.addEventListener('click', function() {
    if (totalClicks < multiplierGoal) {
        return;
    }

    purchases += 1;

    multiplierLevel += 1;
    multiplier = baseMultiplier ** multiplierLevel;
    multiplierGoal += 2500;

    updateDisplay();
    saveGame();
});

// Открытие профиля:
profileButton.addEventListener('click', function() {
    profileOverlay.classList.remove('hidden');
});

// Закрытие профиля:
profileClose.addEventListener('click', function() {
    profileOverlay.classList.add('hidden');
});

// Закрытие при клике вне окна:
profileOverlay.addEventListener('click', function(event) {
    if (event.target === profileOverlay) {
        profileOverlay.classList.add('hidden');
    }
});

loadGame();
saveGame();

updateDisplay();
updateCPS();

setInterval(updateCPS, 100);
setInterval(gameTick, 1000);
setInterval(saveGame, 20000);

window.addEventListener('beforeunload', function() {
    saveGame();
});
