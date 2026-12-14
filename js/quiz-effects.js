// Short quiz effects and loading feedback. | אפקטים קצרים בשאלון וחיווי טעינה.
// Track only answer-check clicks, including keyboard activation.
var quizClickPoint = null, quizCursorTimer = 0;
document.addEventListener("click", function(event) {
    var check = event.target.closest('button[id^="check-"]');
    if (!check) return;
    var rect = check.getBoundingClientRect();
    quizClickPoint = {x: event.detail ? event.clientX : rect.left + rect.width / 2,
                      y: event.detail ? event.clientY : rect.top + rect.height / 2};
}, true);
function showQuizCursorFeedback(kind) {
    clearTimeout(quizCursorTimer);
    document.body.classList.remove("quiz-cursor-correct", "quiz-cursor-wrong");
    document.body.classList.add("quiz-cursor-" + kind);
    quizCursorTimer = setTimeout(function () {
        document.body.classList.remove("quiz-cursor-correct", "quiz-cursor-wrong");
    }, 650);
}
function quizCursorBurst(number) {
    showQuizCursorFeedback("correct");
    var point = quizClickPoint;
    quizClickPoint = null;
    if (document.body.classList.contains("motion-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!point) {
        var rect = document.getElementById("check-" + number).getBoundingClientRect();
        point = {x:rect.left + rect.width/2, y:rect.top + rect.height/2};
    }
    var colors = ["#efb72c", "#07998e", "#80b936", "#f7a34c", "#8a66b5"];
    for (var i=0; i<14; i++) {
        var piece = document.createElement("span");
        piece.className = "quiz-click-confetti";
        piece.setAttribute("aria-hidden", "true");
        piece.style.left = point.x + "px";
        piece.style.top = point.y + "px";
        piece.style.background = colors[i % colors.length];
        var angle = i * Math.PI * 2 / 14, distance = 40 + (i % 4) * 12;
        piece.style.setProperty("--dx", Math.round(Math.cos(angle)*distance) + "px");
        piece.style.setProperty("--dy", Math.round(Math.sin(angle)*distance + 16) + "px");
        piece.style.setProperty("--spin", (i%2 ? -1 : 1) * (90 + i*12) + "deg");
        document.body.appendChild(piece);
        piece.addEventListener("animationend", function(){this.remove();}, {once:true});
        setTimeout(function(p){p.remove();}, 900, piece);
    }
}
var standardCursorToggle = document.getElementById("a11y-standard-cursor");
standardCursorToggle.addEventListener("click", function(){
    var standard = document.body.classList.toggle("standard-cursor");
    standardCursorToggle.setAttribute("aria-pressed", String(standard));
    standardCursorToggle.textContent = standard ? "שימוש בסמן הכריך" : "שימוש בסמן עכבר רגיל";
});
// Show the waiting cursor only while the actual video is buffering.
var cursorVideo = document.getElementById("smart-bite-video");
if (cursorVideo) {
    cursorVideo.addEventListener("waiting", function(){ if (!cursorVideo.paused) cursorVideo.classList.add("cursor-wait"); });
    ["playing","pause","ended","error","canplay"].forEach(function(name){cursorVideo.addEventListener(name,function(){cursorVideo.classList.remove("cursor-wait");});});
}
