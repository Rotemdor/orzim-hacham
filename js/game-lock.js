// Unlock the quiz after completing the game. | פתיחת השאלון לאחר השלמת המשחק.
var gateInitialized = false;
// Only accept the configured same-origin game frame, never unrelated messages.
window.addEventListener("message", function (event) {
    var slot = el("game-slot"), frame = slot.querySelector("iframe");
    if (!frame || !slot.getAttribute("data-game-src") || event.source !== frame.contentWindow || event.origin !== window.origin) return;
    if (!event.data || typeof event.data !== "object") return;
    if (event.data.type === "orzim-game-continue") {
        if (typeof window.continueFromGame === "function") window.continueFromGame();
    }
    if (event.data.type === "orzim-game-completed" && event.data.completed === true) {
        if (!scormGameCompleted) saveGameCompletion();
    }
});
function refreshGameGate() {
    var open = scormGameCompleted || scormCompletionSaved;
    var wasLocked = document.body.classList.contains("game-locked");
    document.body.classList.toggle("game-locked", !open);
    el("quiz").hidden = !open;
    el("game-gate-locked").hidden = open;
    el("game-gate-open").hidden = !open;
    var quizNav = el("quiz-nav-link");
    quizNav.href = open ? "#quiz" : "#game-unlock-notice";
    quizNav.setAttribute("aria-label", open ? "טופס" : "טופס – נעול עד להשלמת המשחק");
    if (open && wasLocked) {
        el("game-gate-open").classList.add("gate-reveal");
        el("gate-status").textContent = "האתגר נפתח!";
        if (gateInitialized) {
            playQuizSound("unlock");
            playMicroAnimation(el("game-gate-open").querySelector(".gate-art"), "micro-unlock");
        }
    } else if (!open) {
        el("game-gate-open").classList.remove("gate-reveal");
        el("gate-status").textContent = "האתגר עדיין נעול.";
    }
    updateActiveNavigation();
}
el("quiz-nav-link").addEventListener("click", function(event) {
    event.preventDefault();
    var id = document.body.classList.contains("game-locked") ? "game-unlock-notice" : "quiz";
    try { history.replaceState(null, "", "#" + id); } catch (error) {}
    el(id).scrollIntoView({behavior: document.body.classList.contains("motion-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block:"start"});
    if (event.detail === 0) {
        var target = id === "quiz" ? el("quiz-title") : el(id);
        target.setAttribute("tabindex", "-1");
        target.focus({preventScroll: true});
    }
});
refreshGameGate();
gateInitialized = true;
