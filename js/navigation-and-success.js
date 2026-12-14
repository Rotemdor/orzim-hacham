// Page navigation and final celebration. | ניווט באתר וחגיגת הסיום.
// Short celebration without flashes or LMS reports.
// Set this path to the supplied film once it is available. Empty = skip film.
var victoryFilmSource = "videos/site-victoryfilmsource.mp4";
var victoryTimer, victoryWatchdog, victoryRunning = false;
var victoryOverlay=el("victory-overlay"), victoryBackdrop=el("victory-backdrop"), victoryVideo=el("victory-video"), victorySound=el("victory-sound");
victoryVideo.preload = "metadata";
victoryVideo.src = victoryFilmSource;
var victoryFadeFrame = 0;
var victorySoundFadeFrame = 0;
function fadeOutVictorySound() {
    cancelAnimationFrame(victorySoundFadeFrame);
    var startedAt = performance.now();
    var startVolume = victorySound.volume;
    function updateSoundFade() {
        var progress = Math.min(1, (performance.now() - startedAt) / 380);
        victorySound.volume = startVolume * (1 - progress);
        if (progress < 1) {
            victorySoundFadeFrame = requestAnimationFrame(updateSoundFade);
        } else {
            victorySound.pause();
            victorySound.currentTime = 0;
            victorySound.volume = 1;
            victorySoundFadeFrame = 0;
        }
    }
    victorySoundFadeFrame = requestAnimationFrame(updateSoundFade);
}
function stopConfetti() {
    var layer = el("victory-confetti");
    if (layer) layer.innerHTML = "";
}
/* Final celebration without confetti. */
// Keep the title and question together within the available viewport.
function positionQuizSection() {
    cancelSnap();
    var section = el("quiz");
    window.scrollTo({top: Math.max(0, window.scrollY + section.getBoundingClientRect().top), behavior: "instant"});
}
function positionSuccessCard() {
    positionQuizSection();
}
function showSuccessCard() {
    var screen = el("quiz-success");
    clearTimeout(victoryTimer);
    clearTimeout(victoryWatchdog);
    cancelAnimationFrame(victoryFadeFrame);
    cancelAnimationFrame(victorySoundFadeFrame);
    victoryFadeFrame = 0;
    victorySoundFadeFrame = 0;
    victorySound.volume = 1;
    victoryRunning = false;
    victoryVideo.pause();
    victoryVideo.style.opacity = "";
    victoryBackdrop.style.opacity = "";
    victorySound.pause();
    // Unlock scrolling and position the result while the overlay still covers the page.
    document.body.classList.remove("victory-active");
    positionSuccessCard();
    victoryOverlay.hidden = true;
    victoryOverlay.style.opacity = "";
    victoryOverlay.classList.remove("victory-video-mode", "victory-fadeout");
    // The result has already been positioned under the film.
    screen.classList.remove("success-floating");
    if (!noMotion()) {
        void screen.offsetWidth;
        screen.classList.add("success-floating");
    }
    screen.querySelector("h3").focus({ preventScroll: true });
}
function revealVictoryVideo() {
    if (!victoryRunning) return;
    victoryOverlay.classList.remove("victory-fadeout");
    victoryOverlay.classList.add("victory-video-mode");
    victoryVideo.style.opacity = "0";
    requestAnimationFrame(function () {
        if (victoryRunning) victoryVideo.style.opacity = "1";
    });
}
function playVictoryVideo() {
    victoryVideo.currentTime = 0;
    victoryVideo.muted = false;
    var attempt = victoryVideo.play();
    if (attempt && typeof attempt.then === "function") {
        attempt.then(revealVictoryVideo).catch(function () {
            if (!victoryRunning) return;
            // Play the video muted if audio is blocked.
            victoryVideo.muted = true;
            var fallback = victoryVideo.play();
            if (fallback && typeof fallback.then === "function") fallback.then(revealVictoryVideo).catch(showSuccessCard);
            else revealVictoryVideo();
        });
    } else {
        revealVictoryVideo();
    }
}
function celebrateSuccess(prepareSuccess) {
    if (victoryRunning) return;
    el("quiz-success").classList.remove("success-floating");
    cancelSnap();
    if (noMotion()) {
        if (prepareSuccess) prepareSuccess();
        showSuccessCard();
        return;
    }
    victoryRunning = true;
    victoryOverlay.style.opacity = "1";
    el("quiz-success").classList.remove("celebrating");
    victoryOverlay.classList.remove("victory-video-mode", "victory-fadeout");
    // An opaque layer is visible before any question or scroll position changes.
    victoryVideo.style.opacity = "0";
    victoryBackdrop.style.opacity = "1";
    victoryOverlay.hidden = false;
    document.body.classList.add("victory-active");
    if (prepareSuccess) prepareSuccess();
    positionSuccessCard();
    el("smart-bite-video").pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    victorySound.volume = 1;
    victorySound.currentTime = 0;
    victorySound.play().catch(function () {});
    victoryOverlay.focus({ preventScroll: true });
    victoryTimer = setTimeout(function () {
        if (!victoryRunning) return;
        if (!victoryFilmSource) {
            victorySound.pause();
            victorySound.currentTime = 0;
            showSuccessCard();
            return;
        }
        fadeOutVictorySound();
        playVictoryVideo();
        victoryWatchdog = setTimeout(function () {
            if (victoryRunning && victoryVideo.readyState < 2) showSuccessCard();
        }, 15000);
    }, 120);
}
victoryVideo.addEventListener("ended", function () {
    if (!victoryRunning) return;
    if (noMotion()) { showSuccessCard(); return; }
    clearTimeout(victoryWatchdog);
    clearTimeout(victoryTimer);
    // Position the completed screen under the opaque final frame before fading.
    positionSuccessCard();
    victoryOverlay.classList.add("victory-fadeout");
    victoryTimer = setTimeout(showSuccessCard, 1450);
});
victoryVideo.addEventListener("error",function(){if(victoryRunning)showSuccessCard();});
victoryOverlay.addEventListener("keydown",function(e){if(e.key==="Escape")showSuccessCard();if(e.key==="Tab"){e.preventDefault();victoryOverlay.focus({preventScroll:true});}});
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",function(e){if(e.matches&&victoryRunning)showSuccessCard();});

