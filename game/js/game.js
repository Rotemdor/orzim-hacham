// Shared state and utilities | משתנים ופונקציות עזר משותפים
// Shared state, artwork lookup, DOM utilities and website integration. | גישה לתמונות ולרכיבי העמוד וחיבור לאתר
const localGameAssets = { "assets/stage1/opening/desktop-background.png": "../images/game-stage1-s1-opening.webp", "assets/stage1/desktop/kitchen-background.png": "../images/game-stage1-s1-kitchen.webp", "assets/stage1/opening/mobile-background.png": "../images/game-stage1-s1-mobile-s1-opening.webp", "assets/stage1/mobile/kitchen-background.png": "../images/game-stage1-s1-mobile-s1-kitchen.webp", "assets/stage1/common/progress-track.png": "../images/game-stage1-s1-track.webp", "assets/stage1/desktop/tutorial-kitchen.png": "../images/game-tutorial-kitchen.webp", "assets/stage1/mobile/tutorial-kitchen.png": "../images/game-tutorial-kitchen-2.webp", "assets/stage1/common/wooden-popup-frame.png": "../images/game-stage1-s1-dialog.webp", "assets/stage1/common/pause-frame-v2.png": "../images/game-stage1-s1-dialog-s1-pause-dialog.webp", "assets/stage1/common/feedback-correct.png": "../images/game-stage1-s1-feedback-data-result-correct-flat.webp", "assets/stage1/common/feedback-incorrect.png": "../images/game-stage1-s1-feedback-data-result-incorrect-flat.webp", "assets/stage1/icons/question-clean.png": "../images/game-stage1-data-result-question-flat-s1-dialog-icon.webp", "assets/stage1/icons/correct-clean.png": "../images/game-stage1-data-result-correct-flat-s1-dialog-icon-stage1-s1-slot-s1-.webp", "assets/stage1/icons/incorrect-clean.png": "../images/game-stage1-data-result-incorrect-flat-s1-dialog-icon.webp", "assets/stage1/icons/pause-flat.png": "../images/game-stage1-data-result-pause-flat-s1-dialog-icon.webp", "assets/stage1/food/fruit-bowl.png": "../images/game-fruit-bowl.webp", "assets/stage1/food/bread.png": "../images/game-bread.webp", "assets/stage1/food/cheese.png": "../images/game-cheese.webp", "assets/stage1/icons/hud-info-clean.png": "../images/game-hud-info-clean.webp", "assets/stage1/icons/hud-pause-clean.png": "../images/game-hud-pause-clean.webp", "assets/stage1/icons/hud-read-clean.png": "../images/game-hud-read-clean.webp", "assets/stage1/icons/hud-sound-clean.png": "../images/game-hud-sound-clean.webp", "assets/stage1/common/progress-lunchbox.png": "../images/game-progress-lunchbox.webp", "assets/stage1/icons/next-arrow-v2.png": "../images/game-next-arrow-v2.webp", "assets/stage1/icons/close-v2.png": "../images/game-close-v2.webp", "assets/stage1/desktop/apple-choice.svg": "../images/game-apple-choice.svg", "assets/stage1/desktop/apple-feedback.svg": "../images/game-apple-feedback.svg", "assets/stage1/desktop/cabinet-closed.png": "../images/game-cabinet-closed.webp", "assets/stage1/desktop/cabinet-open-empty.png": "../images/game-cabinet-open-empty.webp", "assets/stage1/desktop/fridge-closed.png": "../images/game-fridge-closed.webp", "assets/stage1/desktop/fridge-open.png": "../images/game-fridge-open.webp", "assets/stage1/desktop/kitchen-island.png": "../images/game-kitchen-island.webp", "assets/stage1/desktop/tutorial-cursor.svg": "../images/game-tutorial-cursor.svg", "assets/stage1/food/banana.png": "../images/game-banana.webp", "assets/stage1/mobile/apple-choice.svg": "../images/game-apple-choice-2.svg", "assets/stage1/mobile/apple-feedback.svg": "../images/game-apple-feedback-2.svg", "assets/stage1/mobile/cabinet-closed.png": "../images/game-cabinet-closed-2.webp", "assets/stage1/mobile/cabinet-open-empty.png": "../images/game-cabinet-open-empty-2.webp", "assets/stage1/mobile/fridge-closed.png": "../images/game-fridge-closed-2.webp", "assets/stage1/mobile/fridge-open.png": "../images/game-fridge-open-2.webp", "assets/stage1/mobile/kitchen-island.png": "../images/game-kitchen-island-2.webp", "assets/stage1/mobile/tutorial-hand.png": "../images/game-tutorial-hand.webp" };
function localGameAsset(path) { return localGameAssets[path] || path; }
const systemReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function gameMotionReduced() {
    return systemReducedMotion.matches || document.body.classList.contains("motion-paused");
}
let currentStage = 0;
let siteGameVisible = window.parent === window;
let completedStages = [false, false, false];
function createButton(text, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.onclick = onClick;
    return button;
}
var narrationSequence = 0;
var narrationGapTimer = 0;
var activeNarrationUtterance = null;
const touchAudioDevice = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
function prepareNarrationAudio() {
    if (touchAudioDevice) window.dispatchEvent(new Event("game-narration-start"));
}
function narrationIsActive() {
    return !!(activeNarrationUtterance || (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)));
}
function cancelSpeech() {
    narrationSequence++;
    clearTimeout(narrationGapTimer);
    activeNarrationUtterance = null;
    if (window.speechSynthesis) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending || window.speechSynthesis.paused) window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused)
            window.speechSynthesis.resume();
    }
}
// Select a Hebrew voice with a simple loop instead of Array.find. | בחירת קול הקראה בעברית באמצעות לולאה
function getHebrewVoice(engine) {
    const voices = engine.getVoices();
    for (let i = 0; i < voices.length; i++) {
        if (/^(he|iw)(-|$)/i.test(voices[i].lang))
            return voices[i];
    }
    return null;
}
function getGameHost() {
    if (window.parent === window)
        return null;
    try {
        if (window.parent.document)
            return window.parent;
    }
    catch (error) {
        return null;
    }
    return null;
}
function updateStageNavigation() {
    const host = getGameHost();
    if (host && typeof host.setGameStage === "function") {
        document.body.classList.add("embedded-game");
        host.setGameStage(currentStage);
    }
    renderGameStageMeter();
    updatePermanentTask();
}
function markStageCompleted(stageNumber) {
    if (completedStages[stageNumber - 1])
        return;
    completedStages[stageNumber - 1] = true;
    updateStageNavigation();
    const host = getGameHost();
    if (host && typeof host.completeLearningStep === "function" && !victoryReportedSteps.has(stageNumber)) {
        victoryReportedSteps.add(stageNumber);
        host.completeLearningStep(stageNumber);
    }
}
function sendSiteMessage(type, extra) {
    if (window.parent === window) return;
    window.parent.postMessage(Object.assign({type: type}, extra || {}), window.origin === "null" ? "*" : window.origin);
}
function notifyGameCompleted() {
    if (!completedStages.every(Boolean) && !victoryAlreadyReported) return;
    sendSiteMessage("orzim-game-completed", {completed: true});
    const host = getGameHost();
    if (host && typeof host.completeRoniGame === "function") {
        host.completeRoniGame();
    }
}
// Stage 1: finding food | שלב 1: חיפוש מזון
// Stage 1 state is separate from the existing meal and packaging stages. | שמירת נתוני שלב 1 בנפרד משאר השלבים
const s1Root = document.getElementById("stage1");
const s1Assets = "assets/stage1/";
const s1FoodNames = { bread: "לחם", cheese: "גבינה", banana: "בננה" };
const s1FoodOrder = ["bread", "cheese", "banana"];
let s1Collected = { bread: false, cheese: false, banana: false };
let s1CabinetOpen = false;
let s1FridgeOpen = false;
let s1Mode = "opening";
let s1Mobile = false;
let s1HintTimer;
let s1HintRemaining = 5000;
let s1HintStarted = 0;
let s1HintShown = false;
let s1OpenedForHint = {};
let s1DialogType = "";
let s1Question = "";
let s1Correct = false;
let s1FocusSource = null;
let s1Narration = true; // Automatic narration is enabled by default.
let s1Instruction = "לחצו כדי לגלות מה כבר יש במטבח.";
function s1(id) { return document.getElementById("s1-" + id); }
function s1Count() {
    let count = 0;
    for (let i = 0; i < s1FoodOrder.length; i++)
        if (s1Collected[s1FoodOrder[i]])
            count++;
    return count;
}
function s1Image(path) {
    const img = document.createElement("img");
    img.src = localGameAsset(s1Assets + path);
    img.alt = "";
    return img;
}
function s1Position(element, x, y, w, h) {
    const width = s1Mobile ? 390 : 1586;
    const height = s1Mobile ? 844 : 992;
    element.style.left = x / width * 100 + "%";
    element.style.top = y / height * 100 + "%";
    element.style.width = w / width * 100 + "%";
    element.style.height = h / height * 100 + "%";
}
// Use the visible browser area, including changes to mobile browser toolbars. | חישוב שטח התצוגה הפנוי בדפדפן
function gameViewport() {
    const visible = window.visualViewport;
    let width = document.documentElement.clientWidth || window.innerWidth;
    let height = window.innerHeight || document.documentElement.clientHeight;
    if (visible && Math.abs(visible.scale - 1) < 0.05) {
        width = Math.min(width, visible.width);
        height = Math.min(height, visible.height);
    }
    width = Math.floor(width);
    height = Math.floor(height);
    document.body.style.setProperty("--game-viewport-height", height + "px");
    return {width: width, height: height};
}

