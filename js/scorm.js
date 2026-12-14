// SCORM 1.2 connection for the main learning page. | חיבור עמוד הלמידה למודל בתקן SCORM 1.2
// The quiz and the Roni game keep their existing behavior. | השאלון והמשחק שומרים על התנהגותם הקיימת

var isScormConnected = false;
var isScormReview = false;
var scormSessionClosed = false;
var learnerName = "";
var scormGameCompleted = false;
var scormNoticeMessage = "";

// Score per first successful answer: 25 points minus 5 per earlier mistake. | 25 נקודות לכל שאלה נכונה ראשונה, פחות 5 לכל טעות קודמת
// Store it in SCORM 1.2 suspend_data so restarting the page cannot erase errors. | שמירת מצב הניקוד כדי שטעינה מחדש לא תבטל טעויות
var scormScoreState = {
    version: 3,
    mistakes: [0, 0, 0, 0],
    points: [null, null, null, null],
    completed: false,
    gameCompleted: false
};
var scormScoreAvailable = true;
var scormCompletionSaved = false;
var pendingInteractions = [];
var interactionSaveFailed = false;

// Show the learner's name in the welcome and success screens. | הצגת שם הלומד במסכי הפתיחה והסיום
function showLearnerName() {
    var welcomeGreeting = document.getElementById("learner-greeting");
    var headerGreeting = document.getElementById("header-learner-greeting");
    var successGreeting = document.getElementById("success-greeting");
    var introTitle = document.getElementById("intro-title");

    var introGreeting = "איזה כיף שהגעת!";
    var quizGreeting = "איזה כיף שהגעת!";
    var successMessage = "";

    if (learnerName != "") {
        introGreeting = learnerName + " איזה כיף שהגעת!";
        quizGreeting = "שלום, " + learnerName + "!";
        successMessage = "כל הכבוד, " + learnerName + "!";
    }

    if (introTitle != null) introTitle.textContent = introGreeting;
    if (welcomeGreeting != null) welcomeGreeting.textContent = quizGreeting + " 👋";
    if (headerGreeting != null) headerGreeting.textContent = "";
    if (successGreeting != null) {
        successGreeting.textContent = "";
        successGreeting.hidden = true;
    }
    var achievementHeading = document.getElementById("achievement-heading-text");
    if (achievementHeading) achievementHeading.textContent = learnerName ?
        "כל הכבוד, " + learnerName + "!" : "כל הכבוד!";
}

// Show a notice only when the LMS cannot save results. | הצגת הודעת תקלה בשמירת תוצאות
function showLmsNotice(message) {
    var notice = document.getElementById("lms-notice");
    var successNotice = document.getElementById("lms-success-notice");
    scormNoticeMessage = message;

    notice.textContent = message;
    successNotice.textContent = message;
    notice.hidden = (message == "");
    successNotice.hidden = (message == "");
}

