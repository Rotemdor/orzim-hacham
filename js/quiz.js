// Smart lunch quiz: answers and feedback | שאלון אורזים חכם: תשובות ומשובים

// Current learning step, separate from the score. | מצב הלמידה בנפרד מהניקוד
var currentQuizQuestion = 0;
var quizFinished = false;
function updateLearningProgress() {
    updateActiveNavigation();
}

// Get an element by its ID. | קבלת רכיב לפי המזהה שלו
function el(id) {
    return document.getElementById(id);
}

var orderList = el("order-list");
var orderChanged = false;

// Short original audio cues for quiz interaction, independent of the score. | צלילי משוב קצרים ללא השפעה על הציון
var quizSounds = {"select": "audio/site-select.wav", "correct": "audio/site-correct.wav", "wrong": "audio/site-wrong.wav", "partial": "audio/site-partial.wav", "missing": "audio/site-missing.wav", "unlock": "audio/site-unlock.wav"};
var quizAudio = new Audio();
quizAudio.volume = 0.95;
var quizSoundEnabled = true;
function playQuizSound(kind) {
    if (!quizSoundEnabled || !quizSounds[kind]) return;
    quizAudio.pause();
    quizAudio.src = quizSounds[kind];
    quizAudio.play().catch(function () {});
}