// Scale one reference composition, never stretch the individual images. | התאמת הסצנה כולה בלי למתוח תמונות
function fitStageLayout(root, prefix) {
    const viewport = gameViewport();
    const width = viewport.width;
    const height = viewport.height;
    const landscape = width > height && width >= 568 && width <= 1000 && height <= 500;
    const mobile = !landscape && (width < 768 || height > width * 1.2);
    const referenceWidth = mobile ? 390 : 1586;
    const referenceHeight = mobile ? 844 : 992;
    const scaleX = (width - 4) / referenceWidth;
    const scaleY = (height - 12) / referenceHeight;
    const scale = landscape ? scaleX : Math.min(scaleX, scaleY);
    root.style.width = (landscape ? width - 4 : referenceWidth * scale) + "px";
    root.style.height = (landscape ? height - 12 : referenceHeight * scale) + "px";
    root.style.setProperty("--u", scale + "px");
    root.classList.toggle(prefix + "-mobile", mobile);
    root.classList.toggle(prefix + "-landscape", landscape);
    return {mobile: mobile, scale: scale, referenceWidth: referenceWidth};
}
function s1Resize() {
    if (s1Root.hidden)
        return;
    s1Mobile = fitStageLayout(s1Root, "s1").mobile;
    s1RenderKitchen();
    if (currentStage === 2) stage2Render();
}
// Register both door drawings against the cabinet body and fridge shelves. | יישור תמונות פתוחות וסגורות במטבח
function s1PropLayout() {
    if (s1Mobile)
        return {
            cabinet: [222, 185, 168, 84], cabinetOpen: [222, 185, 168, 84], fridge: [0, 255, 125, 321],
            fridgeClosed: [-11, 246, 224, 336], fridgeOpen: [-11, 250, 224, 336],
            island: [65, 505, 320, 213.33], bowl: [187, 494, 100, 67],
            bread: [245.5, 240.3, 23.5, 15.9], cheese: [45, 441, 48, 32]
        };
    return {
        cabinet: [741, 216, 612, 245.3], cabinetOpen: [704, 212, 649, 260], fridge: [173, 304, 245, 463],
        fridgeClosed: [28, 299, 560, 470], fridgeOpen: [163, 287, 410, 512],
        island: [375, 560, 930, 380], bowl: [743, 552, 200, 133],
        bread: [840, 352, 75, 50], cheese: [276, 574, 90, 60]
    };
}
function s1PlaceProp(name, file, hit, drawing) {
    const button = s1(name);
    const picture = button.firstElementChild;
    s1Position(button, hit[0], hit[1], hit[2], hit[3]);
    picture.src = localGameAsset(file);
    picture.style.left = "calc(" + (drawing[0] - hit[0]) + " * var(--u))";
    picture.style.top = "calc(" + (drawing[1] - hit[1]) + " * var(--u))";
    picture.style.width = "calc(" + drawing[2] + " * var(--u))";
    picture.style.height = "calc(" + drawing[3] + " * var(--u))";
}
// Draw the kitchen using either the real choices or tutorial choices. | ציור המטבח לפי הבחירות במשחק או בהדרכה
function s1RenderKitchen() {
    const session = lessonFor(1);
    const folder = s1Mobile ? "mobile/" : "desktop/";
    const cabinet = s1("cabinet"), fridge = s1("fridge");
    const layout = s1PropLayout();
    const cabinetOpen = session ? session.cabinet : s1CabinetOpen;
    const fridgeOpen = !session && s1FridgeOpen;
    const cabinetFile = cabinetOpen ? "cabinet-open-empty.png" : "cabinet-closed.png";
    const fridgeFile = fridgeOpen ? "fridge-open.png" : "fridge-closed.png";
    s1PlaceProp("cabinet", s1Assets + folder + cabinetFile, layout.cabinet, cabinetOpen ? layout.cabinetOpen : layout.cabinet);
    s1PlaceProp("fridge", s1Assets + folder + fridgeFile, layout.fridge, fridgeOpen ? layout.fridgeOpen : layout.fridgeClosed);
    s1("island").src = localGameAsset(s1Assets + folder + "kitchen-island.png");
    cabinet.setAttribute("aria-expanded", String(cabinetOpen));
    fridge.setAttribute("aria-expanded", String(fridgeOpen));
    cabinet.setAttribute("aria-label", cabinetOpen ? "סגירת ארון המטבח" : "פתיחת ארון המטבח");
    fridge.setAttribute("aria-label", fridgeOpen ? "סגירת המקרר" : "פתיחת המקרר");
    s1("bread").hidden = !cabinetOpen || (session ? session.collected : s1Collected.bread);
    s1("cheese").hidden = !fridgeOpen || s1Collected.cheese;
    s1("bowl").disabled = s1Collected.banana;
    const complete = s1Count() === 3;
    cabinet.disabled = complete;
    fridge.disabled = complete;
    for (const name of ["island", "bowl", "bread", "cheese"]) {
        const box = layout[name];
        if (name === "bread" && session) {
            s1PlaceProp(name, s1Assets + "food/bread.png", box, box);
        } else if (name === "bread" || name === "cheese") {
            const size = Math.max(box[2], 44 / parseFloat(s1Root.style.getPropertyValue("--u")));
            s1PlaceProp(name, s1Assets + "food/" + name + ".png", [box[0] - (size - box[2]) / 2, box[1] - (size - box[3]) / 2, size, size], box);
        } else s1Position(s1(name), box[0], box[1], box[2], box[3]);
    }
    s1Root.classList.toggle("s1-complete", complete);
    s1("next").hidden = !complete || s1Mode !== "play";
}
function s1RenderMeters() {
    const session = lessonFor(1);
    const count = session ? (session.collected ? 1 : 0) : s1Count();
    for (const name of s1FoodOrder) {
        const slot = s1("slot-" + name);
        const filled = session ? session.collected && name === "bread" : !!s1Collected[name];
        if (slot.dataset.filled === String(filled)) continue;
        slot.dataset.filled = String(filled);
        slot.replaceChildren();
        if (filled) {
            const check = document.createElement("span");
            check.className = "s1-check";
            check.setAttribute("aria-hidden", "true");
            slot.append(s1Image("food/" + name + ".png"), check);
        }
    }
    const label = "נמצאו " + count + " מתוך 3 פריטים";
    if (s1("count").textContent !== label) s1("count").textContent = label;
}
// Keep narration action names and states consistent across all stages. | שימוש במצבי הקראה אחידים בכל השלבים
function syncNarrationControls() {
    const controls = [s1("read"), document.getElementById("s3-read")];
    for (const control of controls) {
        if (!control)
            continue;
        control.setAttribute("aria-pressed", String(s1Narration));
        control.setAttribute("aria-label", s1Narration ? "כיבוי הקראה" : "הפעלת הקראה");
    }
}
// Read one complete phrase at a time; start the next only after speech ends. | הקראה של משפטים בזה אחר זה
function s1SpeakSequence(phrases, onStart) {
    if (!s1Narration || !window.speechSynthesis)
        return;
    cancelSpeech();
    const engine = window.speechSynthesis;
    const token = narrationSequence;
    const items = phrases.map(text => String(text || "").trim()).filter(Boolean);
    const voice = getHebrewVoice(engine);
    let index = 0;
    function speakNext() {
        if (token !== narrationSequence || !s1Narration || index >= items.length)
            return;
        const message = new SpeechSynthesisUtterance(items[index++]);
        message.lang = "he-IL";
        message.volume = 1;
        if (voice)
            message.voice = voice;
        activeNarrationUtterance = message;
        message.onstart = function () {
            if (token === narrationSequence && onStart) onStart();
        };
        message.onend = function () {
            if (token !== narrationSequence)
                return;
            activeNarrationUtterance = null;
            if (index < items.length)
                narrationGapTimer = setTimeout(speakNext, 300);
        };
        message.onerror = function () {
            if (token === narrationSequence)
                activeNarrationUtterance = null;
        };
        prepareNarrationAudio();
        if (engine.paused) engine.resume();
        engine.speak(message);
    }
    speakNext();
}
function s1Say(text) { s1SpeakSequence([text]); }
function readPauseDialog(title, detail, actions) {
    const panel = actions.closest('[role=dialog],dialog,.s1-dialog')?.querySelector('.restart-confirmation');
    if (panel) {
        s1SpeakSequence([panel.querySelector('strong').textContent, panel.querySelector('p').textContent,
            ...Array.from(panel.querySelectorAll('button'), button => button.textContent)]);
        return;
    }
    s1SpeakSequence([title.textContent, detail.textContent,
        ...Array.from(actions.querySelectorAll("button:not([hidden]):not(:disabled)"), button => button.textContent)]);
}
function readS1PauseDialog() { readPauseDialog(s1("dialog-title"), s1("dialog-detail"), s1("dialog-actions")); }
function readS3PauseDialog() { readPauseDialog(s3Find("dialog-title"), s3Find("dialog-text"), s3Find("dialog-actions")); }
function s1SetInstruction(text) {
    s1Instruction = text;
    s1("instruction").textContent = text;
    s1("instruction").classList.toggle("initial-copy", text === "לחצו כדי לגלות מה כבר יש במטבח.");
    s1Say(text);
}
function s1StopTimers() {
    s1SuspendHint();
    cancelSpeech();
}
function s1SuspendHint() {
    clearTimeout(s1HintTimer);
    if (s1HintStarted)
        s1HintRemaining = Math.max(0, s1HintRemaining - (Date.now() - s1HintStarted));
    s1HintStarted = 0;
}
function s1ClearHint() {
    s1SuspendHint();
    const hints = s1Root.querySelectorAll(".s1-hint");
    for (let i = 0; i < hints.length; i++)
        hints[i].classList.remove("s1-hint");
}
function s1ScheduleHint(progress) {
    if (lesson) return;

    s1ClearHint();
    if (progress) {
        s1HintRemaining = 5000;
        s1HintShown = false;
    }
    if (s1Mode !== "play" || s1DialogType || s1Count() === 3)
        return;
    if (s1HintShown) {
        s1ShowHint();
        return;
    }
    s1HintStarted = Date.now();
    s1HintTimer = setTimeout(function () {
        s1HintShown = true;
        s1HintStarted = 0;
        s1ShowHint();
    }, s1HintRemaining);
}
function s1ShowHint() {
    s1ClearHint();
    let target = "bowl";
    let text = "נסו לבדוק את הפירות";
    if (!s1Collected.bread) {
        target = s1CabinetOpen ? "bread" : "cabinet";
        text = s1CabinetOpen ? "נסו ללחוץ על הלחם" : "נסו לבדוק את הארון";
    }
    else if (!s1Collected.cheese) {
        target = s1FridgeOpen ? "cheese" : "fridge";
        text = s1FridgeOpen ? "נסו ללחוץ על הגבינה" : "נסו לבדוק את המקרר";
    }
    s1(target).classList.add("s1-hint");
    s1SetInstruction(text);
}
function s1Show(mode) {
    s1Mode = mode;
    s1Root.classList.toggle("s1-playing", mode === "play");
    s1Root.classList.toggle("s1-opening-active", mode === "opening");
    s1Root.hidden = false;
    document.body.classList.add("stage-one-active");
    s1("opening").hidden = mode !== "opening";
    s1("kitchen").hidden = mode !== "play";
    s1("meters").hidden = mode === "opening";
    s1("instruction").hidden = mode !== "play";
    s1("info").hidden = mode === "opening";
    s1Resize();
    s1RenderMeters();
}
function s1ShowOpening() {
    s1StopTimers();
    s1CloseDialog(false);
    s1StopTimers();
    s1Show("opening");
}
function s1ToggleDoor(which) {
    if (s1Mode !== "play" || s1DialogType || s1Count() === 3)
        return;
    if (which === "cabinet") {
        s1CabinetOpen = !s1CabinetOpen;
        s1FridgeOpen = false;
        s1RenderKitchen();
        s1SetInstruction(s1CabinetOpen && !s1Collected.bread ? "לחצו על הלחם" : "לחצו כדי לגלות מה כבר יש במטבח.");
        if (!s1("bread").hidden)
            s1("bread").focus({ preventScroll: true });
    }
    else {
        s1FridgeOpen = !s1FridgeOpen;
        s1CabinetOpen = false;
        s1RenderKitchen();
        s1SetInstruction(s1FridgeOpen && !s1Collected.cheese ? "לחצו על הגבינה" : "לחצו כדי לגלות מה כבר יש במטבח.");
        if (!s1("cheese").hidden)
            s1("cheese").focus({ preventScroll: true });
    }
    const opened = which === "cabinet" ? s1CabinetOpen && !s1Collected.bread : s1FridgeOpen && !s1Collected.cheese;
    if (opened && !s1OpenedForHint[which]) {
        s1OpenedForHint[which] = true;
        s1ScheduleHint(true);
    }
    else if (s1HintShown)
        s1ShowHint();
}
function s1Collect(name) {
    if (s1Collected[name])
        return;
    s1Collected[name] = true;
    s1CabinetOpen = false;
    s1FridgeOpen = false;
    const count = s1Count();
    s1RenderKitchen();
    if (count === 3) {
        markStageCompleted(1);
        s1SetInstruction("כל הכבוד! מצאתם את כל המזונות.");
        s1("next").focus({ preventScroll: true });
    }
    else {
        s1SetInstruction(count === 2 ? "נשאר עוד מזון אחד למצוא" : "מצאתם " + s1FoodNames[name] + "! 1 מתוך 3");
        const source = name === "bread" ? "cabinet" : name === "cheese" ? "fridge" : "cabinet";
        s1(source).focus({ preventScroll: true });
    }
    s1RenderMeters();
    s1ScheduleHint(true);
}
// One modal is reused for choices, feedback and pause confirmation. | חלונית משותפת לבחירות, משובים והשהיה
function s1Dialog(type, title, detail, icon, source) {
    if (!s1DialogType)
        s1FocusSource = source || document.activeElement;
    s1StopTimers();
    s1DialogType = type;
    s1("world").inert = true;
    s1("dialog").className = "s1-dialog" + (type === "feedback" ? " s1-feedback" : type === "stage2-feedback" ? " s2-feedback" : (type === "pause" || type === "restart") ? " s1-pause-dialog" : "");
    s1("overlay").hidden = false;
    s1("dialog").dataset.type = type;
    s1("dialog").dataset.result = icon;
    s1("dialog-title").textContent = title;
    s1("dialog-detail").textContent = detail;
    s1("dialog-content").replaceChildren();
    s1("dialog-actions").replaceChildren();
    s1("close").hidden = false;
    // The reading control remains in its original HUD slot. | שמירת מיקום כפתור ההקראה
    s1("dialog-title").focus({ preventScroll: true });
    if (type === "pause" || type === "restart")
        cancelSpeech();
    else
        s1Say(title + " " + detail);
}
function s1CloseDialog(restore) {
    clearRestartConfirmation(s1("dialog"));
    const wasOpen = Boolean(s1DialogType);
    s1("hud").insertBefore(s1("read"), s1("sound"));
    s1DialogType = "";
    s1("overlay").hidden = true;
    s1("world").inert = false;
    cancelSpeech();
    if (restore && s1FocusSource && !s1FocusSource.hidden && !s1FocusSource.disabled)
        s1FocusSource.focus({ preventScroll: true });
    s1ScheduleHint();
    if (currentStage === 2 && wasOpen && !stage2Root.hidden) stage2ScheduleHint();
    if (lesson && restore) {
        s1SuspendHint();
        clearTimeout(stage2Timer);
        lessonPause(false);
    }
    if (restore && currentStage === 2) schedulePlanReminder();
}
function addDialogAction(container, label, style, callback) {
    const button = createButton(label, callback);
    button.className = "btn " + style;
    container.appendChild(button);
}
function s1DialogAction(label, style, callback) {
    addDialogAction(s1("dialog-actions"), label, style, callback);
}
function s1ChoiceCard(name, detail, image, correct, preview = false) {
    const card = preview ? document.createElement("div") : createButton("", function () { s1ShowFeedback(correct); });
    card.className = "s1-choice";
    card.setAttribute("aria-label", "בחירת " + name + ", " + detail);
    card.appendChild(s1Image(image));
    const title = document.createElement("b");
    title.textContent = name;
    card.appendChild(title);
    const description = document.createElement("span");
    description.textContent = detail;
    card.appendChild(description);
    const label = document.createElement("small");
    label.textContent = "לבחירה";
    card.appendChild(label);
    if (!preview)
        s1("dialog-content").appendChild(card);
    return card;
}
function s1Ask(which) {
    if (s1Mode !== "play" || (which === "cheese" && s1Collected.cheese) || (which === "banana" && s1Collected.banana))
        return;
    s1Question = which;
    const cheese = which === "cheese";
    s1Dialog("choice", cheese ? "בחרו, איזו גבינה כדאי לאכול קודם?" : "בחרו, איזה פרי כדאי לאכול קודם?", "", "question-flat", s1(cheese ? "cheese" : "bowl"));
    if (cheese) {
        s1ChoiceCard("גבינה לבנה", "עד עוד 5 ימים", "food/cheese.png", false);
        s1ChoiceCard("גבינה לבנה", "עד מחר", "food/cheese.png", true);
    }
    else {
        s1ChoiceCard("תפוח", "טרי", (s1Mobile ? "mobile/" : "desktop/") + "apple-choice.svg", false);
        s1ChoiceCard("בננה", "בשלה עם כתמים", "food/banana.png", true);
    }
}
function s1ShowFeedback(correct) {
    if (s1DialogType !== "choice")
        return;
    s1Correct = correct;
    const cheese = s1Question === "cheese";
    let detail = "התפוח עדיין טרי. כדאי לאכול קודם את הבננה הבשלה.";
    let food = "תפוח · טרי";
    let image = (s1Mobile ? "mobile/" : "desktop/") + "apple-feedback.svg";
    if (cheese) {
        detail = correct ? "התאריך של הגבינה הזאת קרוב יותר." : "בדקו איזה תאריך מגיע קודם.";
        food = correct ? "גבינה לבנה · עד מחר" : "גבינה לבנה · עד עוד 5 ימים";
        image = "food/cheese.png";
    }
    else if (correct) {
        detail = "הבננה כבר בשלה וטובה לאכילה. כדאי לאכול אותה קודם.";
        food = "בננה · בשלה עם כתמים";
        image = "food/banana.png";
    }
    s1Dialog("feedback", correct ? "כל הכבוד!" : "כמעט!", detail, correct ? "correct-flat" : "incorrect-flat");
    const img = s1Image(image);
    img.className = "s1-feedback-food";
    s1("dialog-content").appendChild(img);
    const name = document.createElement("span");
    name.className = "s1-feedback-name";
    name.textContent = food;
    s1("dialog-content").appendChild(name);
    s1DialogAction(correct ? "המשך" : "נסו שוב", "s1-blue", s1ConfirmFeedback);
}
function s1ConfirmFeedback() {
    if (s1DialogType !== "feedback")
        return;
    if (s1Correct) {
        const food = s1Question;
        s1CloseDialog(false);
        s1Collect(food);
    }
    else
        s1Ask(s1Question);
}
function s1Pause() {
    if (lesson) lessonPause(true);
    if (currentStage === 2 && !s1DialogType) {
        clearTimeout(stage2Timer);
        if (stage2Hint) {
            stage2Hint = false;
            stage2Render();
        }
    }
    if (s1DialogType)
        return;
    s1Dialog("pause", "המשחק בהשהיה", "", "pause-flat", s1("pause"));
    s1DialogAction(lesson ? "חזרה להדרכה" : "חזרה למשחק", "s1-green", function () { s1CloseDialog(true); });
    if (currentStage === 1 || currentStage === 2)
        s1DialogAction("התחלת השלב מחדש", "s1-outline", function () { s1RestartConfirm(true); });
    s1DialogAction("התחלת המשחק מחדש", "s1-outline", function () { s1RestartConfirm(false); });
    readS1PauseDialog();
}
function s1RestartConfirm(stageOnly) {
    showRestartConfirmation(s1("dialog"), stageOnly, currentStage, () => s1CloseDialog(true));
}
function s1Dismiss() {
    if (s1("dialog").classList.contains("restart-confirming")) {
        clearRestartConfirmation(s1("dialog"));
        s1("dialog-actions").querySelector("button")?.focus();
        return;
    }
    s1CloseDialog(true);
}
function s1ResetState() {
    s1StopTimers();
    s1Collected = { bread: false, cheese: false, banana: false };
    s1CabinetOpen = false;
    s1FridgeOpen = false;
    s1HintShown = false;
    s1HintRemaining = 5000;
    s1OpenedForHint = {};
    s1Instruction = "לחצו כדי לגלות מה כבר יש במטבח.";
}
// Keep the original public bridge functions and all later-stage code intact. | שמירה על הפונקציות המקשרות בין המשחק לאתר
function reportGameCompleted() {
    if (victoryAlreadyReported || !completedStages.every(Boolean)) return;
    victoryAlreadyReported = true;
    notifyGameCompleted();
}
s1("world").insertBefore(s1("hud"), s1("opening"));
s1("start").onclick = function () { startStage(1); };
s1("pause").onclick = s1Pause;
// Read the current screen or pause dialog. | הקראת המסך הנוכחי או חלונית ההשהיה
function readStageOneOrTwo() {
    s1Narration = !s1Narration;
    syncNarrationControls();
    if (!s1Narration) cancelSpeech();
    else if (s1DialogType) readS1PauseDialog();
    else if (currentStage === 2) {
        s1Say(completedStages[1] ? s2("copy").textContent :
            "מה נכין? כריך אחד ובננה אחת. לחצו על אוכל כדי להוסיף למגש. לאחר מכן לחצו על בדיקה.");
    } else s1Say(s1Mode === "opening" ? "אורזים חכם! להתחיל" : s1Instruction);
}
s1("read").onclick = () => lessonToggleRead(readStageOneOrTwo);
s1("cabinet").onclick = function () { s1ToggleDoor("cabinet"); };
s1("fridge").onclick = function () { s1ToggleDoor("fridge"); };
s1("bread").onclick = function () { if (!s1DialogType && s1CabinetOpen)
    s1Collect("bread"); };
s1("cheese").onclick = function () { if (!s1DialogType && s1FridgeOpen)
    s1Ask("cheese"); };
s1("bowl").onclick = function () { if (!s1DialogType)
    s1Ask("banana"); };
s1("close").onclick = s1Dismiss;
s1("next").onclick = function () { if (s1Count() === 3 && !s1DialogType)
    startStage(2); };
s1Root.addEventListener("keydown", function (event) {
    if (!s1DialogType)
        return;
    if (event.key === "Escape") {
        event.preventDefault();
        s1Dismiss();
        return;
    }
    if (event.key !== "Tab")
        return;
    const buttons = s1("dialog").querySelectorAll("button:not([hidden]):not(:disabled)");
    if (!buttons.length)
        return;
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === s1("dialog-title"))) {
        event.preventDefault();
        last.focus();
    }
    else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});
window.addEventListener("resize", s1Resize);

