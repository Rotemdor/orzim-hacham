// Lesson video and accessible player controls. | סרטון הלמידה וכפתורי נגן נגישים.
// Lesson lunchbox animation and activity-driven accessible video controls.
var lessonTrigger = el("lesson-play-trigger");
var lessonVideo = el("smart-bite-video"), lessonMedia = el("lesson-media");
function noMotion() { return document.body.classList.contains("motion-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
(function () {
    var shell = el("lesson-player-shell"), toolbar = el("lesson-controls");
    var toggle = el("lesson-toggle"), seek = el("lesson-seek"), time = el("lesson-time");
    var mute = el("lesson-mute"), volume = el("lesson-volume"), captions = el("lesson-captions");
    var speed = el("lesson-speed"), fullscreen = el("lesson-fullscreen");
    var timer, keyboard = false, touching = window.matchMedia("(hover: none)").matches;
    var opening = false, lastX = null, lastY = null;
    var endingTimer, returningTimer;
    function keyboardOnControls() { return keyboard && shell.contains(document.activeElement); }
    function hideControls() {
        clearTimeout(timer);
        if (!touching && !keyboardOnControls()) {
            shell.classList.remove("controls-visible");
            positionCaptions(false);
        }
    }
    function showControls() {
        if (lessonMedia.hidden) return;
        shell.classList.add("controls-visible");
        positionCaptions(true);
        clearTimeout(timer);
        if (!touching) timer = setTimeout(hideControls, 1800);
    }
    function stamp(seconds) {
        seconds = Math.floor(Number.isFinite(seconds) ? seconds : 0);
        var m = Math.floor(seconds / 60), sec = seconds % 60;
        return m + ":" + (sec < 10 ? "0" : "") + sec;
    }
    function updateTime() {
        var duration = lessonVideo.duration;
        seek.disabled = !Number.isFinite(duration) || duration <= 0;
        seek.max = seek.disabled ? 0 : duration;
        seek.value = lessonVideo.currentTime || 0;
        seek.style.setProperty("--range-progress", (seek.disabled ? 0 : 100 * lessonVideo.currentTime / duration) + "%");
        time.textContent = stamp(lessonVideo.currentTime) + " / " + stamp(duration);
        seek.setAttribute("aria-valuetext", stamp(lessonVideo.currentTime) + " מתוך " + stamp(duration));
    }
    function updatePlay() {
        toggle.innerHTML = lessonVideo.paused ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 4l13 8-13 8z"/></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/></svg>';
        toggle.setAttribute("aria-label", lessonVideo.paused ? "הפעלת הסרטון" : "השהיית הסרטון");
    }
    function updateVolume() {
        var muted = lessonVideo.muted || lessonVideo.volume === 0;
        mute.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>' + (muted ? '<path d="m16 9 5 6m0-6-5 6"/>' : '<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>') + '</svg>';
        mute.setAttribute("aria-pressed", String(lessonVideo.muted || lessonVideo.volume === 0));
        mute.setAttribute("aria-label", lessonVideo.muted || lessonVideo.volume === 0 ? "הפעלת שמע" : "השתקת הסרטון");
        volume.value = lessonVideo.muted ? 0 : lessonVideo.volume;
        volume.style.setProperty("--range-progress", (Number(volume.value) * 100) + "%");
    }
    var track = lessonVideo.querySelector("track");
    var cueLines = new Map();
    function positionCaptions(controlsVisible) {
        if (!track || !track.track.cues) return;
        for (var i = 0; i < track.track.cues.length; i++) {
            var cue = track.track.cues[i];
            if (!cueLines.has(cue)) cueLines.set(cue, cue.line);
            var original = cueLines.get(cue);
            if (original === "auto" && cue.snapToLines) cue.line = controlsVisible ? (window.innerWidth < 768 ? -4 : -3) : original;
        }
    }
    function updateCaptions() { captions.setAttribute("aria-pressed", String(!!track && track.track.mode === "showing")); }
    function playVideo() { lessonVideo.play().catch(function () { showControls(); }); }
    function togglePlayback() { if (lessonVideo.paused) playVideo(); else lessonVideo.pause(); }
    function resetBox() {
        clearTimeout(timer);
        clearTimeout(endingTimer);
        clearTimeout(returningTimer);
        opening = false;
        lessonMedia.classList.remove("media-appearing", "media-disappearing");
        lessonTrigger.classList.remove("box-opening", "box-half", "box-full", "box-fading");
        lessonTrigger.removeAttribute("aria-disabled");
        lessonTrigger.setAttribute("aria-expanded", "false");
        var restoreFocus = shell.contains(document.activeElement);
        lessonMedia.hidden = true;
        if (!noMotion()) lessonTrigger.classList.add("box-returning");
        lessonTrigger.hidden = false;
        if (!noMotion()) returningTimer = setTimeout(function () { lessonTrigger.classList.remove("box-returning"); }, 1700);
        shell.classList.remove("controls-visible");
        positionCaptions(false);
        lastX = lastY = null;
        lessonVideo.currentTime = 0;
        if (restoreFocus) lessonTrigger.focus({preventScroll:true});
    }
    function reveal() {
        lessonTrigger.hidden = true;
        lessonTrigger.setAttribute("aria-expanded", "true");
        lessonMedia.hidden = false;
        el("lesson-transcript").hidden = false;
        if (!noMotion()) lessonMedia.classList.add("media-appearing");
        lessonVideo.currentTime = 0;
        shell.classList.remove("controls-visible");
        lastX = lastY = null;
        if (keyboard) { lessonVideo.focus({preventScroll:true}); showControls(); }
        if (touching) showControls();
        playVideo();
    }
    lessonTrigger.addEventListener("click", function () {
        if (opening) return;
        opening = true;
        clearTimeout(returningTimer);
        lessonTrigger.classList.remove("box-returning");
        lessonTrigger.setAttribute("aria-disabled", "true");
        if (noMotion()) { reveal(); return; }
        lessonTrigger.classList.add("box-opening", "box-half");
        setTimeout(function () {
            if (noMotion()) { reveal(); return; }
            lessonTrigger.classList.remove("box-half");
            lessonTrigger.classList.add("box-full");
            setTimeout(function () {
                if (noMotion()) { reveal(); return; }
                lessonTrigger.classList.add("box-fading");
                setTimeout(reveal, 650);
            }, 750);
        }, 650);
    });
    document.addEventListener("keydown", function () { keyboard = true; if (shell.contains(document.activeElement)) showControls(); });
    document.addEventListener("pointerdown", function (event) { keyboard = false; if (event.pointerType === "touch") touching = true; });
    shell.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
        if (event.clientX === lastX && event.clientY === lastY) return;
        touching = false;
        keyboard = false;
        lastX = event.clientX; lastY = event.clientY;
        showControls();
    });
    shell.addEventListener("pointerleave", function () { lastX = lastY = null; hideControls(); });
    shell.addEventListener("focusin", function () { if (keyboard) showControls(); });
    shell.addEventListener("focusout", function () { setTimeout(function () { if (!shell.contains(document.activeElement)) hideControls(); }, 0); });
    lessonVideo.addEventListener("click", function () { if (touching) showControls(); togglePlayback(); });
    lessonVideo.addEventListener("keydown", function (event) { if (event.key === " " || event.key === "Enter") { event.preventDefault(); togglePlayback(); showControls(); } });
    toggle.addEventListener("click", togglePlayback);
    seek.addEventListener("input", function () { lessonVideo.currentTime = Number(seek.value); updateTime(); });
    mute.addEventListener("click", function () { lessonVideo.muted = !lessonVideo.muted; if (!lessonVideo.muted && lessonVideo.volume === 0) lessonVideo.volume = 1; });
    volume.addEventListener("input", function () { lessonVideo.volume = Number(volume.value); lessonVideo.muted = false; });
    if (track) { captions.addEventListener("click", function () { track.track.mode = track.track.mode === "showing" ? "hidden" : "showing"; updateCaptions(); }); track.addEventListener("load", function () { updateCaptions(); positionCaptions(shell.classList.contains("controls-visible")); }); }
    else captions.hidden = true;
    speed.addEventListener("change", function () { lessonVideo.playbackRate = Number(speed.value); });
    fullscreen.addEventListener("click", function () {
        if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
        else if (shell.requestFullscreen) { shell.requestFullscreen().catch(function () { if (lessonVideo.webkitEnterFullscreen) lessonVideo.webkitEnterFullscreen(); }); }
        else if (lessonVideo.webkitEnterFullscreen) lessonVideo.webkitEnterFullscreen();
    });
    if (!shell.requestFullscreen && !lessonVideo.webkitEnterFullscreen) fullscreen.hidden = true;
    document.addEventListener("fullscreenchange", function () { fullscreen.setAttribute("aria-label", document.fullscreenElement ? "יציאה ממסך מלא" : "מסך מלא"); });
    lessonVideo.addEventListener("webkitbeginfullscreen", function () { lessonVideo.controls = true; });
    lessonVideo.addEventListener("webkitendfullscreen", function () { lessonVideo.controls = false; });
    lessonVideo.addEventListener("loadedmetadata", updateTime);
    lessonVideo.addEventListener("durationchange", updateTime);
    lessonVideo.addEventListener("timeupdate", updateTime);
    function cancelReturn() {
        clearTimeout(endingTimer);
        clearTimeout(returningTimer);
        lessonMedia.classList.remove("media-disappearing");
    }
    lessonVideo.addEventListener("play", function () { cancelReturn(); updatePlay(); });
    lessonVideo.addEventListener("seeking", function () { if (!lessonVideo.ended && !lessonMedia.hidden) cancelReturn(); });
    lessonVideo.addEventListener("pause", updatePlay);
    lessonVideo.addEventListener("volumechange", updateVolume);
    lessonVideo.addEventListener("ended", function () {
        if (document.fullscreenElement === shell) document.exitFullscreen().catch(function () {});
        if (lessonVideo.webkitDisplayingFullscreen && lessonVideo.webkitExitFullscreen) lessonVideo.webkitExitFullscreen();
        clearTimeout(endingTimer);
        endingTimer = setTimeout(function () {
            if (!lessonVideo.ended) return;
            if (noMotion()) { resetBox(); return; }
            lessonMedia.classList.remove("media-appearing");
            lessonMedia.classList.add("media-disappearing");
            returningTimer = setTimeout(resetBox, 750);
        }, 1000);
    });
    // Replace native controls only after custom controls have been initialized.
    toolbar.hidden = false;
    lessonVideo.controls = false;
    updateTime(); updatePlay(); updateVolume(); updateCaptions();
})();
// Start the animation when the section is centered.
// Wait until the learner reaches the section.
(function () {
    var stepSections = document.querySelectorAll(".learning-step");
    if (noMotion()) return;

    var markers = [];
    for (var i = 0; i < stepSections.length; i++) {
        var section = stepSections[i];
        var marker = document.createElement("span");
        marker.setAttribute("aria-hidden", "true");
        marker.style.cssText = "position:absolute;top:50%;left:0;width:2px;height:2px;opacity:0;pointer-events:none;";
        section.appendChild(marker);
        section.classList.add("wave-ready");
        markers.push({ section: section, marker: marker, started: false });
    }

    function startSection(item) {
        if (item.started) return;
        item.started = true;
        item.section.classList.add("wave-enter");
        if (stepObserver) stepObserver.unobserve(item.marker);
    }

    var stepObserver = null;
    if ("IntersectionObserver" in window) {
        // Use a narrow area at the center to start the animation.
        var centerMargin = Math.round(window.innerHeight * 0.42);
        stepObserver = new IntersectionObserver(function (entries) {
            for (var j = 0; j < entries.length; j++) {
                if (!entries[j].isIntersecting) continue;
                for (var k = 0; k < markers.length; k++) {
                    if (markers[k].marker === entries[j].target) {
                        startSection(markers[k]);
                        break;
                    }
                }
            }
        }, {
            rootMargin: "-" + centerMargin + "px 0px -" + centerMargin + "px 0px",
            threshold: 0
        });
        for (var m = 0; m < markers.length; m++) stepObserver.observe(markers[m].marker);
    } else {
        // Fallback: check the section center while scrolling.
        function checkStepCenters() {
            var center = window.innerHeight / 2;
            for (var n = 0; n < markers.length; n++) {
                if (markers[n].started) continue;
                var rect = markers[n].marker.getBoundingClientRect();
                if (rect.top <= center + 12 && rect.bottom >= center - 12) startSection(markers[n]);
            }
        }
        window.addEventListener("scroll", checkStepCenters, { passive: true });
        window.addEventListener("resize", checkStepCenters);
        checkStepCenters();
    }
})();