// Replay a short interaction animation without changing the layout or score. | הפעלת אנימציה קצרה בלי לשנות פריסה או ניקוד
function quizMotionAllowed() {
    return !document.body.classList.contains("motion-paused") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function playMicroAnimation(element, name) {
    if (!element || !quizMotionAllowed()) return;
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
    element.addEventListener("animationend", function finish(event) {
        if (event.target !== element) return;
        element.classList.remove(name);
        element.removeEventListener("animationend", finish);
    });
}

// Original educational illustrations; the existing text remains the accessible feedback. | איורי משוב וטקסט נגיש
var feedbackIllustrations = {
    "fruit-correct": "images/site-fruit-correct.webp",
    "fruit-wrong": "images/site-fruit-wrong.webp",
    "habits-correct": "images/site-habits-correct.webp",
    "habits-wrong": "images/site-habits-wrong.webp",
    "habits-partial": "images/site-habits-partial.webp",
    "order-correct": "images/site-order-correct.webp",
    "order-wrong": "images/site-order-wrong.webp",
    "pack-correct": "images/site-pack-correct.webp",
    "pack-bag": "images/site-habits-wrong.webp",
    "pack-wrap": "images/site-pack-wrap.webp",
    "missing": "images/site-missing.webp"
};
function feedbackIllustration(number, type) {
    if (type == "missing") return feedbackIllustrations.missing;
    if (number == 1) return feedbackIllustrations[type == "correct" ? "fruit-correct" : "fruit-wrong"];
    if (number == 2) return feedbackIllustrations["habits-" + type];
    if (number == 3) return feedbackIllustrations[type == "correct" ? "order-correct" : "order-wrong"];
    if (number == 4) {
        if (type == "correct") return feedbackIllustrations["pack-correct"];
        return feedbackIllustrations[el("q4").value == "a" ? "pack-bag" : "pack-wrap"];
    }
    return "";
}

// Show feedback. | הצגת משוב
function feedback(number, message, type) {
    var box = el("feedback-" + number);
    box.textContent = "";
    box.setAttribute("data-kind", type);
    if (message) {
        var artwork = feedbackIllustration(number, type);
        if (artwork) {
            var illustration = document.createElement("img");
            illustration.className = "feedback-illustration";
            illustration.src = artwork;
            illustration.alt = "";
            illustration.setAttribute("aria-hidden", "true");
            illustration.width = 60;
            illustration.height = 60;
            box.appendChild(illustration);
        }
        var feedbackText = document.createElement("span");
        feedbackText.className = "feedback-copy";
        feedbackText.textContent = message;
        box.appendChild(feedbackText);
    }
    if (type) {
        playQuizSound(type);
        playMicroAnimation(box, "micro-feedback");
        if (type == "wrong") {
            var wrongOptions = el("question-" + number).querySelectorAll(".answer-wrong");
            for (var w = 0; w < wrongOptions.length; w++) playMicroAnimation(wrongOptions[w], "micro-try-again");
            if (!wrongOptions.length) playMicroAnimation(box, "micro-try-again");
        }
    }
    if (type == "wrong" || type == "partial") showQuizCursorFeedback("wrong");

    // Report each answered check, including corrections and partial answers. | דיווח כל ניסיון מענה כולל תיקונים ותשובות חלקיות
    // Validation messages for missing answers are not reported. | אין לדווח על תשובה חסרה
    if (type == "correct" || type == "wrong" || type == "partial") {
        reportQuestionAttempt(number, type);
    }
}

// Clear feedback after an answer changes. | ניקוי המשוב לאחר שינוי בחירה
function clearFeedback(number) {
    var question = el("question-" + number);
    var options = question.querySelectorAll(".answer-option, .quiz-select");

    for (var i = 0; i < options.length; i++) {
        options[i].classList.remove("answer-correct", "answer-wrong");
    }

    feedback(number, "", "");
    el("check-" + number).hidden = false;
    el("next-" + number).hidden = true;
    if (number === 4) {
        el("next-4").classList.remove("finish-ready", "finish-sparkle");
        el("next-4").querySelector(".finish-label").textContent = "סיום האתגר!";
    }
}

// Correct answer. | טיפול בתשובה נכונה
function correct(number, message) {
    if (learnerName) {
        var explanation = message.replace(/^(כל הכבוד|מעולה|בדיוק)!\s*/, "");
        message = "כל הכבוד, " + learnerName + "! " + explanation;
    }
    feedback(number, message, "correct");
    // Save the final grade before the learner clicks the finish button. | שמירת הציון לפני לחיצה על סיום
    if (number === 4) finalizeScormScore();
    quizCursorBurst(number);
    el("check-" + number).hidden = true;
    el("next-" + number).hidden = false;
    if (number === 4 && !noMotion()) {
        el("next-4").classList.remove("finish-ready");
        void el("next-4").offsetWidth;
        el("next-4").classList.add("finish-ready");
    }
    el("next-" + number).focus({ preventScroll: true });
}

// Move between questions. | מעבר בין שאלות
function updateQuizSideArt(number) {
    var sources = ["images/site-illustration.webp", "images/site-illustration-2.webp", "images/site-illustration-3.webp", "images/site-illustration-4.webp", "images/site-illustration-5.webp"];
    var descriptions = ["ארבעת הילדים מכינים ארוחת עשר", "ליאן ליד קערת פירות עם תפוח ובננה", "שני ילדים ליד מגוון מצרכים במטבח", "דניאל מתבונן בכרטיסיות של פעולות ההכנה", "רוני ליד כריך, תפוח ושלוש אפשרויות אריזה"];
    var image = el("quiz-side-art-img");
    if (!image || !sources[number]) return;
    image.src = sources[number];
    image.alt = descriptions[number];
    playMicroAnimation(image, "quiz-art-enter");
}

function showQuestion(number) {
    el("quiz-welcome").hidden = true;
    el("quiz-success").hidden = true;
    currentQuizQuestion = number;
    quizFinished = false;
    updateLearningProgress();

    for (var i = 1; i <= 4; i++) {
        el("question-" + i).hidden = (i != number);
    }

    var question = el("question-" + number);
    updateQuizSideArt(number);

    playMicroAnimation(question, "micro-question");

    positionQuizSection();

    question.querySelector("h3").focus({
        preventScroll: true
    });
}

// ==================================
// Start the quiz. | התחלת השאלון ובדיקת הכיתה
// ==================================

el("start-quiz").addEventListener("click", function () {
    if (document.body.classList.contains("game-locked")) return;

    var grade = el("student-grade");
    var gradeValue = grade.value.trim();
    if (!/^(?:כיתה\s+)?(?:[דוה][׳'״"]?\s*\d{0,2}|[456](?:[א-ת]|[/-]\d{1,2})?)$/.test(gradeValue)) {
        el("intro-error").textContent = gradeValue ? "יש להזין כיתה ד׳, ה׳ או ו׳ (למשל ד׳1)." : "כדי להתחיל, יש למלא את הכיתה.";
        el("intro-error").setAttribute("data-kind", "missing");
        grade.setAttribute("aria-invalid", "true");
        playQuizSound("missing");
        grade.focus();
    } else {
        el("intro-error").textContent = "";
        el("intro-error").removeAttribute("data-kind");
        grade.removeAttribute("aria-invalid");
        saveLearnerGrade(gradeValue);
        showQuestion(1);
    }
});

if (scormScoreState.grade) el("student-grade").value = scormScoreState.grade;

el("student-grade").addEventListener("input", function () {
    el("intro-error").textContent = "";
    el("intro-error").removeAttribute("data-kind");
    this.removeAttribute("aria-invalid");
});

// ==================================
// Question 1: choose fruit. | שאלה 1: בחירת פרי
// ==================================

el("check-1").addEventListener("click", function () {

    if (el("q1b").checked) {

        el("q1b").parentElement.classList.add("answer-correct");

        correct(1,
            "כל הכבוד! כדאי לאכול את הבננה לפני שתתקלקל."
        );
    }

    else if (el("q1a").checked) {

        el("q1a").parentElement.classList.add("answer-wrong");

        feedback(1,
            "התפוח יכול לחכות. איזה פרי עלול להתקלקל קודם?",
            "wrong"
        );
    }

    else if (el("q1c").checked) {

        el("q1c").parentElement.classList.add("answer-wrong");

        feedback(1,
            "כבר יש פירות בבית. איזה מהם כדאי לאכול קודם?",
            "wrong"
        );
    }

    else {
        feedback(1,
            "יש לבחור פרי אחד.",
            "missing"
        );
    }
});

// ==================================
// Question 2: multiple choices. | שאלה 2: בחירה מרובה
// ==================================

el("check-2").addEventListener("click", function () {

    var a = el("q2a").checked;
    var b = el("q2b").checked;
    var c = el("q2c").checked;
    var d = el("q2d").checked;
    var e = el("q2e").checked;

    var choices = el("question-2").querySelectorAll('input[type="checkbox"]');

    // Mark the selected answers. | סימון התשובות שנבחרו
    for (var i = 0; i < choices.length; i++) {

        if (choices[i].checked) {

            if (choices[i].id == "q2c" || choices[i].id == "q2e") {
                choices[i].parentElement.classList.add("answer-wrong");
            }

            else {
                choices[i].parentElement.classList.add("answer-correct");
            }
        }
    }

    // No option selected. | לא נבחרה תשובה
    if (!a && !b && !c && !d && !e) {

        feedback(2,
            "יש לסמן לפחות תשובה אחת.",
            "missing"
        );
    }

    // At least one wrong answer. | לפחות תשובה אחת שגויה
    else if (c || e) {

        feedback(2,
            "כדאי לחשוב אילו פעולות יוצרות פחות בזבוז.",
            "wrong"
        );
    }

    // All correct answers. | כל התשובות נכונות
    else if (a && b && d) {

        correct(2,
            "מעולה! נמצאו כל שלושת ההרגלים."
        );
    }

    // Only some correct answers. | רק חלק מהתשובות נכונות
    else {

        feedback(2,
            "כמעט! עדיין חסרות תשובות נכונות.",
            "partial"
        );
    }
});

// ==================================
// Question 3: order the steps. | שאלה 3: סידור הצעדים
// ==================================

// Update the arrow buttons. | עדכון כפתורי החצים
function updateArrows() {

    var items = orderList.children;

    for (var i = 0; i < items.length; i++) {

        items[i].querySelector(".move-up").disabled = (i == 0);

        items[i].querySelector(".move-down").disabled =
            (i == items.length - 1);
    }
}

// Move a card. | הזזת כרטיס
function moveOrderItem(button, direction) {

    var item = button.parentElement.parentElement;
    var other;
    var previousTop = item.getBoundingClientRect().top;
    var neighbor = direction == "up" ? item.previousElementSibling : item.nextElementSibling;
    var neighborTop = neighbor ? neighbor.getBoundingClientRect().top : 0;

    if (direction == "up") {

        other = item.previousElementSibling;

        if (other != null) {
            orderList.insertBefore(item, other);
        }
    }

    else {

        other = item.nextElementSibling;

        if (other != null) {
            orderList.insertBefore(other, item);
        }
    }

    if (other != null) {

        orderChanged = true;
        playQuizSound("select");
        clearFeedback(3);
        updateArrows();
        var position = Array.prototype.indexOf.call(orderList.children, item) + 1;
        el("order-status").textContent = item.querySelector("span").textContent + " מיקום " + position + " מתוך " + orderList.children.length;
        if (quizMotionAllowed()) {
            item.style.setProperty("--micro-order-y", (previousTop - item.getBoundingClientRect().top) + "px");
            other.style.setProperty("--micro-order-y", (neighborTop - other.getBoundingClientRect().top) + "px");
            playMicroAnimation(item, "micro-reorder");
            playMicroAnimation(other, "micro-reorder");
        }

        // Keep keyboard focus. | שמירת מיקוד המקלדת
        if (button.disabled) {

            if (direction == "up") {
                item.querySelector(".move-down").focus();
            }

            else {
                item.querySelector(".move-up").focus();
            }
        }

        else {
            button.focus();
        }
    }
}

// Connect the arrow buttons. | חיבור כפתורי החצים לפעולות
var moveButtons = orderList.querySelectorAll(".move-up, .move-down");

for (var i = 0; i < moveButtons.length; i++) {

    moveButtons[i].addEventListener("click", function () {

        var direction = "down";

        if (this.classList.contains("move-up")) {
            direction = "up";
        }

        moveOrderItem(this, direction);
    });
}

updateArrows();

// Check the order of the steps. | בדיקת סדר הצעדים
el("check-3").addEventListener("click", function () {

    var items = orderList.children;

    if (!orderChanged) {

        feedback(3,
            "אפשר לשנות את הסדר בעזרת החיצים.",
            "missing"
        );
    }

    else if (
        items[0].getAttribute("data-step") == "home" &&
        items[1].getAttribute("data-step") == "amount" &&
        items[2].getAttribute("data-step") == "pack"
    ) {

        correct(3,
            "מעולה! קודם בדיקה, אחר כך תכנון ולבסוף אריזה."
        );
    }

    else {

        feedback(3,
            "כמעט! מה כדאי לעשות לפני שבוחרים את כמות האוכל?",
            "wrong"
        );
    }
});

// ==================================
// Question 4: choose packaging. | שאלה 4: בחירת אריזה
// ==================================

el("check-4").addEventListener("click", function () {

    var choice = el("q4").value;

    if (choice == "b") {

        el("q4").classList.add("answer-correct");

        correct(4,
            "בדיוק! בקופסת אוכל אפשר להשתמש שוב ושוב."
        );
    }

    else if (choice == "a" || choice == "c") {

        el("q4").classList.add("answer-wrong");

        if (choice == "a") {

            feedback(4,
                "שקית חד-פעמית נזרקת לפח. במה אפשר להשתמש שוב?",
                "wrong"
            );
        }

        else {

            feedback(4,
                "ניילון יוצר פסולת. איזו אריזה אפשר לשמור למחר?",
                "wrong"
            );
        }
    }

    else {

        feedback(4,
            "יש לבחור אריזה אחת.",
            "missing"
        );
    }
});

// ==================================
// Handle answer changes. | טיפול בשינוי תשובה
// ==================================

for (var number = 1; number <= 4; number++) {

    if (number == 3) {
        continue;
    }

    var inputs = el("question-" + number).querySelectorAll("input, select");

    for (var j = 0; j < inputs.length; j++) {

        (function (n, input) {

            input.addEventListener("change", function () {
                playQuizSound("select");
                clearFeedback(n);
                if (this.checked || this.tagName == "SELECT") {
                    playMicroAnimation(this.closest(".answer-option") || this, "micro-choice");
                }
            });

        })(number, inputs[j]);
    }
}

// ==================================
// Move to the next question. | מעבר לשאלה הבאה
// ==================================

for (var n = 1; n <= 3; n++) {

    (function (next) {

        el("next-" + next).addEventListener("click", function () {
            showQuestion(next + 1);
        });

    })(n);
}

// ==================================
// Finish the quiz. | סיום השאלון
// ==================================

var finishPending = false;
el("next-4").addEventListener("click", function () {
    if (finishPending || victoryRunning || this.hidden) return;
    var button = this;
    finishPending = true;
    button.setAttribute("aria-disabled", "true");
    button.classList.remove("finish-ready");
    if (!noMotion()) {
        button.querySelector(".finish-label").textContent = "כל הכבוד!";
        button.classList.add("finish-sparkle");
    }
    function finishChallenge() {
        button.classList.remove("finish-sparkle");
        button.querySelector(".finish-label").textContent = "סיום האתגר!";
        button.removeAttribute("aria-disabled");
        finishPending = false;
        completeChallenge();
    }
    if (noMotion()) finishChallenge();
    else setTimeout(finishChallenge, 950);
});
function completeChallenge() {
    showLearnerName();
    // Finalize SCORM once when all four questions have been completed. | דיווח סיום לאחר השלמת ארבע שאלות
    finalizeScormScore();
    el("retry-score-note").hidden = !scormCompletionSaved;

    celebrateSuccess(function () {
        el("question-4").hidden = true;
        quizFinished = true;
        updateLearningProgress();
        el("quiz-success").hidden = false;
    });
}

// ==================================
// Restart the quiz. | התחלת השאלון מחדש
// ==================================

el("retry-quiz").addEventListener("click", function () {

    // Reset the class field; keep the learner name. | איפוס שדה הכיתה ושמירת שם הלומד
    el("student-grade").value = "";
    el("student-grade").removeAttribute("aria-invalid");
    el("intro-error").textContent = "";
    el("intro-error").removeAttribute("data-kind");

    // Reset selected answers. | איפוס התשובות הנבחרות
    var inputs = el("quiz").querySelectorAll(
        "input[type='radio'], input[type='checkbox']"
    );

    for (var i = 0; i < inputs.length; i++) {
        inputs[i].checked = false;
    }

    el("q4").value = "";

    // Reset card order. | איפוס סדר הכרטיסים
    orderList.appendChild(el("order-pack"));
    orderList.appendChild(el("order-home"));
    orderList.appendChild(el("order-amount"));

    orderChanged = false;
    updateArrows();

    // Reset questions and feedback. | איפוס שאלות ומשובים
    for (var n = 1; n <= 4; n++) {
        clearFeedback(n);
        el("question-" + n).hidden = true;
    }

    // Return to the opening. | חזרה למסך הפתיחה
    currentQuizQuestion = 0;
    quizFinished = false;
    updateLearningProgress();
    el("quiz-success").hidden = true;
    el("quiz-welcome").hidden = false;
    updateQuizSideArt(0);

    positionQuizSection();

    el("start-quiz").focus({
        preventScroll: true
    });
});

// Update navigation based on scroll position. | עדכון הניווט לפי מיקום הגלילה
function updateActiveNavigation() {
    var sectionIds = ["start", "lesson-intro", "game-invite", "quiz"];
    var currentIndex = 0;
    var marker = window.innerHeight * 0.35;
    for (var i = 0; i < sectionIds.length; i++) {
        var section = el(sectionIds[i]);
        if (section && !section.hidden && section.getClientRects().length && section.getBoundingClientRect().top <= marker) currentIndex = i;
    }
    if (window.scrollY <= 4) currentIndex = 0;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) currentIndex = document.body.classList.contains("game-locked") ? 2 : 3;
    var links = document.querySelectorAll(".journey-nav a");
    for (var j = 0; j < links.length; j++) {
        links[j].classList.toggle("active", j == currentIndex);
        links[j].classList.toggle("journey-past", j < currentIndex);
        var finished = (j == 2 && scormGameCompleted) || (j == 3 && scormCompletionSaved);
        var indicator = links[j].querySelector(".micro-complete-mark");
        if (finished && !indicator) {
            indicator = document.createElement("span");
            indicator.className = "micro-complete-mark";
            indicator.textContent = "✓";
            indicator.setAttribute("aria-label", "הושלם");
            links[j].querySelector(".journey-disc").appendChild(indicator);
            playMicroAnimation(indicator, "micro-check-in");
        } else if (!finished && indicator) indicator.remove();
        if (j == currentIndex) links[j].setAttribute("aria-current", "location");
        else links[j].removeAttribute("aria-current");
    }
    document.body.classList.toggle("journey-away", currentIndex != 0);
}
window.addEventListener("scroll", updateActiveNavigation);
window.addEventListener("load", updateActiveNavigation);
window.addEventListener("resize", updateActiveNavigation);
updateActiveNavigation();