// Smooth scrolling between learning sections.
var snapTimer = null;
var wheelSession = null;
var touchSessionStart = null;
var touchSessionTarget = null;
var touchSessionPending = false;
var snapAnimationFrame = 0;
var snapAnimationActive = false;
var savedRootScrollBehavior = "";
var savedBodyScrollBehavior = "";
var snapScreenIds = ["start", "lesson-intro", "roadmap", "step-home", "step-two", "step-three", "game-invite"];

function sectionTop(section) {
    return Math.max(0, window.scrollY + section.getBoundingClientRect().top);
}

function stopSnapAnimation() {
    if (snapAnimationFrame) cancelAnimationFrame(snapAnimationFrame);
    snapAnimationFrame = 0;
    if (snapAnimationActive) {
        document.documentElement.style.scrollBehavior = savedRootScrollBehavior;
        document.body.style.scrollBehavior = savedBodyScrollBehavior;
    }
    snapAnimationActive = false;
}

function cancelSnap() {
    clearTimeout(snapTimer);
    snapTimer = null;
    wheelSession = null;
    touchSessionStart = null;
    touchSessionTarget = null;
    touchSessionPending = false;
    stopSnapAnimation();
}

function smoothScrollTo(target, requestedDuration) {
    stopSnapAnimation();
    var startY = window.scrollY;
    var distance = target - startY;
    if (Math.abs(distance) < 2) return;

    if (noMotion()) {
        window.scrollTo(0, target);
        return;
    }

    savedRootScrollBehavior = document.documentElement.style.scrollBehavior;
    savedBodyScrollBehavior = document.body.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    document.body.style.scrollBehavior = "auto";
    snapAnimationActive = true;

    // Longer travel gets a little more time; the curve eases in and out without a sudden stop.
    var duration = requestedDuration || Math.max(680, Math.min(1050, 620 + Math.abs(distance) * 0.27));
    var startedAt = performance.now();

    function animate(now) {
        if (!snapAnimationActive) return;
        var progress = Math.min(1, (now - startedAt) / duration);
        var eased = 0.5 - Math.cos(Math.PI * progress) / 2;
        window.scrollTo(0, startY + distance * eased);

        if (progress < 1) {
            snapAnimationFrame = requestAnimationFrame(animate);
        } else {
            snapAnimationFrame = 0;
            snapAnimationActive = false;
            document.documentElement.style.scrollBehavior = savedRootScrollBehavior;
            document.body.style.scrollBehavior = savedBodyScrollBehavior;
        }
    }

    snapAnimationFrame = requestAnimationFrame(animate);
}