// Moodle returns "Family, Given". Keep only the given name. | קבלת השם הפרטי מתוך שם המשתמש במודל
function formatLearnerName(name) {
    if (typeof name != "string") return "";

    var cleanName = name.trim();
    var parts = cleanName.split(",");

    if (parts.length > 1) cleanName = parts[1].trim();
    if (cleanName == "") return "";

    var firstName = cleanName.split(/\s+/)[0];
    var invalidName = firstName.toLowerCase();

    if (firstName == "" || invalidName == "undefined" || invalidName == "null" ||
        invalidName == "unknown" || invalidName == "guest" ||
        !/^[\p{L}][\p{L}\p{M}’'׳-]*$/u.test(firstName)) {
        return "";
    }

    return firstName;
}

// Decode a name passed in the external page URL. | פענוח שם שהתקבל בכתובת האתר
function decodeUrlText(value) {
    try {
        return decodeURIComponent(value.split("+").join(" "));
    } catch (error) {
        return "";
    }
}

// Support common name parameter names in an external link. | חיפוש פרמטרים אפשריים של שם בכתובת
function getExternalLearnerName() {
    var query = window.location.search.substring(1);
    var parameters = query.split("&");
    var nameKeys = ["name", "firstname", "first_name", "learner", "learnername",
        "learner_name", "student", "studentname", "student_name", "username", "user"];

    for (var i = 0; i < parameters.length; i++) {
        var pair = parameters[i].split("=");
        var key = decodeUrlText(pair[0]).toLowerCase();

        if (nameKeys.indexOf(key) >= 0 && pair.length > 1) {
            return formatLearnerName(decodeUrlText(pair.slice(1).join("=")));
        }
    }

    return "";
}

// Open the SCORM session only once. Outside Moodle, keep the page usable. | פתיחת חיבור אחד למודל ותמיכה בהפעלה מחוצה לו
function initScorm() {
    var offlineMessage = "";
    learnerName = getExternalLearnerName();
    showLearnerName();

    if (typeof pipwerks == "undefined" || !pipwerks.SCORM) {
        showLmsNotice(offlineMessage);
        return;
    }

    try {
        pipwerks.SCORM.version = "1.2";
        // Check the lesson mode before writing the initial status. | בדיקת מצב הפעילות לפני כתיבת הסטטוס הראשוני
        pipwerks.SCORM.handleCompletionStatus = false;
        isScormConnected = pipwerks.SCORM.init();

        if (!isScormConnected) {
            showLmsNotice(offlineMessage);
            return;
        }

        var lessonMode = pipwerks.SCORM.get("cmi.core.lesson_mode");
        isScormReview = (lessonMode == "review" || lessonMode == "browse");

        // Do not write an exit value in a read-only viewing session. | אין לכתוב מצב יציאה בצפייה בלבד
        if (isScormReview) {
            pipwerks.SCORM.handleExitMode = false;
        }

        var lessonStatus = pipwerks.SCORM.get("cmi.core.lesson_status");
        if (!isScormReview && lessonStatus == "not attempted") {
            if (pipwerks.SCORM.set("cmi.core.lesson_status", "incomplete") !== true ||
                pipwerks.SCORM.save() !== true) {
                console.warn("Could not save initial SCORM status.");
            }
        }

        learnerName = "";
        var studentName = pipwerks.SCORM.get("cmi.core.student_name");
        if (typeof studentName == "string" && studentName.trim() != "") {
            var moodleName = formatLearnerName(studentName);
            learnerName = moodleName;
        }

        showLearnerName();
        loadScormScore();
        if (!isScormReview && pendingInteractions.length && flushQuestionAttempts()) finalizeScormScore();

        if (isScormReview) {
            showLmsNotice("מצב צפייה – התוצאות לא יישמרו במודל.");
        } else if (scormScoreAvailable && !interactionSaveFailed) {
            showLmsNotice("");
        }
    } catch (error) {
        console.warn("SCORM connection is unavailable:", error);
        showLmsNotice(offlineMessage);
    }
}

// Close the session once. pipwerks handles the exit status and commit. | סגירת החיבור למודל פעם אחת
function closeScorm() {
    if (!isScormConnected || scormSessionClosed) return true;
    if (!isScormReview && !flushQuestionAttempts()) return false;
    if (!isScormReview) finalizeScormScore();
    if (typeof saveActiveTime === "function") saveActiveTime();
    try {
        if (pipwerks.SCORM.quit() !== true) {
            console.warn("SCORM session could not be closed.");
            return false;
        }
        scormSessionClosed = true;
        isScormConnected = false;
        return true;
    } catch (error) {
        console.warn("SCORM session close failed:", error);
        return false;
    }
}
// Keep attempt numbers per question during this page visit. A global event
// number from Moodle also makes each ID unique after reloads or restarts.
var scormQuestionAttempts = [0, 0, 0, 0, 0];

// Create the data structure for an answered question. Leave quiz logic intact. | בניית נתוני תשובה לדיווח למודל
function getQuestionInteraction(number) {
    if (number == 1) {
        var selected = document.querySelector('input[name="q1"]:checked');
        if (selected == null) return null;
        return {
            id: "Q1_fruit_choice", type: "choice",
            response: selected.value, pattern: "b"
        };
    }

    if (number == 2) {
        var selectedChoices = [];
        var letters = ["a", "b", "c", "d", "e"];
        for (var i = 0; i < letters.length; i++) {
            if (document.getElementById("q2" + letters[i]).checked) {
                selectedChoices.push(letters[i]);
            }
        }
        if (selectedChoices.length == 0) return null;
        return {
            id: "Q2_waste_habits", type: "choice",
            response: selectedChoices.join(","), pattern: "a,b,d"
        };
    }

    if (number == 3) {
        if (!orderChanged) return null;
        var items = document.getElementById("order-list").children;
        var stepCodes = {home: "a", amount: "b", pack: "c"};
        var orderedSteps = [];
        for (var j = 0; j < items.length; j++) {
            orderedSteps.push(stepCodes[items[j].getAttribute("data-step")]);
        }
        return {
            id: "Q3_steps_order", type: "sequencing",
            response: orderedSteps.join(","), pattern: "a,b,c"
        };
    }

    if (number == 4) {
        var choice = document.getElementById("q4").value;
        if (choice == "") return null;
        return {
            id: "Q4_reusable_pack", type: "choice",
            response: choice, pattern: "b"
        };
    }

    return null;
}

// Keep the educational feedback, and display any saving error separately. | הצגת שגיאת שמירה בנפרד מהמשוב הלימודי
function showInteractionSaveError() {
    interactionSaveFailed = true;
    var message = "הדיווח למודל עדיין לא נשמר. ננסה לשמור אותו שוב בהמשך האתגר.";
    var notice = document.getElementById("lms-interaction-notice");
    if (notice != null) {
        notice.textContent = message;
        notice.hidden = false;
    }
    showLmsNotice(message);
}

// Restore scoring state. Stage 2 interactions are write-only and cannot be
// retroactively scored; such an older attempt must be restarted in Moodle.
function loadScormScore() {
    try {
        var saved = pipwerks.SCORM.get("cmi.suspend_data");
        if (typeof saved == "string" && saved != "") {
            var state = JSON.parse(saved);
            if (state.version == 3 && Array.isArray(state.mistakes) &&
                Array.isArray(state.points) && state.mistakes.length == 4 &&
                state.points.length == 4 &&
                state.mistakes.every(function (n) { return Number.isInteger(n) && n >= 0; }) &&
                state.points.every(function (n) { return n === null || (Number.isInteger(n) && n >= 0 && n <= 25); })) {
                delete state.activeSeconds; // Ignore obsolete time data from earlier attempts.
                pendingInteractions = Array.isArray(state.pendingInteractions) ? state.pendingInteractions : [];
                delete state.pendingInteractions;
                scormScoreState = state;
                scormCompletionSaved = !!state.completed;
                scormGameCompleted = state.gameCompleted === true;
                return;
            }
            scormScoreAvailable = false;
        } else {
            var count = pipwerks.SCORM.get("cmi.interactions._count");
            // This existing attempt has Stage 2 answers but no score history. | ניסיון קודם עם תשובות אך ללא היסטוריית ניקוד
            if (Number(count) > 0) scormScoreAvailable = false;
        }
    } catch (error) {
        console.warn("Could not restore SCORM score:", error);
        scormScoreAvailable = false;
    }
    if (!scormScoreAvailable) {
        showLmsNotice("לניסיון הזה יש נתונים מגרסה קודמת. כדי לקבל ציון מדויק יש להתחיל ניסיון חדש ב-Moodle.");
    }
}

// Save successful completion of the Roni game without changing the quiz score. | שמירת השלמת המשחק בלי לשנות את ציון השאלון
function saveGameCompletion() {
    scormGameCompleted = true;
    scormScoreState.gameCompleted = true;
    if (typeof refreshGameGate === "function") refreshGameGate();

    if (!isScormConnected || isScormReview || scormSessionClosed || !scormScoreAvailable) {
        return;
    }

    try {
        if (pipwerks.SCORM.set("cmi.suspend_data", serializeScore(scormScoreState, pendingInteractions)) !== true ||
            pipwerks.SCORM.save() !== true) {
            console.warn("Could not save game completion.");
            showInteractionSaveError();
            return;
        }

        if (!pendingInteractions.length) clearInteractionSaveError();
    } catch (error) {
        console.warn("Could not save game completion:", error);
        showInteractionSaveError();
    }
}

// Determine the updated score after this attempt without changing it yet. | חישוב הציון המעודכן לאחר ניסיון מענה
function scoreAfterAttempt(questionNumber, feedbackType) {
    var updated = JSON.parse(JSON.stringify(scormScoreState));
    var i = questionNumber - 1;
    if (!updated.completed && updated.points[i] === null) {
        if (feedbackType == "correct") {
            updated.points[i] = Math.max(0, 25 - updated.mistakes[i] * 5);
        } else {
            updated.mistakes[i]++;
        }
    }
    return updated;
}

// Stage 3: send a final numeric score and completion status once per session. | דיווח ציון סופי וסטטוס השלמה למודל
function finalizeScormScore() {
    if (!isScormConnected || isScormReview || scormSessionClosed ||
        !scormScoreAvailable) return;
    if (!flushQuestionAttempts() || scormCompletionSaved) return;
    // The learner can only reach the end after answering all four correctly. | נדרש לענות נכון על כל ארבע השאלות
    if (scormScoreState.points.some(function (points) { return points === null; })) return;
    var score = scormScoreState.points.reduce(function (sum, points) { return sum + points; }, 0);
    var finished = JSON.parse(JSON.stringify(scormScoreState));
    finished.completed = true;
    try {
        var fields = [
            ["cmi.core.score.min", "0"],
            ["cmi.core.score.max", "100"],
            ["cmi.core.score.raw", String(score)],
            ["cmi.core.lesson_status", "completed"],
            ["cmi.suspend_data", JSON.stringify(finished)]
        ];
        for (var i = 0; i < fields.length; i++) {
            if (pipwerks.SCORM.set(fields[i][0], fields[i][1]) !== true) {
                console.warn("Could not set final SCORM field:", fields[i][0]);
                showInteractionSaveError();
                return;
            }
        }
        if (pipwerks.SCORM.save() !== true) {
            console.warn("Could not commit final SCORM grade.");
            showInteractionSaveError();
            return;
        }
        scormScoreState = finished;
        scormCompletionSaved = true;
        clearInteractionSaveError();
    } catch (error) {
        console.warn("Could not save final SCORM grade:", error);
        showInteractionSaveError();
    }
}

// Keep failed reports until the LMS accepts them. Each retry uses the same index. | שמירת דיווחים שנכשלו ושליחתם מחדש באותו מזהה
function serializeScore(state, pending) {
    var data = JSON.parse(JSON.stringify(state));
    if (pending.length) data.pendingInteractions = pending;
    return JSON.stringify(data);
}
function clearInteractionSaveError() {
    if (!interactionSaveFailed) return;
    interactionSaveFailed = false;
    var notice = document.getElementById("lms-interaction-notice");
    if (notice) notice.hidden = true;
    if (scormScoreAvailable) showLmsNotice("");
}
// Save a failed report for a later visit when the LMS is still reachable. | שמירת דיווח שנכשל עבור כניסה חוזרת
function rememberPendingInteractions() {
    if (!scormScoreAvailable) return;
    try {
        var data = serializeScore(scormScoreState, pendingInteractions);
        if (data.length <= 4096 && pipwerks.SCORM.set("cmi.suspend_data", data) === true) {
            pipwerks.SCORM.save();
        }
    } catch (error) { /* Keep the pending reports in memory. */ }
}
function flushQuestionAttempts() {
    if (!isScormConnected || isScormReview || scormSessionClosed) return true;
    try {
        while (pendingInteractions.length) {
            var entry = pendingInteractions[0];
            if (entry.index == null) {
                var count = pipwerks.SCORM.get("cmi.interactions._count");
                if (!/^\d+$/.test(String(count)) || !Number.isSafeInteger(Number(count))) throw Error("Invalid interaction count");
                entry.index = Number(count);
                entry.reportId = entry.interaction.id + "_try" + entry.attempt + "_event" + (entry.index + 1);
            }
            var base = "cmi.interactions." + entry.index + ".";
            var fields = [
                ["id", entry.reportId], ["type", entry.interaction.type],
                ["correct_responses.0.pattern", entry.interaction.pattern],
                ["student_response", entry.interaction.response],
                ["result", entry.feedbackType === "correct" ? "correct" : "wrong"]
            ];
            for (var i = 0; i < fields.length; i++) {
                if (pipwerks.SCORM.set(base + fields[i][0], fields[i][1]) !== true) throw Error("Interaction field not saved");
            }
            var updated = scormScoreAvailable ? scoreAfterAttempt(entry.questionNumber, entry.feedbackType) : scormScoreState;
            if (scormScoreAvailable) {
                var data = serializeScore(updated, pendingInteractions.slice(1));
                // Keep large queues in memory when the SCORM 1.2 limit is reached. | שמירת תור גדול בזיכרון כשמגיעים למגבלת SCORM
                if (data.length > 4096) data = JSON.stringify(updated);
                if (pipwerks.SCORM.set("cmi.suspend_data", data) !== true) throw Error("Score progress not saved");
            }
            if (pipwerks.SCORM.save() !== true) throw Error("Interaction commit failed");
            scormScoreState = updated;
            pendingInteractions.shift();
        }
        return true;
    } catch (error) {
        console.warn("SCORM report will be retried:", error.message);
        rememberPendingInteractions();
        showInteractionSaveError();
        return false;
    }
}
// Record the learner's class separately from the scored answers. | שמירת הכיתה בנפרד מהתשובות המנוקדות
function saveLearnerGrade(grade) {
    scormScoreState.grade = grade;
    if (!isScormConnected || isScormReview || !scormScoreAvailable || scormSessionClosed) return;
    try {
        if (pipwerks.SCORM.set("cmi.suspend_data", serializeScore(scormScoreState, pendingInteractions)) !== true || pipwerks.SCORM.save() !== true) showInteractionSaveError();
    } catch (error) { showInteractionSaveError(); }
}
// Take a snapshot of the answer before the learner can change it. | שמירת עותק של התשובה לפני שהלומד משנה אותה
function reportQuestionAttempt(questionNumber, feedbackType) {
    if (!isScormConnected || isScormReview || scormSessionClosed) return;
    var interaction = getQuestionInteraction(questionNumber);
    if (!interaction) return;
    scormQuestionAttempts[questionNumber]++;
    pendingInteractions.push({interaction: interaction, questionNumber: questionNumber,
        feedbackType: feedbackType, attempt: scormQuestionAttempts[questionNumber], index: null});
    if (flushQuestionAttempts()) clearInteractionSaveError();
}

initScorm();
window.addEventListener("pagehide", closeScorm);
// Reconnect after browser back/forward restores a closed Moodle session. | חיבור מחדש לאחר שחזור העמוד בדפדפן
window.addEventListener("pageshow", function (event) {
    if (event.persisted && scormSessionClosed) window.location.reload();
});