const s1DoorAssets = ["cabinet-closed.png", "cabinet-open-empty.png", "fridge-closed.png", "fridge-open.png"];
const s1DoorImages = [];
for (let i = 0; i < s1DoorAssets.length; i++) {
    s1DoorImages.push(s1Image("mobile/" + s1DoorAssets[i]));
    s1DoorImages.push(s1Image("desktop/" + s1DoorAssets[i]));
}
// Stage 2: preparing portions | שלב 2: תכנון כמויות
// Stage two uses the game's existing HUD, dialogs, speech and completion bridge. | שימוש בכפתורי המשחק ובחלוניות המשותפות
const stage2Root = document.getElementById("stage2");
const stage2Foods = ["כריך", "כריך", "כריך", "בננה", "בננה"];
const stage2Success = "כל הכבוד! הכנתם בדיוק את הכמות שצריך.";
const stage2Artwork = stage2Root.querySelectorAll("#s2-plan img");
const stage2Buttons = [];
const stage2Selected = [false, false, false, false, false];
let stage2Busy = false;
let stage2Hint = false;
let stage2Timer;
let stage2MoveTimer;
function s2(id) {
    return document.getElementById("s2-" + id);
}
function stage2Count() {
    let sandwiches = 0;
    let bananas = 0;
    for (let i = 0; i < stage2Foods.length; i++) {
        if (stage2Selected[i]) {
            if (i < 3)
                sandwiches++;
            else
                bananas++;
        }
    }
    return { sandwiches, bananas };
}
function stage2Feedback(sandwiches, bananas) {
    if (sandwiches === 1 && bananas === 1)
        return { correct: true, title: "כל הכבוד! הכנתם בדיוק את הכמות שצריך.", detail: "" };
    if (!sandwiches && !bananas)
        return { title: "המגש עדיין ריק.", detail: "בדקו מה צריך להכין." };
    if ((sandwiches > 1 && bananas === 0) || (bananas > 1 && sandwiches === 0))
        return { title: "בדקו שוב.", detail: "בדקו את הכמות של כל סוג אוכל בנפרד." };
    if (sandwiches > 1 || bananas > 1)
        return { title: "נראה שבחרתם יותר מדי אוכל.", detail: "בדקו שוב את הכמות." };
    return { title: "נראה שחסר משהו במגש.", detail: "בדקו שוב את הכמות שצריך להכין." };
}
function stage2Position(id, desktop, mobile) {
    const box = s1Mobile ? mobile : desktop;
    s1Position(s2(id), box[0], box[1], box[2], box[3]);
}
function stage2Render() {
    if (currentStage !== 2 || stage2Root.hidden)
        return;
    const preview = lessonFor(2);
    const complete = completedStages[1] && !preview;
    const desktopStock = [[1310, 259], [1120, 259], [930, 259], [1245, 480], [1045, 480]];
    const mobileStock = [[274, 241], [153, 241], [32, 241], [209, 341], [89, 341]];
    const desktopTray = [[600, 295], [379, 295], [158, 295], [487, 493], [266, 493]];
    const mobileTray = [[251, 483], [151, 483], [51, 483], [207, 558], [108, 558]];
    const stock = s1Mobile ? mobileStock : desktopStock;
    const tray = s1Mobile ? mobileTray : desktopTray;
    let count = 0;
    let nextSandwich = 0;
    let nextBanana = 3;
    for (let i = 0; i < stage2Buttons.length; i++) {
        const button = stage2Buttons[i];
        const onTray = preview ? preview.tray[i] : stage2Selected[i];
        const trayIndex = i < 3 ? nextSandwich : nextBanana;
        const point = onTray ? tray[trayIndex] : stock[i];
        const size = onTray ? (s1Mobile ? 76 : 169) : (s1Mobile ? 81 : 174);
        s1Position(button, point[0], point[1], size, size);
        button.disabled = complete;
        button.setAttribute("aria-label", (onTray ? "החזרת " : "הוספת ") + stage2Foods[i] + " " + (i < 3 ? i + 1 : i - 2) + (onTray ? " לשולחן" : " למגש"));
        button.classList.toggle("s2-completed-stock", complete && !onTray);
        button.dataset.inTray = String(onTray);
        if (onTray) {
            count++;
            if (i < 3)
                nextSandwich++;
            else
                nextBanana++;
        }
    }
    stage2Root.classList.toggle("s2-complete", complete);
    s2("empty").hidden = count !== 0;
    s2("tray-border").hidden = !complete;
    s2("check").hidden = complete;
    s2("check").setAttribute("aria-disabled", String(stage2Busy));
    s2("next").hidden = !complete;
    s2("copy").hidden = !(complete || stage2Hint);
    s2("copy").textContent = complete ? stage2Success : stage2HintText();
    stage2Position("cloth", [39, 70, 1508, 850], [-98, 213, 586, 492]);
    stage2Position("tray", [76, 245, 816, 473], [17, 456, 356, 207]);
    stage2Position("tray-border", [91, 254, 782, 434], [20, 461, 350, 187]);
    stage2Position("empty", [179, 336, 610, 215], [63, 513, 264, 80]);
    stage2Position("plan", [34, 12, 275, 92], preview ? [12, 74, 170, 67] : [12, 66, 170, 67]);
    // Leave separate vertical space for the hint, check button and next arrow. | מרווח בין ההנחיה, הבדיקה והחץ
    const copyDesktop = complete ? [432, 845, 722, 60] : [432, 765, 722, 58];
    const copyMobile = preview ? [20, 692, 350, 48] : [20, complete ? 684 : 704, 350, 52];
    stage2Position("copy", copyDesktop, copyMobile);
    stage2Position("check", [676, 845, 234, 60], [111, 783, 168, 48]);
    stage2Position("next", [15.86, 833.28, 142.74, 148.8], [12.99, 753.95, 80, 81.45]);
    if (preview) lessonDraw(preview);
}
function stage2OrderControls() {
    const stock = s2("stock");
    const tray = s2("on-tray");
    for (let i = 0; i < stage2Buttons.length; i++) {
        const button = stage2Buttons[i];
        (stage2Selected[i] ? tray : stock).appendChild(button);
    }
}
function stage2HintText() {
    const a = stage2Count();
    if (!a.sandwiches && !a.bananas)
        return "לחצו על פריטי האוכל כדי להוסיף אותם למגש.";
    if ((a.sandwiches > 1 && !a.bananas) || (a.bananas > 1 && !a.sandwiches))
        return "השוו את הכמות של כל סוג אוכל למה שמופיע למעלה.";
    if (a.sandwiches > 1 || a.bananas > 1)
        return "לחצו על אוכל שבמגש כדי להחזיר אותו לשולחן.";
    if (a.sandwiches === 1 && a.bananas === 1)
        return "סיימתם לבחור? לחצו על בדיקה.";
    return "בדקו מה עוד צריך להוסיף למגש.";
}
function stage2ScheduleHint() {
    if (lesson) return;

    clearTimeout(stage2Timer);
    stage2Hint = false;
    if (currentStage !== 2 || s1DialogType || completedStages[1])
        return;
    stage2Timer = setTimeout(function () {
        if (currentStage !== 2 || s1DialogType || completedStages[1])
            return;
        stage2Hint = true;
        stage2Render();
        s2("status").textContent = stage2HintText();
    }, 5000);
}
function stage2Move(index) {
    clearPlanReminder();
    moveStage2Food(index);
    schedulePlanReminder();
}
function moveStage2Food(index) {
    if (currentStage !== 2 || stage2Busy || s1DialogType || completedStages[1])
        return;
    const button = stage2Buttons[index];
    const before = button.getBoundingClientRect();
    stage2Busy = !gameMotionReduced();
    stage2Selected[index] = !stage2Selected[index];
    stage2OrderControls();
    stage2ScheduleHint();
    stage2Render();
    if (stage2Busy) {
        const after = button.getBoundingClientRect();
        button.style.setProperty("--s2-x", before.left - after.left + "px");
        button.style.setProperty("--s2-y", before.top - after.top + "px");
        button.classList.add("s2-moving");
    }
    button.focus({ preventScroll: true });
    const count = stage2Count();
    s2("status").textContent = stage2Foods[index] + (stage2Selected[index] ? " נוסף למגש" : " חזר לשולחן") +
        ". במגש: " + count.sandwiches + " כריכים, " + count.bananas + " בננות.";
    if (stage2Busy)
        stage2MoveTimer = setTimeout(function () {
            stage2Busy = false;
            button.classList.remove("s2-moving");
            stage2Render();
        }, 350);
}
function stage2Check() {
    clearPlanReminder();
    checkStage2Amounts();
    if (currentStage === 2 && !completedStages[1]) schedulePlanReminder();
}
function checkStage2Amounts() {
    if (currentStage !== 2 || stage2Busy || s1DialogType || completedStages[1])
        return;
    const amounts = stage2Count();
    const result = stage2Feedback(amounts.sandwiches, amounts.bananas);
    clearTimeout(stage2Timer);
    stage2Hint = false;
    if (result.correct) {
        markStageCompleted(2);
        s1RenderMeters();
        stage2Render();
        s2("next").focus({ preventScroll: true });
        s2("status").textContent = s1Narration ? "השלמתם 2 מתוך 3 שלבים." : stage2Success + " השלמתם 2 מתוך 3 שלבים.";
        s1Say(stage2Success);
    }
    else {
        stage2Render();
        s1Dialog("stage2-feedback", result.title, result.detail, "incorrect-flat", s2("check"));
        s1DialogAction("נסו שוב", "s1-blue", function () { s1CloseDialog(true); });
    }
}
function stage2Open() {
    cancelSpeech();
    s1StopTimers();
    s1CloseDialog(false);
    s1StopTimers();
    currentStage = 2;
    updateStageNavigation();
    stage2Root.hidden = false;
    s1Root.classList.add("s2-active");
    s1Show("stage2");
    if (!lessonSeen[2]) {
        openStage2Tutorial(false);
    }
    else {
        stage2Render();
        stage2ScheduleHint();
        (completedStages[1] ? s2("next") : stage2Buttons[0]).focus({ preventScroll: true });
        s1Say(stage2HintText());
    }
    schedulePlanReminder();
}
function stage2Leave() {
    clearPlanReminder();

    clearTimeout(stage2Timer);
    clearTimeout(stage2MoveTimer);
    stage2Busy = false;
    stage2Hint = false;
    stage2Root.hidden = true;
    s1Root.classList.remove("s2-active");
    for (let i = 0; i < stage2Buttons.length; i++)
        stage2Buttons[i].classList.remove("s2-moving");
}
for (let i = 0; i < stage2Foods.length; i++) {
    const button = createButton("", function () { stage2Move(i); });
    button.className = "s2-item";
    button.setAttribute("aria-label", "הוספת " + stage2Foods[i] + " למגש");
    const image = document.createElement("img");
    image.src = stage2Artwork[i < 3 ? 0 : 1].src;
    image.alt = "";
    button.appendChild(image);
    stage2Buttons.push(button);
    s2("stock").appendChild(button);
}
s2("cloth").src = "../images/game-src.webp";
s2("tray").src = "../images/game-src-2.webp";
// Stage 1 tutorial replay is available through the existing information button. | פתיחת הדרכה מחדש מכפתור המידע
s2("check").onclick = function () { stage2Check(); };
s2("next").onclick = function () {
    if (currentStage === 2 && completedStages[1] && !s1DialogType)
        startStage(3);
};

// Stage 3: packing and completion | שלב 3: אריזה וסיום
window.stage3Artwork = { "audio": "../images/game-audio.webp", "badge": "../images/game-badge.webp", "bag": "../images/game-bag.webp", "bin": "../images/game-bin.webp", "box": "../images/game-box.webp", "close": "../images/game-close.webp", "cloth": "../images/game-cloth.webp", "cursor": "../images/game-cursor.webp", "desktop": "../images/game-desktop.webp", "disposable": "../images/game-disposable.webp", "feedback": "../images/game-feedback.webp", "finish": "../images/game-finish.webp", "gold": "../images/game-gold.webp", "hand": "../images/game-hand.webp", "info": "../images/game-info.webp", "lunch": "../images/game-lunch.webp", "mobile": "../images/game-mobile.webp", "pause": "../images/game-pause.webp", "pouch": "../images/game-pouch.webp", "rays": "../images/game-rays.webp", "read": "../images/game-read.webp", "repeat": "../images/game-repeat.svg", "replay": "../images/game-replay.webp", "reusable": "../images/game-reusable.webp", "ribbon": "../images/game-ribbon.webp", "star": "../images/game-star.webp", "tick": "../images/game-tick.webp", "warning": "../images/game-warning.webp", "wood": "../images/game-wood.webp" };
window.stage3Artwork["pause-frame"] = localGameAsset("assets/stage1/common/pause-frame-v2.png");
window.stage3Artwork.sandwich = stage2Artwork[0].src;
window.stage3Artwork.banana = stage2Artwork[1].src;
// Stage 3 uses the same stage and completion bridge as the kitchen and meal. | חיבור שלב 3 למנגנון השלמת המשחק
const s3Art = window.stage3Artwork;
s3Art["question-icon"] = "../images/game-stage1-data-result-question-flat-s1-dialog-icon.webp";
s3Art["pause-icon"] = "../images/game-stage1-data-result-pause-flat-s1-dialog-icon.webp";
const s3Find = name => document.getElementById("s3-" + name);
const s3Root = document.getElementById("s3");