function getSnapSections() {
    var sections = [];
    for (var i = 0; i < snapScreenIds.length; i++) {
        var section = document.getElementById(snapScreenIds[i]);
        if (!section || section.hidden || section.offsetHeight === 0) continue;
        sections.push({ element: section, top: sectionTop(section) });
    }
    sections.sort(function (a, b) { return a.top - b.top; });
    return sections;
}

function inFreeScrollArea(target) {
    if (target && target.closest && target.closest(
        "#game, #quiz, #a11y-tools, .lesson-video details, #lesson-player-shell, #victory-overlay, input, textarea, select, [contenteditable='true'], .order-controls"
    )) return true;

    var center = window.scrollY + window.innerHeight / 2;
    var freeIds = ["game", "quiz"];
    for (var i = 0; i < freeIds.length; i++) {
        var section = document.getElementById(freeIds[i]);
        if (!section) continue;
        var top = sectionTop(section);
        var bottom = top + section.offsetHeight;
        if (center >= top && center <= bottom) return true;
    }
    return false;
}

function findCurrentInterval(currentY, sections) {
    if (currentY <= sections[0].top) return { index: 0, progress: 0 };

    for (var i = 0; i < sections.length - 1; i++) {
        var currentTop = sections[i].top;
        var nextTop = sections[i + 1].top;
        if (currentY < nextTop) {
            var progress = (currentY - currentTop) / Math.max(1, nextTop - currentTop);
            return { index: i, progress: Math.max(0, Math.min(1, progress)) };
        }
    }
    return { index: sections.length - 1, progress: 0 };
}

function finishScrollGesture(startY, direction, gestureTarget) {
    clearTimeout(snapTimer);
    snapTimer = null;
    if (startY === null || noMotion() || victoryRunning || inFreeScrollArea(gestureTarget || document.activeElement)) return;

    var currentY = window.scrollY;
    var travel = currentY - startY;
    if (Math.abs(travel) < 75) return;

    var movementDirection = travel > 0 ? 1 : -1;
    if (!movementDirection) movementDirection = direction || 1;

    var sections = getSnapSections();
    if (sections.length < 2) return;

    var interval = findCurrentInterval(currentY, sections);
    var targetTop = null;

    if (movementDirection > 0) {
        // Scroll down to the next section when close enough.
        if (interval.index < sections.length - 1 && interval.progress >= 0.30) {
            targetTop = sections[interval.index + 1].top;
        }
    } else {
        // Scroll up to the nearest full section.
        if (interval.index < sections.length - 1) {
            targetTop = interval.progress <= 0.70
                ? sections[interval.index].top
                : sections[interval.index + 1].top;
        } else {
            targetTop = sections[interval.index].top;
        }
    }

    if (targetTop !== null && Math.abs(targetTop - currentY) > 48) {
        smoothScrollTo(targetTop);
    }
}

function scheduleWheelSnap() {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
        if (!wheelSession) return;
        var session = wheelSession;
        wheelSession = null;
        finishScrollGesture(session.startY, session.direction, session.target);
    }, 240);
}

