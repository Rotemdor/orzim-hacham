// Opening background video. | שליטה בסרטון הרקע של מסך הפתיחה.
// Respect reduced-motion preferences and allow the background to be paused.
const heroBackgroundVideo = document.getElementById("hero-background-video");
const heroCharacterPoster = document.getElementById("hero-character-poster");
const heroMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
heroBackgroundVideo.muted = true;
heroBackgroundVideo.addEventListener("playing", function () {
    heroBackgroundVideo.classList.add("is-visible");
    heroCharacterPoster.classList.add("is-hidden");
});
function playHeroBackground() {
    if (!document.body.classList.contains("motion-paused")) heroBackgroundVideo.play().catch(function () {});
}
const heroSupportsAlpha = heroBackgroundVideo.canPlayType('video/webm; codecs="vp9"') !== "" && !(/^((?!chrome|android).)*safari/i.test(navigator.userAgent));
heroBackgroundVideo.addEventListener("error", function () {
    heroBackgroundVideo.classList.remove("is-visible");
    heroCharacterPoster.classList.remove("is-hidden");
});
heroMotionPreference.addEventListener("change", function () {
    if (heroMotionPreference.matches) heroBackgroundVideo.pause();
    else if (heroSupportsAlpha) playHeroBackground();
});
if (heroSupportsAlpha && !heroMotionPreference.matches) {
    heroBackgroundVideo.autoplay = true;
    playHeroBackground();
}