const s3Products = [
    { id: "box", name: "קופסת אוכל", group: 0, reusable: true },
    { id: "pouch", name: "שקית", group: 0, reusable: false },
    { id: "reusable", name: "בקבוק למילוי חוזר", group: 1, reusable: true },
    { id: "disposable", name: "בקבוק חד־פעמי", group: 1, reusable: false }
];
const s3Slots = [s3Find("food-slot"), s3Find("water-slot")];
const s3Choices = [null, null];
const s3Verified = [false, false];
const s3Desktop = {
    cloth: [32, 93, 1542, 870], task: [473, 143, 640, 48], controls: [1254, 16, 303, 66],
    stage: [1145, 27, 102, 42], progress: [420, 25, 680, 43],
    box: [1210, 235, 236, 180], pouch: [920, 235, 236, 180], reusable: [1210, 490, 236, 220],
    disposable: [920, 490, 236, 220], "food-slot": [120, 270, 300, 215], "water-slot": [450, 270, 300, 215],
    bag: [145, 515, 310, 310], bin: [535, 590, 170, 170], check: [676, 846, 234, 56],
    repeat: [397, 343, 76, 76], "bag-success": [414, 535, 35, 35]
};
const s3Portrait = {
    cloth: [-51, 166, 492, 586], task: [14, 147, 362, 42], controls: [193, 8, 187, 44],
    stage: [223, 66, 134, 32], progress: [15, 20, 164, 26],
    box: [25, 218, 145, 93], pouch: [25, 327, 145, 93], reusable: [25, 446, 145, 108],
    disposable: [25, 566, 145, 108], "food-slot": [190, 227, 170, 107], "water-slot": [190, 349, 170, 107],
    bag: [199, 466, 152, 152], bin: [241, 625, 68, 68], check: [111, 783, 168, 48],
    repeat: [252, 315, 46, 46], "bag-success": [317, 478, 24, 24]
};
let s3Mode = "idle";
let s3Mobile = false;
let s3DialogKind = "";
let s3Paused = false;
let s3Jobs = [];
let s3Frame = 0;
let s3PreviousTime = 0;
let s3Motion = [];
let s3HintJob;
let s3OutcomeHandled = false;
let s3OutcomeTimer = 0;
let s3SelectionInMotion = false;
function s3CssImage(name) {
    return "url('" + new URL(s3Art[name], document.baseURI).href + "')";
}
function s3Image(art) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = s3Art[art];
    return img;
}
function s3Place(el, geometry) {
    const [x, y, w, h] = geometry;
    const width = s3Mobile ? 390 : 1586;
    const height = s3Mobile ? 844 : 992;
    el.style.left = x / width * 100 + "%";
    el.style.top = y / height * 100 + "%";
    el.style.width = w / width * 100 + "%";
    el.style.height = h / height * 100 + "%";
}
function s3Resize() {
    if (s3Root.hidden)
        return;
    const fit = fitStageLayout(s3Root, "s3");
    s3Mobile = fit.mobile;
    const layout = s3Mobile ? s3Portrait : s3Desktop;
    s3Root.style.setProperty("--s3-u", fit.scale + "px");
    s3Root.classList.toggle("compact-canvas", s3Mobile && fit.referenceWidth * fit.scale < 290);
    s3Root.style.setProperty("--s3-background", s3CssImage(s3Mobile ? "mobile" : "desktop"));
    for (const name in layout)
        if (name !== "controls" && name !== "progress" && name !== "stage")
            s3Place(s3Find(name), layout[name]);
    const session = lessonFor(3);
    if (session) { lessonDraw(session); lessonUnlock(session); }
}
function s3Clock(now) {
    s3Frame = 0;
    const elapsed = Math.min(now - s3PreviousTime, 50);
    s3PreviousTime = now;
    const ready = [];
    for (const job of s3Jobs) {
        if (!job.cancelled) {
            job.remaining -= elapsed;
            if (job.remaining <= 0)
                ready.push(job);
        }
    }
    s3Jobs = s3Jobs.filter(job => !job.cancelled && job.remaining > 0);
    for (const job of ready)
        if (!job.cancelled)
            job.callback();
    s3RunClock();
}
function s3RunClock() {
    if (s3Frame || s3Paused || !s3Jobs.length)
        return;
    s3PreviousTime = performance.now();
    s3Frame = requestAnimationFrame(s3Clock);
}
function s3Later(duration, callback) {
    const job = { remaining: duration, callback, cancelled: false };
    s3Jobs.push(job);
    s3RunClock();
    return job;
}
function s3StopJobs() {
    cancelAnimationFrame(s3Frame);
    s3Frame = 0;
    for (const job of s3Jobs)
        job.cancelled = true;
    s3Jobs = [];
    s3Motion.forEach(animation => animation.cancel());
    s3Motion = [];
    s3Find("effects").replaceChildren();
}
// The game state must not depend on an animation frame or media playback. | מצב המשחק אינו תלוי באנימציות או בניגון מדיה
function s3ClearOutcomeTimer() {
    clearTimeout(s3OutcomeTimer);
    s3OutcomeTimer = 0;
}
function s3OutcomeAfter(delay, callback) {
    s3ClearOutcomeTimer();
    function run() {
        s3OutcomeTimer = 0;
        if (s3Paused) { s3OutcomeTimer = setTimeout(run, 150); return; }
        if (!s3Root.hidden && currentStage === 3) callback();
    }
    s3OutcomeTimer = setTimeout(run, delay);
}
function s3Announce(text) { s3Find("status").textContent = text; }
function s3Say(text) { s1Say(text); }
function s3Focused(el) { el.focus({ preventScroll: true }); }
function s3ProductState(product) {
    if (s3Choices[product.group] !== product)
        return "";
    return s3Verified[product.group] ? "verified" : "selected";
}
function s3Mark(state) {
    if (!state)
        return null;
    const mark = state === "verified" ? s3Image("tick") : document.createElement("span");
    mark.className = state === "verified" ? "s3-mark" : "s3-mark s3-dot";
    mark.setAttribute("aria-hidden", "true");
    return mark;
}
function s3SetCard(product) {
    const button = s3Find(product.id);
    const state = s3ProductState(product);
    button.dataset.state = state;
    button.setAttribute("aria-pressed", String(Boolean(state)));
    const locked = s3Mode !== "idle";
    button.setAttribute("aria-disabled", String(locked));
    button.setAttribute("aria-label", product.name + (state === "verified" ? ", בחירה נכונה" : ", בחירה"));
    const mark = button.querySelector(".s3-mark");
    if (mark)
        mark.remove();
    const newMark = s3Mark(state);
    if (newMark)
        button.appendChild(newMark);
}
function s3SetSlot(index, product, state) {
    const slot = s3Slots[index];
    slot.onclick = null;
    slot.replaceChildren();
    slot.dataset.state = state;
    let description = index === 0 ? "אזור הנחה לאריזה" : "אזור הנחה לבקבוק";
    if (product) {
        slot.appendChild(s3Image(product.id));
        const mark = s3Mark(state);
        if (mark)
            slot.appendChild(mark);
        description += ", " + product.name + (state === "verified" ? ", בחירה נכונה" : ", נבחר");
    }
    else {
        description = index === 0 ? "מקום לאריזה" : "מקום לבקבוק";
        const placeholder = document.createElement("span");
        placeholder.className = "s3-slot-placeholder";
        placeholder.textContent = description;
        slot.appendChild(placeholder);
        description += ", ריק";
    }
    slot.setAttribute("aria-label", description);
    const preview = lessonFor(3);
    if (product && (preview || s3Mode === "idle")) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "pack-remove";
        remove.setAttribute("aria-label", index === 0 ? "הסרת האריזה שנבחרה" : "הסרת הבקבוק שנבחר");
        // A return action is not an incorrect-answer marker. | פעולת חזרה אינה נחשבת לתשובה שגויה
        const icon = document.createElement("span");
        icon.className = "pack-return-icon";
        icon.textContent = "↶";
        icon.setAttribute("aria-hidden", "true");
        remove.appendChild(icon);
        remove.onclick = () => s3RemoveChoice(index);
        slot.onclick = event => { if (!event.target.closest("button")) s3RemoveChoice(index); };
        slot.appendChild(remove);
    }
}
function s3Render() {
    s3Products.forEach(s3SetCard);
    for (let index = 0; index < s3Slots.length; index++) {
        const product = s3Choices[index];
        s3SetSlot(index, s3Mode === "packed" || s3Mode === "finish" ? null : product, product ? (s3Mode === "packed" || s3Mode === "finish" ? "" : s3ProductState(product)) : "");
    }
    const complete = completedStages[2];
    s3Root.classList.toggle("s3-packed", complete);
    s3Find("bag-success").hidden = !complete;
    s3Find("bag").alt = complete ? "תיק אוכל ארוז בהצלחה" : "תיק אוכל";
}
function s3Fly(product, source, target, duration, compact, uponArrival) {
    if (gameMotionReduced()) {
        s3Later(1, uponArrival);
        return;
    }
    const world = s3Find("world").getBoundingClientRect();
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const size = Math.min(from.width * .8, from.height * .9);
    const img = s3Image(product.id);
    img.style.width = size + "px";
    img.style.height = size + "px";
    img.style.left = from.left - world.left + (from.width - size) / 2 + "px";
    img.style.top = from.top - world.top + (from.height - size) / 2 + "px";
    s3Find("effects").appendChild(img);
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    if (typeof img.animate !== "function") { img.remove(); s3Later(duration, uponArrival); return; }
    const animation = img.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + dx * .45 + "px," + (dy * .42 - 22) + "px) scale(1.03)", opacity: 1, offset: .46 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + (compact ? .25 : .96) + ")", opacity: compact ? .2 : 1 }
    ], { duration, easing: "ease-in-out", fill: "forwards" });
    s3Motion.push(animation);
    s3Later(duration, function () {
        animation.cancel();
        s3Motion = s3Motion.filter(active => active !== animation);
        img.remove();
        uponArrival();
    });
}
function s3Hint() {
    if (lesson) return;

    if (s3HintJob)
        s3HintJob.cancelled = true;
    s3Find("hint").hidden = true;
    if (s3Mode !== "idle" || s3Paused)
        return;
    s3HintJob = s3Later(5000, function () {
        const text = !s3Choices[0] && !s3Choices[1] ? "בחרו פריט אחד מכל סוג." :
            !s3Choices[0] ? "בחרו גם אריזה לאוכל." : !s3Choices[1] ? "בחרו גם בקבוק למים." : "עכשיו אפשר ללחוץ על בדיקה.";
        s3Find("hint").textContent = text;
        s3Find("hint").hidden = false;
        s3Announce(text);
    });
}
function s3RemoveChoice(index) {
    if (s3Mode !== "idle" || s3Paused || !s3Choices[index]) return;
    const product = s3Choices[index];
    s3Choices[index] = null;
    s3Verified[index] = false;
    s3Render();
    s3Hint();
    s3Announce(product.name + " הוסר מאזור ההנחה.");
    s3Focused(s3Find(product.id));
}
function s3Choose(product) {
    if (s3Mode !== "idle" || s3Paused) return;
    if (s3Choices[product.group] === product) s3RemoveChoice(product.group);
    else s3PlaceProduct(product);
}
function s3PlaceProduct(product) {
    if (s3Mode !== "idle" || s3Paused) return;
    // Commit the choice immediately; decorative motion must never lock input. | שמירת הבחירה מיד, בלי לחכות לאנימציה
    s3Choices[product.group] = product;
    s3Verified[product.group] = false;
    s3Render();
    s3Hint();
    s3Announce(product.name + " באזור ההנחה.");
    const image = s3Slots[product.group].firstElementChild;
    if (!gameMotionReduced() && image && typeof image.animate === "function") {
        image.animate([{opacity:.45, transform:"scale(.88)"},{opacity:1, transform:"scale(1)"}], {duration:220,easing:"ease-out"});
    }
}
function s3Caption(text, buttonText, handler) {
    s3Find("caption").hidden = false;
    s3Find("message").textContent = text;
    s3Find("continue").hidden = !handler;
    if (handler)
        s3Find("continue").textContent = buttonText;
    s3Find("continue").onclick = handler;
}
function s3ClearSpotlight() {
    s3Find("world").querySelectorAll(".s3-lit").forEach(element => element.classList.remove("s3-lit"));
    for (const name of ["shade", "caption", "repeat"])
        s3Find(name).hidden = true;
    s3Root.classList.remove("s3-animated");
}
function s3Idle(focus) {
    s3ClearOutcomeTimer();
    s3ClearSpotlight();
    s3SelectionInMotion = false;
    s3Mode = "idle";
    s3Find("check").hidden = false;
    s3Root.classList.remove("s3-teaching");
    s3Find("choices").inert = false;
    s3Find("check").inert = false;
    s3Render();
    s3Hint();
    if (focus)
        s3Focused(focus);
}
function s3AddAction(label, callback) {
    addDialogAction(s3Find("dialog-actions"), label, "s3-blue", callback);
}
function s3OpenDialog(kind, title, text) {
    const dialog = s3Find("dialog");
    s3DialogKind = kind;
    dialog.dataset.kind = kind;
    s3Find("dialog-title").textContent = title;
    s3Find("dialog-text").textContent = text;
    s3Find("dialog-actions").replaceChildren();
    s3Find("warning").hidden = false;
    s3Find("warning").src = kind === "feedback" ? localGameAsset("assets/stage1/icons/incorrect-clean.png") : s3Art[kind === "pause" ? "pause-icon" : "question-icon"];
    s3Find("close").hidden = false;
    s3Find("dialog").classList.toggle("s3-pause-style", kind !== "feedback");
    // The reading control remains in its original HUD slot. | שמירת מיקום כפתור ההקראה
    if (!dialog.open)
        dialog.showModal();
    s3Focused(s3Find("dialog-title"));
    if (kind === "feedback")
        s3Say(title + ". " + text);
    else
        cancelSpeech();
}
function s3Feedback(correctable, text) {
    s3Mode = "feedback";
    s3ClearSpotlight();
    s3Render();
    s3OpenDialog("feedback", correctable ? "אפשר לתקן!" : "מה עוד צריך?", text);
    s3AddAction(correctable ? "נסו שוב" : "המשך", s3DismissDialog);
}
function s3DismissDialog() {
    if (s3Find("dialog").classList.contains("restart-confirming")) {
        clearRestartConfirmation(s3Find("dialog"));
        s3Find("dialog-actions").querySelector("button")?.focus();
        return;
    }
    const kind = s3DialogKind;
    s3DialogKind = "";
    s3Find("controls").insertBefore(s3Find("read"), s3Find("sound"));
    s3Find("dialog").close();
    if (kind === "pause" || kind === "confirm") {
        s3Paused = false;
        if (window.speechSynthesis)
            window.speechSynthesis.resume();
        cancelSpeech();
        s3Motion.forEach(animation => animation.play());
        s3RunClock();
        if (s3Mode === "idle")
            s3Hint();
        s3Focused(s3Find("pause"));
    }
    else {
        cancelSpeech();
        s3Idle(s3Find("check"));
    }
    if (lesson) {
        s3StopJobs();
        lessonPause(false);
    }
}
function s3Pause() {
    if (lesson) lessonPause(true);
    if (s3DialogKind || s3Mode === "finish" || s3Find("finish").open)
        return;
    s3Paused = true;
    cancelAnimationFrame(s3Frame);
    s3Frame = 0;
    s3Motion.forEach(animation => animation.pause());
    cancelSpeech();
    s3OpenDialog("pause", "המשחק בהשהיה", "");
    s3AddAction(lesson ? "חזרה להדרכה" : "חזרה למשחק", s3DismissDialog);
    s3AddAction("התחלת השלב מחדש", function () { s3ConfirmReplay(true); });
    s3AddAction("התחלת המשחק מחדש", function () { s3ConfirmReplay(false); });
    readS3PauseDialog();
}
function s3ConfirmReplay(stageOnly) {
    showRestartConfirmation(s3Find("dialog"), stageOnly, 3, () => s3DismissDialog());
}
function s3Check() {
    if (s3Mode !== "idle" || s3Paused || s3SelectionInMotion)
        return;
    s3StopJobs();
    s3Find("hint").hidden = true;
    if (!s3Choices[0] || !s3Choices[1]) {
        let text = "בחרו אריזה לאוכל ובקבוק למים.";
        if (s3Choices[0])
            text = "בחרו בקבוק למים.";
        if (s3Choices[1])
            text = "בחרו אריזה לאוכל.";
        s3Feedback(false, text);
        return;
    }
    s3Outcome(!s3Choices[0].reusable, !s3Choices[1].reusable);
}
function s3Outcome(foodWrong, waterWrong) {
    const wrong = foodWrong || waterWrong;
    const items = s3Choices.filter(product => product && (!wrong || !product.reusable));
    const dest = s3Find(wrong ? "bin" : "bag");
    s3OutcomeHandled = false;
    s3Mode = "outcome";
    // Refresh the actual selection before starting the demonstration. | עדכון הבחירה לפני ההמחשה
    // Verified choices show a tick; removal buttons are only for editing. | סימון בחירות שנבדקו והצגת כפתורי הסרה בעריכה
    s3Verified[0] = !foodWrong;
    s3Verified[1] = !waterWrong;
    s3Render();
    s3Find("choices").inert = true;
    s3Find("check").inert = true;
    s3Root.classList.add("s3-animated");
    s3Find("shade").hidden = false;
    if (wrong) dest.classList.add("s3-lit");
    else s3Find("repeat").hidden = false;
    const message = wrong ? "אחרי השימוש נוצר עוד זבל." : "אפשר להשתמש בהן שוב מחר!";
    function settle() {
        if (s3Mode !== "outcome" && s3Mode !== "packing") return;
        s3ClearOutcomeTimer();
        s3StopJobs();
        cancelSpeech();
        s3ClearSpotlight();
        if (wrong) {
            if (foodWrong) s3Choices[0] = null;
            if (waterWrong) s3Choices[1] = null;
            const text = foodWrong && waterWrong ? "בחרו אריזה ובקבוק שאפשר להשתמש בהם שוב." :
                foodWrong ? "בחרו אריזה שאפשר להשתמש בה שוב." : "בחרו בקבוק שאפשר למלא שוב.";
            s3Feedback(true, text);
        } else s3Packed();
    }
    function finish() {
        if (s3OutcomeHandled || s3Paused || s3Mode !== "outcome") return;
        s3OutcomeHandled = true;
        s3StopJobs();
        cancelSpeech();
        s3ClearSpotlight();
        if (wrong || gameMotionReduced()) { settle(); return; }
        s3Mode = "packing";
        s3Root.classList.add("s3-animated");
        // The continuation remains available during the final decorative motion. | אפשר להמשיך גם בזמן אנימציית הסיום
        s3Caption(message, "דלגו", settle);
        s3OutcomeAfter(900, settle);
        try {
            for (const product of items)
                s3Fly(product, s3Slots[product.group], dest, 570, true, function () {});
        } catch (error) { settle(); }
    }
    // Schedule the state transition before attempting optional visual effects. | התקדמות המשחק לפני הפעלת אפקטים
    s3Caption(message, "דלגו", finish);
    s3Announce(message);
    s3OutcomeAfter(wrong ? (gameMotionReduced() ? 2300 : 1700 + items.length * 810) : 1950, finish);
    try {
        s3Focused(s3Find("continue"));
        s3Say(message);
        if (gameMotionReduced() || !wrong) return;
        const illustrations = items.map(product => {
            const clone = s3Image(product.id);
            const geometry = (s3Mobile ? s3Portrait : s3Desktop)[product.group === 0 ? "food-slot" : "water-slot"];
            s3Place(clone, [geometry[0] + geometry[2] * .1, geometry[1] + geometry[3] * .06, geometry[2] * .8, geometry[3] * .9]);
            s3Find("effects").appendChild(clone);
            return clone;
        });
        function dispose(index) {
            if (index >= items.length || s3Mode !== "outcome") return;
            s3Fly(items[index], illustrations[index], dest, 810, true, function () { dispose(index + 1); });
            illustrations[index].style.visibility = "hidden";
        }
        s3Later(800, function () { dispose(0); });
    } catch (error) { finish(); }
}
function s3Packed() {
    if (s3Mode === "packed" || s3Mode === "finish") return;
    s3ClearOutcomeTimer();
    s3ClearSpotlight();
    s3Mode = "packed";
    s3Verified[0] = true;
    s3Verified[1] = true;
    // Prepare the finish screen even if reporting to the enclosing page fails. | הצגת סיום גם אם הדיווח לאתר נכשל
    s3OutcomeAfter(gameMotionReduced() ? 700 : 950, s3OpenFinish);
    markStageCompleted(3);
    s3Render();
    s3Find("check").hidden = true;
    s3Caption("כל הכבוד! ארוחת העשר מוכנה!", "", null);
    s3Announce("האריזה הושלמה. שלושה מתוך שלושה שלבים הושלמו.");
    reportGameCompleted();
}
function s3ReviewCompleted() {
    s3ClearOutcomeTimer();
    s3Find("world").inert = false;
    s3StopJobs();
    if (s3Find("finish").open)
        s3Find("finish").close();
    s3ClearSpotlight();
    s3Root.classList.remove("s3-ending", "s3-teaching");
    s3Find("pause").hidden = false;
    s3Mode = "review";
    s3Paused = false;
    s3Find("choices").inert = true;
    s3Find("check").inert = false;
    s3Find("check").hidden = false;
    s3Find("check").textContent = "למסך הסיום";
    s3Render();
    s3Caption("כל הכבוד! ארוחת העשר מוכנה!", "", null);
    s3Find("caption").classList.add("s3-review-caption");
    s3Focused(s3Find("check"));

    s3Root.classList.add('s3-reviewing');
    s3Find('caption').hidden = true;
    reviewActions.insertBefore(s3Find('check'), siteContinueButton);
    siteContinueButton.hidden = window.parent === window;
    reviewActions.hidden = false;
    updatePermanentTask();
    s3Focused(s3Find('check'));
}
function s3OpenFinish() {
    clearReviewLayout();

    s3ClearOutcomeTimer();
    s3Mode = "finish";
    s3Root.classList.add("s3-ending");
    s3Find("pause").hidden = true;
    const finish = s3Find("finish");
    if (!finish.open)
        finish.showModal();
    s3Find("world").inert = true;
    s3Focused(s3Find("finish-title"));
}
function s3Hide(reset) {
    clearRestartConfirmation(s3Find("dialog"));
    clearReviewLayout();

    s3ClearOutcomeTimer();
    s3Find("pause").hidden = false;
    s3Find("world").inert = false;
    s3Root.hidden = true;
    s3Find("controls").insertBefore(s3Find("read"), s3Find("sound"));
    document.body.classList.remove("stage-three-active");
    if (s3Paused && window.speechSynthesis)
        window.speechSynthesis.resume();
    s3Paused = false;
    s3StopJobs();
    s3ClearSpotlight();
    if (s3Find("dialog").open)
        s3Find("dialog").close();
    if (s3Find("finish").open)
        s3Find("finish").close();
    s3DialogKind = "";
    s3Mode = "idle";
    s3SelectionInMotion = false;
    s3Root.classList.remove("s3-ending", "s3-packed", "s3-teaching");
    if (reset) {
        s3Choices[0] = s3Choices[1] = null;
        s3Verified[0] = s3Verified[1] = false;
        s3OutcomeHandled = false;
    }
}
function s3Start() {
    clearReviewLayout();

    s1Root.hidden = true;
    document.body.classList.remove("stage-one-active");
    s3Root.hidden = false;
    document.body.classList.add("stage-three-active");
    s3Find("world").inert = false;
    s3Find("check").hidden = false;
    s3Find("check").textContent = "בדיקה";
    s3Find("caption").classList.remove("s3-review-caption");
    syncNarrationControls();
    s3Resize();
    s3Idle();
    if (completedStages[2]) {
        s3ReviewCompleted();
        s3Say(s3Find("message").textContent);
    }
    else if (!lessonSeen[3]) {
        openStage3Tutorial(false);
    }
    else {
        s3Focused(s3Find("info"));
        s3Say(s3Find("task").textContent);
    }
}
for (const picture of s3Root.querySelectorAll("[data-art]"))
    picture.src = s3Art[picture.dataset.art];