window.addEventListener("wheel", function (event) {
    var target = event.target;

    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY || noMotion() || victoryRunning) {
        clearTimeout(snapTimer);
        snapTimer = null;
        wheelSession = null;
        if (snapAnimationActive) stopSnapAnimation();
        return;
    }

    if (inFreeScrollArea(target)) {
        clearTimeout(snapTimer);
        snapTimer = null;
        wheelSession = null;
        if (snapAnimationActive) stopSnapAnimation();
        return;
    }

    // Ignore small touchpad movements during scrolling.
    if (snapAnimationActive && Math.abs(event.deltaY) < 18) {
        event.preventDefault();
        return;
    }
    if (snapAnimationActive) stopSnapAnimation();

    if (!wheelSession) {
        wheelSession = { startY: window.scrollY, direction: event.deltaY > 0 ? 1 : -1, target: target };
    } else {
        wheelSession.direction = event.deltaY > 0 ? 1 : -1;
        wheelSession.target = target;
    }
    scheduleWheelSnap();
}, { passive: false });

window.addEventListener("touchstart", function (event) {
    stopSnapAnimation();
    clearTimeout(snapTimer);
    snapTimer = null;
    wheelSession = null;
    touchSessionStart = window.scrollY;
    touchSessionTarget = event.target;
    touchSessionPending = false;
}, { passive: true });

function scheduleTouchSnap() {
    if (touchSessionStart === null) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(function () {
        var startY = touchSessionStart;
        var startTarget = touchSessionTarget;
        touchSessionStart = null;
        touchSessionTarget = null;
        touchSessionPending = false;
        finishScrollGesture(startY, window.scrollY >= startY ? 1 : -1, startTarget);
    }, 300);
}

window.addEventListener("touchend", function () {
    touchSessionPending = true;
    scheduleTouchSnap();
}, { passive: true });

window.addEventListener("touchcancel", function () {
    touchSessionStart = null;
    touchSessionTarget = null;
    touchSessionPending = false;
    clearTimeout(snapTimer);
}, { passive: true });

window.addEventListener("scroll", function () {
    // Wait until touch scrolling stops.
    if (touchSessionPending) scheduleTouchSnap();
}, { passive: true });

window.addEventListener("keydown", function () {
    clearTimeout(snapTimer);
    snapTimer = null;
    wheelSession = null;
    touchSessionStart = null;
    touchSessionTarget = null;
    touchSessionPending = false;
    stopSnapAnimation();
});

var screenLinkIds = snapScreenIds.concat(["game"]);
function scrollToScreen(id, keyboard) {
    var target = document.getElementById(id);
    if (!target) return;
    cancelSnap();
    try { history.replaceState(null, "", "#" + id); } catch (error) {}
    var top = sectionTop(target);
    if (target.classList.contains("learning-step")) {
        var layout = target.querySelector(".detail-layout");
        var bounds = layout.getBoundingClientRect();
        var available = window.innerHeight;
        if (bounds.height <= available - 24) {
            var centered = window.scrollY + bounds.top + bounds.height / 2 - available / 2;
            top = Math.max(0, Math.min(top + Math.max(0, target.offsetHeight - available), Math.max(top, centered)));
        }
    }
    smoothScrollTo(top, 760);
    if (keyboard) {
        var heading = target.querySelector("h1, h2, h3") || target;
        heading.setAttribute("tabindex", "-1");
        heading.focus({preventScroll: true});
    }
}

document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    if (screenLinkIds.indexOf(id) === -1 && !(id === "quiz" && link.closest("#game-gate-open"))) return;
    link.addEventListener("click", function (event) {
        event.preventDefault();
        if (id === "game" && typeof window.enterGameWithTransition === "function") {
            window.enterGameWithTransition();
        } else if (id === "quiz" && link.closest("#game-gate-open") && typeof window.enterQuizWithTransition === "function") {
            window.enterQuizWithTransition(link);
        } else scrollToScreen(id, event.detail === 0);
    });
});