for (const name of ["cloth", "wood", "feedback", "pause-frame"]) {
    s3Root.style.setProperty("--s3-" + name, s3CssImage(name));
}
for (const product of s3Products) {
    const button = createButton("", function () { s3Choose(product); });
    button.type = "button";
    button.id = "s3-" + product.id;
    button.className = "s3-option";
    button.setAttribute("aria-label", product.name + ", בחירה");
    const label = document.createElement("span");
    label.className = "s3-name";
    label.textContent = product.name;
    button.append(s3Image(product.id), label);
    s3Find("choices").appendChild(button);
}
const s3BagMark = s3Image("tick");
s3BagMark.id = "s3-bag-success";
s3Find("world").appendChild(s3BagMark);
s3Find("info").onclick = function () { openStage3Tutorial(true); };
s3Find("pause").onclick = s3Pause;
function readStageThree() {
    s1Narration = !s1Narration;
    syncNarrationControls();
    if (!s1Narration)
        cancelSpeech();
    else if (s3DialogKind) {
        if (window.speechSynthesis)
            window.speechSynthesis.resume();
        readS3PauseDialog();
    }
    else
        s3Say(s3Mode === "review" || !s3Find("caption").hidden ? s3Find("message").textContent : s3Find("task").textContent);
}
s3Find("read").onclick = () => lessonToggleRead(readStageThree);
s3Find("check").onclick = function () { if (s3Mode === "review")
    s3OpenFinish();
else
    s3Check(); };
s3Find("close").onclick = s3DismissDialog;
s3Find("dialog").addEventListener("cancel", function (event) { event.preventDefault(); s3DismissDialog(); });
s3Find("finish").addEventListener("cancel", function (event) { event.preventDefault(); s3ReviewCompleted(); });
s3Find("replay-button").onclick = function () { replayFinishedGame(); };
s3Find("finish-button").onclick = function () { cancelSpeech(); s3ReviewCompleted(); };
addEventListener("resize", s3Resize);
// Back navigation | ניווט אחורה
s1("back").onclick = function () {
    if (currentStage !== 1 || s1DialogType || s1Mode !== "play")
        return;
    cancelSpeech();
    s1StopTimers();
    currentStage = 0;
    updateStageNavigation();
    s1ShowOpening();
    s1("start").focus({ preventScroll: true });
};
s2("back").onclick = function () {
    if (currentStage !== 2 || s1DialogType || stage2Busy)
        return;
    cancelSpeech();
    startStage(1);
};
s3Find("back").onclick = function () {
    if (currentStage !== 3 || s3DialogKind || s3Paused || (s3Mode !== "idle" && s3Mode !== "review") || s3SelectionInMotion)
        return;
    cancelSpeech();
    s3Hide(false);
    startStage(2);
};
// Narration control initialization | אתחול כפתורי ההקראה
syncNarrationControls();
// Restart and responsive viewport | התחלה מחדש והתאמה למסך
// Restart only the requested stage; all other stage choices remain intact. | איפוס השלב המבוקש בלבד
function restartCurrentStage(stage) {
    if (lesson) lessonFinish(lesson, false, true);

    cancelSpeech();
    completedStages[stage - 1] = false;
    if (stage === 1) {
        s1CloseDialog(false);
        s1ResetState();
        startStage(1);
    }
    else if (stage === 2) {
        s1CloseDialog(false);
        stage2Leave();
        stage2Selected.fill(false);
        stage2OrderControls();
        s2("status").textContent = "";
        stage2Open();
    }
    else if (stage === 3) {
        s3Hide(true);
        startStage(3);
    }
    updateStageNavigation();
}
// Resize from the actual layout viewport, also when an embedded frame changes size. | עדכון גודל המשחק גם כשמסגרת ההטמעה משתנה
if (typeof ResizeObserver !== "undefined") {
    let lastStageViewport = "";
    const stageViewportObserver = new ResizeObserver(function () {
        const size = document.documentElement.clientWidth + "x" + document.documentElement.clientHeight;
        if (size === lastStageViewport)
            return;
        lastStageViewport = size;
        if (!s3Root.hidden)
            s3Resize();
    });
    stageViewportObserver.observe(document.documentElement);
}
// Touch controls | טיפול במגע
// Do not interfere with assistive-technology double-tap activation or pinch gestures. | שמירת מחוות נגישות וזום בצביטה
for (const game of [s1Root, s3Root]) {
    game.addEventListener("dblclick", function (event) { event.preventDefault(); });
}
// Interactive tutorials | הדרכות אינטראקטיביות
// Tutorial steps only write to their own preview state. | ההדרכה שומרת נתונים בנפרד מהמשחק
let lesson = null;
const lessonStop = Symbol("lesson stopped");

const lessonSvg = "http://www.w3.org/2000/svg";

let lessonNarrationPreference = true;
// Audio starts enabled on every new game load. Manual controls apply to this session. | שמע פעיל בתחילת המשחק, עם אפשרות לשינוי
s1Narration = lessonNarrationPreference;
syncNarrationControls();
if (window.speechSynthesis) window.speechSynthesis.getVoices();
const lessonSeen = [false, false, false, false];
let lessonSteps = {
    1: [
        { action: "open", index: 0, instruction: "לחצו על הארונית המוארת." },
        { action: "bread", index: 0, feedback: "מעולה! מצאתם לחם.", instruction: "עכשיו לחצו עליו." },
        { action: "done", feedback: "כל הכבוד! כאן מופיע האוכל שאספתם.", instruction: "עכשיו תורכם למצוא שלושה פריטי אוכל במטבח!" }
    ],
    2: [
        { action: "add", index: 0, focusPlan: true, instruction: "לחצו על הכריך המואר כדי להוסיף אותו למגש." },
        { action: "return", index: 0, feedback: "מעולה! הכריך עבר למגש.", instruction: "לחצו עליו שוב." },
        { action: "check", feedback: "יופי! כך אפשר להחזיר אוכל לשולחן.", instruction: "לחצו על ׳בדיקה׳." },
        { action: "done", feedback: "כך תוכלו לבדוק אם הכמות שבחרתם מתאימה.", instruction: "עכשיו תורכם להכין את הכמות המתאימה!" }
    ],
    3: [
        { action: "pack", index: 0, productIndex: 0, instruction: "לחצו על האריזה המוארת כדי לבחור בה." },
        { action: "pack", index: 3, productIndex: 3, feedback: "מעולה!", instruction: "עכשיו בחרו את הבקבוק המואר." },
        { action: "pack", index: 1, productIndex: 1, feedback: "יופי!", instruction: "נסו לבחור אריזה אחרת." },
        { action: "remove", index: 0, feedback: "אפשר לשנות את הבחירה!", instruction: "לחצו על חץ ההחזרה כדי להסיר אותה." },
        { action: "pack", index: 0, productIndex: 0, feedback: "מעולה!", instruction: "בחרו שוב אריזה לתרגול." },
        { action: "check", instruction: "כשמסיימים לבחור, לוחצים על ׳בדיקה׳." },
        { action: "done", feedback: "כך בודקים את הבחירות.", instruction: "עכשיו תורכם!" }
    ]
};
function lessonFor(stage) { return lesson && !lesson.closing && lesson.stage === stage ? lesson : null; }
function lessonGuard(session, version) {
    if (lesson !== session || session.version !== version || session.closing)
        throw lessonStop;
}
function lessonMobile(session) { return session.stage === 3 ? s3Mobile : s1Mobile; }
function lessonPlaying(session) {
    return lesson === session && !session.closing && !session.paused && !document.hidden;
}
function lessonWait(session, ms) {
    const version = session.version;
    return new Promise((resolve, reject) => {
        let elapsed = 0, last = performance.now();
        function tick(now) {
            if (lesson !== session || session.version !== version || session.closing) {
                reject(lessonStop);
                return;
            }
            if (lessonPlaying(session))
                elapsed += Math.min(60, now - last);
            last = now;
            if (elapsed >= ms)
                resolve();
            else
                requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}
function lessonMotion(session, node, frames, duration) {
    if (gameMotionReduced())
        return Promise.resolve();
    const version = session.version;
    const animation = node.animate(frames, { duration, easing: "ease-in-out" });
    session.animations.add(animation);
    if (!lessonPlaying(session))
        animation.pause();
    return animation.finished.catch(() => { }).then(() => {
        session.animations.delete(animation);
        lessonGuard(session, version);
    });
}
function lessonCancelSpeech(session) {
    if (session.voicePending) {
        session.voicePending();
        session.voicePending = null;
    }
    if (session.speech) {
        session.speech = null;
        cancelSpeech();
    }
}
// Shared tutorial narration; retry if voice registration is delayed. | הקראה משותפת להדרכות וניסיון חוזר במידת הצורך
function lessonSpeak(session, repeat) {
    if (session.speech || session.voicePending || (!session.reading && !repeat) || !s1Narration || !lessonPlaying(session))
        return;
    const engine = window.speechSynthesis;
    if (!engine || !window.SpeechSynthesisUtterance) {
        session.speechDone = true;
        return;
    }
    const version = session.version, text = session.text;
    if (!text)
        return;
    const valid = () => lessonPlaying(session) && session.version === version && session.text === text && s1Narration;
    session.speechDone = false;
    function attempt(number) {
        if (!valid())
            return;
        const voice = getHebrewVoice(engine);
        // Speak within the initiating click, even if the voices list is still loading. | הפעלת הקראה מתוך לחיצת המשתמש
        const phrase = new SpeechSynthesisUtterance(text);
        phrase.lang = 'he-IL';
        phrase.volume = 1;
        phrase.rate = .93;
        if (voice)
            phrase.voice = voice;
        session.speech = phrase;
        activeNarrationUtterance = phrase;
        let started = false, timer;
        session.speechNeedsGesture = false;
        const clear = () => { clearTimeout(timer); engine.removeEventListener('voiceschanged', changed); };
        const retry = () => { if (session.speech !== phrase || !valid() || started)
            return; clear(); session.speech = null; cancelSpeech(); if (number < 2)
            attempt(number + 1);
        else {
            session.speechDone = true;
            session.speechNeedsGesture = true;
        } };
        function changed() { /* Do not cancel speech while Safari registers voices. */ }
        phrase.onstart = () => { started = true; clear(); session.speechNeedsGesture = false; };
        phrase.onend = () => { clear(); if (session.speech === phrase) {
            session.speech = null;
            session.speechDone = true;
            activeNarrationUtterance = null;
        } };
        phrase.onerror = () => { clear(); if (session.speech !== phrase)
            return; session.speech = null; activeNarrationUtterance = null; if (valid() && number < 2) {
            session.voicePending = () => clearTimeout(timer);
            timer = setTimeout(() => { session.voicePending = null; attempt(number + 1); }, 300);
        }
        else {
            session.speechDone = true;
            session.speechNeedsGesture = true;
        } };
        engine.addEventListener('voiceschanged', changed);
        timer = setTimeout(retry, 3500);
        try {
            if (engine.paused)
                engine.resume();
            prepareNarrationAudio();
            engine.speak(phrase);
        }
        catch (e) {
            phrase.onerror();
        }
    }
    attempt(0);
}
function lessonLook(session, nodes) {
    session.targets = nodes.filter(Boolean);
    lessonDraw(session);
}
function lessonRect(node, root) {
    const a = node.getBoundingClientRect(), b = root.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}
function lessonSvgRect(parent, geometry, pad, radius, attrs) {
    const rect = document.createElementNS(lessonSvg, "rect");
    const values = { x: geometry.x - pad, y: geometry.y - pad, width: geometry.w + pad * 2, height: geometry.h + pad * 2, rx: radius, ...attrs };
    for (const name of Object.keys(values))
        rect.setAttribute(name, values[name]);
    parent.appendChild(rect);
}
function lessonDraw(session) {
    if (lesson !== session)
        return;
    session.panel.classList.toggle("is-mobile", lessonMobile(session));
    session.root.classList.toggle("lesson-narrow", lessonMobile(session) && session.root.clientWidth < 350);
    session.mask.replaceChildren();
    session.panel.querySelectorAll(".practice-ring").forEach(n => n.remove());
    const full = { x: 0, y: 0, w: session.root.clientWidth, h: session.root.clientHeight };
    lessonSvgRect(session.mask, full, 0, 0, { fill: "white" });
    // Audio controls sit above the shade. Only the current demonstration targets need openings. | פתיחת אזורי לחיצה רק לרכיבים הדרושים בהמחשה
    const visibleTargets = session.stage === 2 && !session.planIntro ? [...new Set([...session.targets, s2("plan")])] : session.targets;
    for (const item of visibleTargets) {
        if (!item.getClientRects().length || getComputedStyle(item).visibility !== "visible")
            continue;
        const box = lessonRect(session.stage === 1 && lessonMobile(session) && item === s1("bread") ? item.firstElementChild : item, session.root);
        if (box.w < 1 || box.h < 1 || session.effects.contains(item))
            continue;
        const pad = session.stage === 1 && lessonMobile(session) && item === s1("bread") ? 2 : session.focusScale ? Math.max(box.w, box.h) * .05 + 2 : 2;
        const radius = parseFloat(getComputedStyle(item).borderTopLeftRadius) || 8;
        lessonSvgRect(session.mask, box, pad, radius, { fill: "black" });
        if (!session.stepCompleted && !session.busy && lessonActionTargets(session).includes(item)) {
            const ring = document.createElement("div");
            ring.className = "practice-ring";
            ring.setAttribute("aria-hidden", "true");
            lessonPlace(ring, { x: box.x - 2, y: box.y - 2, w: box.w + 4, h: box.h + 4 });
            session.panel.appendChild(ring);
        }
    }
}
const lessonNextArrowAsset = "../images/game-lessonnextarrowasset.webp";
const lessonPreviousArrowAsset = "../images/game-lessonpreviousarrowasset.webp";
function lessonPanel(session) {
    const panel = document.createElement("div");
    panel.className = "lesson-guide";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "איך משחקים? שלב " + session.stage);
    panel.innerHTML =
        '<svg class="lesson-shade" aria-hidden="true"><defs><mask id="lesson-mask" maskUnits="userSpaceOnUse"></mask></defs><rect width="100%" height="100%" fill="#000000" fill-opacity=".73" mask="url(#lesson-mask)"></rect></svg>' +
            '<div class="lesson-effects" aria-hidden="true"></div>' +
            '<div class="lesson-heading"><h2>איך משחקים?</h2><p aria-live="polite" aria-atomic="true"></p></div>' +
            '<div class="lesson-actions" role="group" aria-label="פעולות ההדרכה">' +
            '<button type="button" class="lesson-skip" aria-label="דלגו על ההדרכה">דלגו על ההדרכה</button>' +
            '<button type="button" class="lesson-start" aria-label="מתחילים לשחק" hidden>מתחילים לשחק</button>' +
            '</div>';
    session.panel = panel;
    session.mask = panel.querySelector("mask");
    session.effects = panel.querySelector(".lesson-effects");
    session.copy = panel.querySelector(".lesson-heading p");
    session.skip = panel.querySelector(".lesson-skip");
    session.start = panel.querySelector(".lesson-start");
    session.skip.onclick = () => lessonFinish(session, true);
    session.start.onclick = () => lessonFinish(session, true);
    session.world.appendChild(panel);
    for (const selector of [".lesson-shade", ".lesson-heading"]) {
        lessonMotion(session, panel.querySelector(selector), [{ opacity: 0 }, { opacity: 1 }], 250).catch(() => { });
    }
    return panel;
}
function lessonPlace(node, box) {
    node.style.left = box.x + "px";
    node.style.top = box.y + "px";
    node.style.width = box.w + "px";
    node.style.height = box.h + "px";
}
async function lessonFly(session, image, from, to, duration) {
    if (gameMotionReduced())
        return;
    const copy = new Image();
    copy.src = image.currentSrc || image.src;
    copy.alt = "";
    lessonPlace(copy, from);
    session.effects.appendChild(copy);
    const dx = to.x + to.w / 2 - from.x - from.w / 2, dy = to.y + to.h / 2 - from.y - from.h / 2;
    const scale = Math.min(to.w / from.w, to.h / from.h);
    await lessonMotion(session, copy, [{ transform: "translate(0,0) scale(1)" }, { transform: "translate(" + dx + "px," + dy + "px) scale(" + scale + ")" }], duration);
    copy.remove();
}
function lessonRefresh(session) {
    if (session.stage === 1) {
        s1RenderKitchen();
        s1RenderMeters();
    }
    if (session.stage === 2)
        stage2Render();
    if (session.stage === 3) {
        s3Products.forEach(product => {
            const node = s3Find(product.id);
            const selected = session.pack[product.group] === product;
            node.dataset.state = selected ? "selected" : "";
            node.setAttribute("aria-pressed", String(selected));
            const mark = node.querySelector(".s3-mark");
            if (mark)
                mark.remove();
            if (selected)
                node.appendChild(s3Mark("selected"));
        });
        for (let i = 0; i < s3Slots.length; i++)
            s3SetSlot(i, session.pack[i], session.pack[i] ? "selected" : "");
    }
    lessonDraw(session);
}
function lessonFirstTarget(stage, action, index) {
    if (stage === 1) {
        if (action === "open")
            return s1("cabinet");
        if (action === "bread")
            return s1("bread");
        if (action === "collection")
            return s1Root.querySelector(".s1-collection");
    }
    if (stage === 2) {
        if (action === "plan")
            return s2("plan");
        if (action === "add" || action === "return")
            return stage2Buttons[index];
        if (action === "check")
            return s2("check");
    }
    if (stage === 3) {
        if (action === "pack")
            return s3Find(s3Products[index].id);
        if (action === "remove")
            return s3Slots[index].querySelector(".pack-remove");
        if (action === "check")
            return s3Find("check");
    }
    return null;
}
function lessonActionTargets(session) {
    const step = lessonSteps[session.stage][session.stepIndex];
    if (!step || step.action === "done" || session.busy || session.planIntro)
        return [];
    if (step.action === "return") {
        const i = step.index;
        return session.tray[i] ? [stage2Buttons[i]] : [];
    }
    if (step.action === "remove") {
        const remove = s3Slots[step.index] && s3Slots[step.index].querySelector(".pack-remove");
        return [remove].filter(Boolean);
    }
    if (["open", "bread", "add", "pack", "check"].includes(step.action)) {
        return [lessonFirstTarget(session.stage, step.action, step.index)].filter(Boolean);
    }
    return [];
}
function lessonUnlock(session) {
    const targets = lessonActionTargets(session);
    const world = session.world;
    const allowed = [s1("pause"), s1("read"), s1("sound"), s3Find("pause"), s3Find("read"), s3Find("sound"), ...targets];
    for (const button of world.querySelectorAll("button")) {
        if (session.panel.contains(button))
            continue;
        if (!session.buttonStates.has(button))
            session.buttonStates.set(button, { inert: button.inert, disabled: button.disabled, ariaDisabled: button.getAttribute("aria-disabled") });
        const available = allowed.includes(button);
        button.inert = !available;
        if (targets.includes(button)) {
            button.disabled = false;
            button.setAttribute("aria-disabled", "false");
        }
        button.classList.toggle("practice-target", targets.includes(button));
    }
}
function lessonShowText(session, feedback, instruction) {
    lessonCancelSpeech(session);
    const first = String(feedback || "").trim();
    const second = String(instruction || "").trim();
    session.text = [first, second].filter(Boolean).join(" ");
    session.copy.replaceChildren();
    if (first) {
        const line = document.createElement("span");
        line.className = "lesson-feedback";
        line.textContent = first;
        session.copy.appendChild(line);
    }
    if (second) {
        const line = document.createElement("span");
        line.className = "lesson-instruction";
        line.textContent = second;
        session.copy.appendChild(line);
    }
    session.copy.setAttribute("aria-live", s1Narration ? "off" : "polite");
    session.reading = true;
    session.canSpeak = true;
    session.speechDone = !s1Narration;
    lessonSpeak(session);
    lessonDraw(session);
}
function lessonScheduleActionHint(session, version) {
    Promise.resolve().then(() => {
        if (lesson !== session || session.version !== version || session.busy || session.closing)
            return;
        const target = lessonActionTargets(session)[0];
        if (!target || !target.getClientRects().length)
            return;
        const mobile = lessonMobile(session) || matchMedia("(pointer: coarse)").matches;
        const size = mobile ? 44 : 54;
        const box = lessonRect(session.stage === 1 && mobile && target === s1("bread") ? target.firstElementChild : target, session.root);
        const x = Math.min(session.root.clientWidth - size, Math.max(0, box.x + box.w * .58));
        const y = Math.min(session.root.clientHeight - size, Math.max(0, box.y + box.h * .55));
        session.effects.querySelectorAll(".lesson-action-hint").forEach(n => n.remove());
        const pointer = new Image();
        pointer.className = "lesson-action-hint";
        pointer.alt = "";
        pointer.setAttribute("aria-hidden", "true");
        pointer.src = localGameAsset(s1Assets + (mobile ? "mobile/tutorial-hand.png" : "desktop/tutorial-cursor.svg"));
        lessonPlace(pointer, { x, y, w: size, h: size });
        session.effects.appendChild(pointer);
    }).catch(() => { });
}
function lessonFocusTarget(target) {
    if (!target)
        return;
    const control = target.matches && target.matches("button") ? target : target.closest && target.closest("button");
    if (control && !control.disabled && !control.inert)
        control.focus({ preventScroll: true });
}
function lessonShowStep(session, index) {
    if (lesson !== session || session.closing || index < 0 || index >= lessonSteps[session.stage].length)
        return;
    session.version++;
    const version = session.version;
    lessonCancelSpeech(session);
    session.animations.forEach(animation => animation.cancel());
    session.animations.clear();
    lessonCleanVisuals(session);
    session.stepIndex = index;
    session.busy = false;
    session.stepCompleted = false;
    const step = lessonSteps[session.stage][index];
    const isFinal = step.action === "done";
    session.root.classList.toggle("lesson-show-check", step.action === "check");
    if (session.stage === 2 && step.action === "check")
        s2("check").hidden = false;
    if (session.stage === 3 && step.action === "check")
        s3Find("check").hidden = false;
    session.panel.classList.toggle("lesson-final-state", isFinal);
    session.root.classList.toggle("lesson-collection-step", session.stage === 1 && isFinal);
    session.skip.hidden = isFinal;
    session.start.hidden = !isFinal;
    if (isFinal) {
        session.stepCompleted = true;
        const label = session.replay ? "חזרה למשחק" : "מתחילים לשחק";
        session.start.textContent = label;
        session.start.setAttribute("aria-label", label);
    }
    lessonRefresh(session);
    if (!step.focusPlan)
        lessonShowText(session, step.feedback, step.instruction);
    lessonUnlock(session);
    if (isFinal) {
        let finalTargets = [];
        if (session.stage === 1)
            finalTargets = [session.root.querySelector(".s1-collection"), s1("count")];
        if (session.stage === 2)
            finalTargets = [s2("tray")];
        if (session.stage === 3)
            finalTargets = s3Slots;
        lessonLook(session, finalTargets);
        session.panel.classList.add("lesson-final-state");
        session.start.focus({ preventScroll: true });
        return;
    }
    const targets = lessonActionTargets(session);
    if (step.focusPlan && session.stage === 2) {
        session.planIntro = true;
        lessonLook(session, [s2("plan")]);
        lessonShowText(session, "", "כאן מופיע כמה אוכל צריך להכין.");
        lessonUnlock(session);
        lessonDraw(session);
        s2("plan").classList.add("plan-intro-highlight");
        lessonWait(session, 2400).then(() => {
            if (lesson !== session || session.version !== version || session.busy)
                return;
            session.planIntro = false;
            s2("plan").classList.remove("plan-intro-highlight");
            lessonShowText(session, "כאן מופיע כמה אוכל צריך להכין.", step.instruction);
            lessonLook(session, [s2("plan"), ...targets]);
            lessonUnlock(session);
            lessonFocusTarget(targets[0]);
            lessonScheduleActionHint(session, version);
        }).catch(() => { });
    }
    else {
        lessonLook(session, targets);
        lessonFocusTarget(targets[0]);
        lessonScheduleActionHint(session, version);
    }
}
async function lessonUserAction(session, target) {
    if (!lessonPlaying(session) || session.busy || !lessonActionTargets(session).includes(target))
        return;
    const step = lessonSteps[session.stage][session.stepIndex];
    const action = step.action;
    const version = session.version;
    lessonCancelSpeech(session);
    session.effects.replaceChildren();
    session.busy = true;
    lessonUnlock(session);
    try {
        if (action === "open") {
            session.cabinet = true;
            lessonRefresh(session);
            lessonLook(session, [s1("cabinet").firstElementChild, s1("bread").firstElementChild]);
            await lessonMotion(session, s1("cabinet").firstElementChild, [{ opacity: .7 }, { opacity: 1 }], 300);
        }
        else if (action === "bread") {
            const bread = s1("bread").firstElementChild;
            const slot = s1("slot-bread");
            const collection = session.root.querySelector(".s1-collection");
            const source = lessonRect(bread, session.root);
            session.root.classList.add("lesson-collection-step");
            lessonDraw(session);
            const destination = lessonRect(slot, session.root);
            lessonLook(session, [collection, s1("count")]);
            s1("bread").style.visibility = "hidden";
            await lessonFly(session, bread, source, destination, 1000);
            session.collected = true;
            lessonRefresh(session);
            s1("bread").style.visibility = "";
            lessonLook(session, [collection, s1("count")]);
        }
        else if (action === "add" || action === "return") {
            const i = step.index;
            const item = stage2Buttons[i];
            const image = item.firstElementChild;
            const from = lessonRect(image, session.root);
            session.tray[i] = action === "add";
            lessonRefresh(session);
            const to = lessonRect(image, session.root);
            item.style.visibility = "hidden";
            lessonLook(session, [s2("tray")]);
            await lessonFly(session, image, from, to, 850);
            item.style.visibility = "";
            lessonLook(session, [item, s2("tray")]);
        }
        else if (action === "pack") {
            const product = s3Products[step.productIndex];
            const card = s3Find(product.id);
            const slot = s3Slots[product.group];
            const image = card.firstElementChild;
            const from = lessonRect(image, session.root);
            const box = lessonRect(slot, session.root);
            lessonLook(session, [card, slot]);
            await lessonFly(session, image, from, { x: box.x + box.w * .12, y: box.y + box.h * .09, w: box.w * .76, h: box.h * .82 }, 850);
            session.pack[product.group] = product;
            lessonRefresh(session);
            lessonLook(session, [slot]);
        }
        else if (action === "remove") {
            session.pack[step.index] = null;
            lessonRefresh(session);
            lessonLook(session, [s3Slots[step.index]]);
        }
        else if (action === "check") {
            // The real validation handler is intentionally blocked by the capture listener. | מניעת הפעלת בדיקת המשחק בזמן ההדרכה
            lessonLook(session, session.stage === 2 ? [s2("tray"), s2("plan")] : s3Slots);
            await lessonWait(session, 180);
        }
        lessonGuard(session, version);
        session.busy = false;
        lessonShowStep(session, session.stepIndex + 1);
    }
    catch (error) {
        if (error !== lessonStop)
            console.error(error);
    }
}
function lessonCleanVisuals(session) {
    s2("plan").classList.remove("plan-intro-highlight");
    s1("bread").style.visibility = "";
    stage2Buttons.forEach(button => button.style.visibility = "");
    session.effects.replaceChildren();
    session.focusScale = false;
    session.targets = [];
}
function lessonFinish(session, markSeen, immediate) {
    if (lesson !== session || (session.closing && !immediate))
        return;
    session.source.classList.add("hide-info-tooltip");
    session.closing = true;
    session.version++;
    lessonCancelSpeech(session);
    session.animations.forEach(animation => animation.cancel());
    if (markSeen) {
        lessonSeen[session.stage] = true;
    }
    function restore() {
        if (lesson !== session)
            return;
        lessonCleanVisuals(session);
        lesson = null;
        session.panel.remove();
        session.root.classList.remove("lesson-playing", "lesson-show-check", "lesson-narrow", "lesson-collection-step");
        for (const [node, wasInert] of session.locked)
            node.inert = wasInert;
        for (const [node, state] of session.buttonStates) {
            node.inert = state.inert;
            node.disabled = state.disabled;
            if (state.ariaDisabled === null)
                node.removeAttribute("aria-disabled");
            else
                node.setAttribute("aria-disabled", state.ariaDisabled);
            node.classList.remove("practice-target");
        }
        session.world.removeEventListener("click", session.capture, true);
        if (session.stage === 1) {
            s1("count").setAttribute("aria-live", session.countLive);
            for (const name of s1FoodOrder)
                delete s1("slot-" + name).dataset.filled;
            s1RenderKitchen();
            s1RenderMeters();
            if (!immediate) {
                if (!s1("instruction").textContent.trim())
                    s1("instruction").textContent = s1Instruction;
                s1ScheduleHint();
            }
        }
        if (session.stage === 2) {
            stage2Render();
            if (!immediate) stage2ScheduleHint();
            schedulePlanReminder();
        }
        if (session.stage === 3) {
            s3Find("check").hidden = session.checkHidden;
            s3Find("check").textContent = session.checkLabel;
            s3Render();
            if (!immediate)
                s3Hint();
        }
        if (!immediate) {
            const first = session.stage === 1 ? s1("cabinet") : session.stage === 2 ? stage2Buttons[0] : s3Find("box");
            (session.replay ? session.source : first.disabled || first.inert ? session.source : first).focus({ preventScroll: true });
        }
    }
    if (immediate || gameMotionReduced())
        restore();
    else {
        session.panel.classList.add("is-closing");
        session.panel.inert = true;
        setTimeout(restore, 350);
    }
}
function lessonOpen(stage, replay) {
    clearPlanReminder();
    if (lesson)
        return;
    const prefix = stage === 3 ? s3Find : s1;
    const session = { stage, replay, version: 0, stepIndex: 0, root: stage === 3 ? s3Root : s1Root, world: prefix("world"), source: prefix("info"),
        tray: [false, false, false, false, false], pack: [null, null], cabinet: false, collected: false, targets: [], animations: new Set(), paused: false, locked: [], buttonStates: new Map() };
    if (stage === 1) {
        s1StopTimers();
        s1ClearHint();
        s1Show("play");
    }
    if (stage === 2) {
        clearTimeout(stage2Timer);
        stage2Render();
    }
    if (stage === 3) {
        s3StopJobs();
        session.checkLabel = s3Find("check").textContent;
        session.checkHidden = s3Find("check").hidden;
        s3Find("check").textContent = "בדיקה";
    }
    lesson = session;
    if (stage === 1) {
        session.countLive = s1("count").getAttribute("aria-live") || "polite";
        s1("count").setAttribute("aria-live", "off");
    }
    session.root.classList.add("lesson-playing");
    const lock = stage === 1 ? [s1("kitchen")] : stage === 2 ? [s2("stock"), s2("on-tray")] : [s3Find("choices"), s3Find("check")];
    for (const node of lock) {
        session.locked.push([node, node.inert]);
        node.inert = false;
    }
    session.capture = function (event) {
        const target = event.target.closest("button");
        if (!target || session.panel.contains(target) || [prefix("pause"), prefix("read"), prefix("sound")].includes(target))
            return;
        event.preventDefault();
        event.stopImmediatePropagation();
        lessonUserAction(session, target);
    };
    session.world.addEventListener("click", session.capture, true);
    s1Narration = lessonNarrationPreference;
    syncNarrationControls();
    if (window.speechSynthesis)
        window.speechSynthesis.getVoices();
    lessonPanel(session);
    lessonRefresh(session);
    lessonShowStep(session, 0);
    if (s1Narration && !session.speech && !session.voicePending) lessonSpeak(session, true);
}
function lessonPause(value) {
    if (!lesson || lesson.closing)
        return;
    const session = lesson;
    if (value)
        lessonCancelSpeech(session);
    session.paused = value;
    if (value && session.reading)
        session.speechDone = !s1Narration;
    for (const animation of session.animations) {
        if (lessonPlaying(session))
            animation.play();
        else
            animation.pause();
    }
    if (!value && session.canSpeak)
        lessonSpeak(session);
}

s1("info").onclick = function () {
    if (s1DialogType)
        return;
    if (currentStage === 1)
        lessonOpen(1, true);
    if (currentStage === 2)
        openStage2Tutorial(true);
};
function openStage2Tutorial(fromInfo) { if (!stage2Busy && !s1DialogType)
    lessonOpen(2, fromInfo); }
function openStage3Tutorial(fromInfo) {
    if ((s3Mode === "idle" || s3Mode === "review") && !s3SelectionInMotion && !s3Paused && !s3DialogKind) {
        lessonOpen(3, fromInfo);
    }
}
function lessonToggleRead(readCurrentScreen) {
    if (lesson && !lesson.paused && s1Narration && lesson.speechNeedsGesture) {
        lesson.speechNeedsGesture = false;
        lessonSpeak(lesson, true);
        return;
    }
    if (!lesson || lesson.paused) {
        readCurrentScreen();
        lessonNarrationPreference = s1Narration;
        if (lesson && !s1Narration) {
            lessonCancelSpeech(lesson);
            lesson.speechDone = true;
        }
    }
    else {
        s1Narration = !s1Narration;
        lessonNarrationPreference = s1Narration;
        syncNarrationControls();
        lesson.copy.setAttribute("aria-live", s1Narration ? "off" : "polite");
        if (!s1Narration) {
            lessonCancelSpeech(lesson);
            lesson.speechDone = true;
        }
        else if (lesson.canSpeak)
            lessonSpeak(lesson);
        else if (!lesson.reading && lesson.text)
            lessonSpeak(lesson, true);
    }
}
document.addEventListener("keydown", function (event) {
    if (!event.defaultPrevented && lesson && !lesson.paused && event.key === "Escape") {
        event.preventDefault();
        lessonFinish(lesson, true);
    }
});
document.addEventListener("visibilitychange", function () {
    if (!lesson || lesson.paused)
        return;
    const session = lesson;
    if (document.hidden) {
        lessonCancelSpeech(session);
        session.animations.forEach(animation => animation.pause());
    }
    else {
        session.animations.forEach(animation => animation.play());
        if (session.canSpeak)
            lessonSpeak(session);
    }
});
window.addEventListener("resize", function () {
    if (!lesson || lesson.closing)
        return;
    lesson.animations.forEach(animation => animation.cancel());
    const session = lesson;
    requestAnimationFrame(() => { if (lesson === session)
        lessonRefresh(session); });
});
// Progress meter | מד התקדמות
// A non-interactive, shared stage indicator based on actual completion flags. | חישוב התקדמות לפי השלמת השלבים בפועל
const gameStageMeter = document.createElement("ol");
gameStageMeter.className = "game-stage-meter";
gameStageMeter.setAttribute("aria-label", "התקדמות בשלבי המשחק");
const gameStageNames = ["מחפשים", "מכינים", "אורזים"];
for (let i = 0; i < gameStageNames.length; i++) {
    const cell = document.createElement("li");
    cell.className = "game-stage-cell upcoming";
    const number = document.createElement("strong");
    number.textContent = "שלב " + (i + 1);
    const name = document.createElement("span");
    name.className = "stage-name";
    name.textContent = gameStageNames[i];
    const tick = document.createElement("span");
    tick.className = "stage-tick";
    tick.textContent = "✓";
    tick.setAttribute("aria-hidden", "true");
    tick.hidden = true;
    const status = document.createElement("span");
    status.className = "visually-hidden stage-state";
    cell.append(number, name, tick, status);
    gameStageMeter.appendChild(cell);
}
function renderGameStageMeter() {
    const host = currentStage >= 3 ? s3Find("world") : s1("world");
    if (gameStageMeter.parentElement !== host)
        host.appendChild(gameStageMeter);
    const allComplete = completedStages.every(Boolean);
    for (let i = 0; i < gameStageNames.length; i++) {
        const cell = gameStageMeter.children[i];
        const done = completedStages[i];
        const current = currentStage === i + 1 && !allComplete;
        const state = done ? "completed" : current ? "active" : "upcoming";
        cell.className = "game-stage-cell " + state;
        cell.querySelector(".stage-tick").hidden = !done;
        cell.querySelector(".stage-state").textContent = done ? ", הושלם" : current ? ", השלב הנוכחי" : ", טרם הושלם";
        if (current)
            cell.setAttribute("aria-current", "step");
        else
            cell.removeAttribute("aria-current");
    }
}
renderGameStageMeter();
// Task labels and replay | תוויות משימה ומשחק חוזר
// One shared task instruction, with real text and no extra navigation. | הנחיה משותפת בטקסט חי
const taskPhrases = ["חפשו במטבח שלושה פריטי אוכל ואספו אותם.", "הוסיפו למגש את כמות האוכל שמופיעה למעלה.", "לחצו כדי לבחור אריזה לאוכל ובקבוק למים."];
const mobileTaskPhrases = ["מצאו ואספו 3 פריטי אוכל.", "הוסיפו למגש את הכמות הנדרשת.", "בחרו אריזה ובקבוק."];
const permanentTask = document.createElement("p");
permanentTask.className = "permanent-task";
function updatePermanentTask() {
    const host = currentStage === 3 || currentStage === 4 ? s3Find("world") : s1("world");
    if (permanentTask.parentElement !== host)
        host.appendChild(permanentTask);
    const root = currentStage >= 3 ? s3Root : s1Root;
    const mobile = root.classList.contains("s1-mobile") || root.classList.contains("s3-mobile");
    const phrases = mobile ? mobileTaskPhrases : taskPhrases;
    permanentTask.textContent = currentStage === 3 && s3Mode === "review" ? "כל הכבוד! ארוחת העשר מוכנה!" : phrases[Math.min(2, Math.max(0, currentStage - 1))];
    permanentTask.hidden = currentStage < 1;
}
updatePermanentTask();
for (const [id, text] of [["s1-next", "לשלב הבא"], ["s2-next", "לשלב הבא"], ["s1-back", "לשלב הקודם"], ["s2-back", "לשלב הקודם"], ["s3-back", "לשלב הקודם"]]) {
    const b = document.getElementById(id);
    if (!b)
        continue;
    const span = document.createElement("span");
    span.className = "game-nav-label";
    span.textContent = text;
    b.appendChild(span);
}
// Victory stays within the game. Replaying a completed game does not revoke or duplicate reporting. | משחק חוזר אינו מבטל או משכפל דיווח שהושלם
let victoryReplayReset = false, victoryAlreadyReported = false;
const victoryReportedSteps = new Set();
function replayFinishedGame() {
    cancelSpeech();
    victoryReplayReset = true;
    resetGame();
    victoryReplayReset = false;
    s1("start").focus({ preventScroll: true });
}
s3Find("finish").addEventListener("close", function () { cancelSpeech(); s3Find("world").inert = false; });
s3Find("finish").addEventListener("keydown", e => { if (e.key !== "Tab")
    return; const a = [...s3Find("finish").querySelectorAll("button:not([hidden]):not(:disabled)")].filter(b => !b.closest("[inert]") && b.getClientRects().length); const i = a.indexOf(document.activeElement); if (!a.length)
    return; if (e.shiftKey && (i === 0 || i === -1)) {
    e.preventDefault();
    a[a.length - 1].focus();
}
else if (!e.shiftKey && i === a.length - 1) {
    e.preventDefault();
    a[0].focus();
} });
// Restart confirmation and navigation prompts | אישור התחלה מחדש ומעבר בין שלבים
// Shared in-place confirmation, without opening a second dialog. | שימוש בחלונית אחת לאישור פעולה
function clearRestartConfirmation(dialog) {
    const panel = dialog.querySelector('.restart-confirmation');
    if (panel)
        panel.remove();
    dialog.classList.remove('restart-confirming');
    for (const b of dialog.querySelectorAll('[data-restart-disabled]')) {
        b.disabled = false;
        delete b.dataset.restartDisabled;
    }
}
function showRestartConfirmation(dialog, stageOnly, stage, resume) {
    clearRestartConfirmation(dialog);
    dialog.classList.add('restart-confirming');
    for (const b of dialog.querySelectorAll('.s1-dialog-actions button,#s3-dialog-actions button')) {
        if (!b.disabled) {
            b.disabled = true;
            b.dataset.restartDisabled = '1';
        }
    }
    const panel = document.createElement('div');
    panel.className = 'restart-confirmation';
    const title = document.createElement('strong');
    title.textContent = stageOnly ? 'להתחיל את השלב מחדש?' : 'להתחיל את כל המשחק מחדש?';
    const detail = document.createElement('p');
    detail.textContent = stageOnly ? 'הבחירות בשלב הזה יימחקו.' : 'כל הבחירות וההתקדמות יימחקו.';
    const actions = document.createElement('div');
    actions.className = 'restart-confirm-actions';
    const safe = createButton(lesson ? 'חזרה להדרכה' : 'להמשיך לשחק', () => { clearRestartConfirmation(dialog); resume(); });
    safe.className = 'restart-cancel-button';
    const restart = createButton('להתחיל מחדש', () => { clearRestartConfirmation(dialog); if (stageOnly)
        restartCurrentStage(stage);
    else {
        resetGame();
        s1('start').focus({ preventScroll: true });
    } });
    restart.className = 'restart-confirm-button';
    actions.append(safe, restart);
    panel.append(title, detail, actions);
    dialog.append(panel);
    safe.focus({ preventScroll: true });
    s1SpeakSequence([title.textContent, detail.textContent, safe.textContent, restart.textContent]);
}

// Reading the confirmation uses the visible panel instead of the old title. | הקראת חלונית האישור הנוכחית

// Eliminate the initial duplicated bottom instruction, even on returning from a guide. | הסתרת הנחיה תחתונה כפולה
function updateInitialInstruction() { s1('instruction').classList.toggle('initial-copy', s1('instruction').textContent.trim() === 'לחצו כדי לגלות מה כבר יש במטבח.'); }
new MutationObserver(updateInitialInstruction).observe(s1('instruction'), { childList: true, characterData: true, subtree: true });
updateInitialInstruction();
// Avoid stale info tooltip after programmatic focus while keeping keyboard focus styling. | ניקוי רמז ישן תוך שמירה על סימון מיקוד
for (const b of [s1('info'), s3Find('info')]) {
    b.addEventListener('pointerleave', () => b.classList.remove('hide-info-tooltip'));
    b.addEventListener('blur', () => b.classList.remove('hide-info-tooltip'));
    b.addEventListener('keydown', () => b.classList.remove('hide-info-tooltip'));
}
window.addEventListener("resize", () => { if (lesson && !lesson.closing && !lesson.busy)
    lessonScheduleActionHint(lesson, lesson.version); });

// Keep only one delayed attention cue per visible navigation state. | הפעלת רמז אחד לכל מצב ניווט
let nextCueKey = '', nextCueTimer = 0, nextCueButton = null;
function updateNextButtonCue() {
    const blocked = lesson || s1DialogType || s3DialogKind || s3Paused || s3Find('finish').open;
    const b = blocked ? null : currentStage === 1 && completedStages[0] ? s1('next') : currentStage === 2 && completedStages[1] ? s2('next') : currentStage === 3 && s3Mode === 'review' ? s3Find('check') : null;
    const key = b && !b.hidden && b.getClientRects().length ? b.id : '';
    if (key === nextCueKey)
        return;
    clearTimeout(nextCueTimer);
    if (nextCueButton)
        nextCueButton.classList.remove('next-button-attention');
    nextCueButton = b;
    nextCueKey = key;
    if (key)
        nextCueTimer = setTimeout(() => { if (nextCueKey === key && !b.hidden)
            b.classList.add('next-button-attention'); }, 5000);
}
setInterval(updateNextButtonCue, 250);
// Close button reuses the existing red X asset. Report is independent of the visual dialog. | כפתור סגירה משותף ודיווח שאינו תלוי בחלונית
s3Find('finish-button').firstElementChild.src = s1('close').querySelector('img').src;
// Completed review: two actions share one layout instead of overlapping. | שני כפתורי סיום בפריסה אחת
const reviewActions = document.createElement('div');
reviewActions.id = 's3-review-actions';
reviewActions.hidden = true;
const siteContinueButton = createButton('להמשך הפעילות', () => sendSiteMessage('orzim-game-continue'));
siteContinueButton.id = 'site-continue-button';
siteContinueButton.className = 'btn s3-blue';
siteContinueButton.hidden = true;
reviewActions.appendChild(siteContinueButton);
s3Find('world').appendChild(reviewActions);
function clearReviewLayout() {
    s3Root.classList.remove('s3-reviewing');
    reviewActions.hidden = true;
    siteContinueButton.hidden = true;
    s3Find('world').insertBefore(s3Find('check'), s3Find('hint'));
}

// Stage 2 reminders and tutorial start | תזכורות והתחלת הדרכה בשלב 2
/* stage 2 delayed reminder on the plan widget */
let planReminderTimer = 0;
function hasCorrectAmounts() { try {
    const c = stage2Count();
    return c.sandwiches === 1 && c.bananas === 1;
}
catch (error) {
    return false;
} }
function clearPlanReminder() { clearTimeout(planReminderTimer); const plan = document.getElementById('s2-plan'); if (plan)
    plan.classList.remove('plan-reminder'); }
function schedulePlanReminder() {
    clearPlanReminder();
    if (currentStage !== 2 || lesson || s1DialogType || completedStages[1] || hasCorrectAmounts())
        return;
    planReminderTimer = setTimeout(function () {
        if (currentStage === 2 && !lesson && !s1DialogType && !completedStages[1] && !hasCorrectAmounts()) {
            const plan = document.getElementById('s2-plan');
            if (plan)
                plan.classList.add('plan-reminder');
        }
    }, 10000);
}

// Sound, music, modal controls and mobile labels | צלילים, מוזיקה, חלוניות ותוויות במובייל
(function () {
    const roots = [{ root: s1Root, get: s1, dialog: s1('dialog'), hud: s1('hud') }, { root: s3Root, get: s3Find, dialog: s3Find('dialog'), hud: s3Find('controls') }];
    const victory = s3Find('finish');
    let soundOn = true;
    // Original short wooden UI sound; shares the music toggle, independent of narration. | צליל לחיצה קצר שאינו תלוי בהקראה
    const woodClickSrc = '../audio/game-woodclicksrc.wav';
    const woodClickPool = Array.from({ length: 3 }, () => { const a = new Audio(woodClickSrc); a.preload = 'auto'; a.volume = 0.42; return a; });
    let woodClickIndex = 0;
    document.addEventListener('click', function (event) {
        if (!event.isTrusted || !soundOn || document.hidden || (touchAudioDevice && narrationIsActive()))
            return;
        const node = event.target instanceof Element ? event.target.closest('button,[role="button"]') : null;
        if (!node || !node.closest('#stage1,#s3') || node.disabled || node.closest('[inert],[aria-disabled="true"]'))
            return;
        // Do not play a click when the user is turning sounds off. | ללא צליל בעת כיבוי השמע
        if (node.matches('#s1-sound,#s3-sound,[data-action="sound"]'))
            return;
        const audio = woodClickPool[woodClickIndex++ % woodClickPool.length];
        try {
            audio.currentTime = 0;
            const play = audio.play();
            if (play)
                play.catch(() => { });
        }
        catch (error) { }
    }, true);
    window.addEventListener('game-sound-change', function (event) { if (!event.detail.enabled)
        for (const a of woodClickPool) {
            a.pause();
            a.currentTime = 0;
        } });
    const backgroundMusic = new Audio('../audio/game-backgroundmusic.mp3');
    backgroundMusic.loop = true;
    backgroundMusic.preload = 'auto';
    const BACKGROUND_VOLUME = 0.50;
    const NARRATION_BACKGROUND_VOLUME = 0.12;
    backgroundMusic.volume = BACKGROUND_VOLUME;
    window.addEventListener('game-narration-start', function () {
        // Keep the background music playing quietly under narration. | מוזיקת רקע חלשה בזמן הקראה
        for (const audio of woodClickPool) audio.pause();
    });
    let musicRequested = true; // Attempt playback immediately; retry on a real gesture if blocked.
    let musicStarting = false;
    let musicVolume = BACKGROUND_VOLUME;
    function gameIsVisible() {
        return (!s1Root.hidden && document.body.classList.contains('stage-one-active')) ||
            (!s3Root.hidden && document.body.classList.contains('stage-three-active'));
    }
    function musicShouldPlay() {
        return soundOn && musicRequested && !document.hidden && siteGameVisible && gameIsVisible();
    }
    function syncBackgroundMusic() {
        if (!musicShouldPlay()) {
            if (!backgroundMusic.paused)
                backgroundMusic.pause();
            return;
        }
        // Keep narration intelligible, including tutorials and modal read-aloud. | שמירה על הקראה ברורה בזמן הדרכות ומשובים
        const speechActive = narrationIsActive();
        const targetVolume = speechActive ? NARRATION_BACKGROUND_VOLUME : BACKGROUND_VOLUME;
        musicVolume += (targetVolume - musicVolume) * 0.28;
        backgroundMusic.volume = Math.max(0, Math.min(1, musicVolume));
        if (backgroundMusic.paused && !musicStarting) {
            musicStarting = true;
            try {
                const result = backgroundMusic.play();
                if (result && typeof result.then === 'function')
                    result.then(() => { musicStarting = false; if (!musicShouldPlay())
                        backgroundMusic.pause(); }, () => { musicStarting = false; musicRequested = false; });
                else
                    musicStarting = false;
            }
            catch (error) {
                musicStarting = false;
                musicRequested = false;
            }
        }
    }
    function unlockBackgroundMusic(event) {
        if (!event.isTrusted || !soundOn)
            return;
        const node = event.target instanceof Element ? event.target : null;
        if (!node || !node.closest('#stage1,#s3'))
            return;
        musicRequested = true;
        syncBackgroundMusic();
    }
    // Retry blocked autoplay on the first real interaction, including the Start button. | ניסיון ניגון חוזר לאחר לחיצה אמיתית
    document.addEventListener('click', unlockBackgroundMusic, true);
    document.addEventListener('keydown', function (event) { if (event.key === 'Enter' || event.key === ' ')
        unlockBackgroundMusic(event); }, true);
    window.addEventListener('game-sound-change', function (event) {
        if (event.detail.enabled)
            musicRequested = true;
        syncBackgroundMusic();
    });
    document.addEventListener('visibilitychange', syncBackgroundMusic);
    window.addEventListener('pagehide', () => backgroundMusic.pause());
    const musicObserver = new MutationObserver(syncBackgroundMusic);
    musicObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    for (const root of [s1Root, s3Root])
        musicObserver.observe(root, { attributes: true, attributeFilter: ['hidden'] });
    // No replay or stage transition resets the loop position. | המשך המוזיקה במעבר שלב ובמשחק חוזר
    setInterval(syncBackgroundMusic, 120);
    syncBackgroundMusic();
    function syncSound() { for (const e of roots) {
        const b = e.get('sound');
        setSound(b);
    } for (const b of document.querySelectorAll('.modal-control[data-action="sound"]'))
        setSound(b); }
    function setSound(b) { b.removeAttribute('aria-disabled'); b.disabled = false; b.setAttribute('aria-pressed', String(soundOn)); b.setAttribute('aria-label', soundOn ? 'כיבוי צלילים ומוזיקה' : 'הפעלת צלילים ומוזיקה'); b.dataset.short = soundOn ? 'צלילים' : 'צלילים כבויים'; b.classList.toggle('sound-off', !soundOn); }
    function toggleSound() { soundOn = !soundOn; syncSound(); window.dispatchEvent(new CustomEvent('game-sound-change', { detail: { enabled: soundOn } })); }
    for (const e of roots)
        e.get('sound').onclick = toggleSound;
    syncSound();
    // The speech preference remains user-controlled, enabled by default in this version. | המשתמש שולט בהפעלת ההקראה
    document.addEventListener('click', (event) => { if (event.isTrusted && lesson && lesson.speechNeedsGesture && !lesson.paused && s1Narration && !event.target.closest('#s1-read,#s3-read,.lesson-skip,.lesson-start')) {
        lesson.speechNeedsGesture = false;
        lessonSpeak(lesson, true);
    } }, true);
    const suspended = new Map();
    function clearSuspension(host) { const saved = suspended.get(host); if (!saved)
        return; for (const [node, value] of saved)
        node.inert = value; suspended.delete(host); host.classList.remove('popup-paused'); const b = host.querySelector('.modal-control[data-action="pause"]'); if (b) {
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'השהיה');
    } if (window.speechSynthesis?.paused)
        window.speechSynthesis.resume(); }
    function togglePopupPause(e, host, button) {
        if (host === victory)
            return;
        const isPause = host === e.dialog && (e.root === s1Root ? s1DialogType === 'pause' : s3DialogKind === 'pause');
        if (isPause) {
            if (e.root === s1Root)
                s1Dismiss();
            else
                s3DismissDialog();
            return;
        }
        if (suspended.has(host)) {
            clearSuspension(host);
            return;
        }
        const content = [...host.children].filter(n => !n.classList.contains('modal-control') && !n.matches('#s1-close,#s3-close'));
        const saved = content.map(n => [n, n.inert]);
        for (const [n] of saved)
            n.inert = true;
        suspended.set(host, saved);
        host.classList.add('popup-paused');
        if (window.speechSynthesis?.speaking)
            window.speechSynthesis.pause();
        button.setAttribute('aria-pressed', 'true');
        button.setAttribute('aria-label', 'המשך');
        button.focus({ preventScroll: true });
    }
    function readModal(e, host, b) {
        if (suspended.has(host))
            return;
        if (window.speechSynthesis?.speaking) {
            cancelSpeech();
            b.setAttribute('aria-label', 'הקראה');
            return;
        }
        const panel = host.querySelector('.restart-confirmation');
        const nodes = panel ? [panel.querySelector('strong'), panel.querySelector('p'), ...panel.querySelectorAll('button')] : host === victory ? [host.querySelector('h2'), host.querySelector('#victory-copy')] : [host.querySelector('h2'), host.querySelector('p'), ...host.querySelectorAll('.s1-choice'), ...host.querySelectorAll('.s1-dialog-actions button,#s3-dialog-actions button')];
        const text = nodes.filter(Boolean).map(n => n.classList.contains('s1-choice') ? n.getAttribute('aria-label') : n.textContent.trim()).filter(Boolean).join('. ');
        if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance)
            return;
        cancelSpeech();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'he-IL';
        u.volume = 1;
        const voice = getHebrewVoice(speechSynthesis);
        if (voice)
            u.voice = voice;
        activeNarrationUtterance = u;
        b.setAttribute('aria-label', 'עצירת הקראה');
        u.onend = u.onerror = () => { b.setAttribute('aria-label', 'הקראה'); if (activeNarrationUtterance === u)
            activeNarrationUtterance = null; };
        prepareNarrationAudio();
        speechSynthesis.speak(u);
    }
    function addControls(e, host) {
        for (const action of (host === victory ? ['read', 'sound'] : ['pause', 'read', 'sound'])) {
            const normal = e.get(action);
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 's1-control modal-hud-control modal-control';
            b.dataset.action = action;
            b.setAttribute('aria-label', action === 'read' ? 'הקראה' : action === 'pause' ? 'השהיה' : 'הפעלת צלילים');
            const img = normal.querySelector('img').cloneNode(true);
            img.alt = '';
            b.append(img);
            host.append(b);
            b.onclick = () => { if (action === 'sound')
                toggleSound();
            else if (action === 'read')
                readModal(e, host, b);
            else
                togglePopupPause(e, host, b); };
        }
    }
    for (const e of roots)
        addControls(e, e.dialog);
    addControls(roots[1], victory);
    function place(host, e) { for (const b of host.querySelectorAll('.modal-control')) {
        const r = e.get(b.dataset.action).getBoundingClientRect();
        if (!r.width || !r.height)
            continue;
        for (const [n, v] of [['x', r.left], ['y', r.top], ['w', r.width], ['h', r.height]])
            b.style.setProperty('--read-' + n, v + 'px');
    } }
    function refresh() { for (const e of roots) {
        const open = e.root === s1Root ? !!s1DialogType : !!s3DialogKind;
        const win = e.root === s3Root && victory.open;
        e.root.classList.toggle('modal-controls-visible', open || win);
        if (open)
            place(e.dialog, e);
        else
            clearSuspension(e.dialog);
        if (win)
            place(victory, e);
        else if (e.root === s3Root)
            clearSuspension(victory);
    } syncSound(); }
    const observer = new MutationObserver(refresh);
    observer.observe(s1('overlay'), { attributes: true, attributeFilter: ['hidden'] });
    observer.observe(s3Find('dialog'), { attributes: true, attributeFilter: ['open'] });
    observer.observe(victory, { attributes: true, attributeFilter: ['open'] });
    window.addEventListener('resize', () => requestAnimationFrame(refresh));
    // Keep these controls in the tutorial's own allowed button set. | הוספת כפתורים מותרים בזמן הדרכה
    // Mobile concise instruction, updated after stage navigation/resize. | עדכון הנחיה קצרה במובייל
    window.addEventListener("resize", updatePermanentTask);
    refresh();
    updatePermanentTask();
})();
// Stage navigation and reset | מעבר בין שלבים ואיפוס
// Navigation and reset: one entry point for all three stages. | מנגנון ניווט ואיפוס משותף לשלושת השלבים
function startStage(stage) {
    if (lesson && lesson.stage === stage)
        return;
    if (lesson)
        lessonFinish(lesson, false, true);
    if (stage === 2) {
        if (currentStage !== 2)
            stage2Open();
    }
    else {
        if (currentStage === 2)
            stage2Leave();
        if (stage === 1) {
            currentStage = 1;
            updateStageNavigation();
            if (!lessonSeen[1])
                lessonOpen(1, false);
            else {
                s1Show("play");
                s1("instruction").textContent = s1Instruction;
                s1("info").focus({ preventScroll: true });
                s1ScheduleHint();
                s1Say(s1Instruction);
            }
        }
        else if (stage === 3) {
            s1StopTimers();
            s1CloseDialog(false);
            s1StopTimers();
            cancelSpeech();
            currentStage = 3;
            updateStageNavigation();
            s3Start();
        }
    }
    updatePermanentTask();
    if (lesson && s1Narration && !lesson.speech && !lesson.voicePending)
        lessonSpeak(lesson, true);
}
function resetGame() {
    if (lesson)
        lessonFinish(lesson, false, true);
    if (!victoryReplayReset) {
        victoryAlreadyReported = false;
        victoryReportedSteps.clear();
    }
    lessonSeen.fill(false);
    stage2Leave();
    for (let i = 0; i < stage2Selected.length; i++)
        stage2Selected[i] = false;
    stage2OrderControls();
    s2("status").textContent = "";
    s3Hide(true);
    cancelSpeech();
    currentStage = 0;
    completedStages = [false, false, false];
    updateStageNavigation();
    const host = getGameHost();
    if (!victoryReplayReset && host && typeof host.resetLearningProgress === "function") {
        host.resetLearningProgress();
    }
    s1ResetState();
    s1ShowOpening();
}

// Embedded game follows the site visibility state. | סנכרון המשחק המוטמע עם מצב הצגת האתר
window.addEventListener("message", function (event) {
    if (window.parent === window || event.source !== window.parent || event.origin !== window.origin || !event.data || !(["orzim-game-visibility", "orzim-game-motion"].includes(event.data.type))) return;
    if (event.data.type === "orzim-game-motion") {
        const paused = event.data.paused === true;
        document.body.classList.toggle("motion-paused", paused);
        if (paused) {
            // Finish active animations so they do not block the next action. | סיום אנימציות כדי שלא יחסמו את הפעולה הבאה
            const active = [...s3Motion, ...(lesson ? lesson.animations : [])];
            for (const animation of active) {
                try { animation.finish(); } catch (error) { /* Already finished. */ }
            }
        }
        return;
    }
    siteGameVisible = event.data.visible === true;
    if (!siteGameVisible && activeNarrationUtterance) cancelSpeech();
    if (siteGameVisible) readOpeningOnLoad();
});
// Show the opening after all game controls are ready. | הצגת הפתיחה אחרי הכנת כפתורי המשחק
s1ShowOpening();
document.documentElement.classList.add("s1-ready");
// Read the opening screen automatically when the game is ready. | הקראה אוטומטית של הפתיחה
// If browser autoplay blocks speech, a real interaction retries it; Start reads the tutorial instead. | ניסיון הקראה חוזר לאחר לחיצה אם הדפדפן חוסם אותה
let openingSpeechStarted = false;
function readOpeningOnLoad() {
    if (openingSpeechStarted || !s1Narration || document.hidden || !siteGameVisible || currentStage !== 0 || s1Mode !== "opening" || s1DialogType)
        return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
        return;
    try {
        s1SpeakSequence(["אורזים חכם! לחצו על להתחיל כדי לשחק."], function () {
            openingSpeechStarted = true;
        });
    } catch (error) { /* The next genuine interaction may unlock browser speech. */ }
}
if (document.readyState === "complete") readOpeningOnLoad();
else window.addEventListener("load", readOpeningOnLoad, { once: true });
document.addEventListener("visibilitychange", function () {
    if (!document.hidden) readOpeningOnLoad();
});
document.addEventListener("click", function (event) {
    if (!event.isTrusted || !(event.target instanceof Element) || !event.target.closest("#stage1")) return;
    if (event.target.closest("button,[role=button]")) return;
    readOpeningOnLoad();
}, true);

// Mobile Safari can resize the visible viewport without resizing the layout viewport. | התאמת המשחק לשינויים בשטח המסך בספארי
if (window.visualViewport) {
    let viewportResizeFrame = 0;
    window.visualViewport.addEventListener("resize", function () {
        cancelAnimationFrame(viewportResizeFrame);
        viewportResizeFrame = requestAnimationFrame(function () {
            window.dispatchEvent(new Event("resize"));
        });
    });
}
