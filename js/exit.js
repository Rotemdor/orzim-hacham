// Exit and return to the opening screen. | יציאה וחזרה למסך הפתיחה.
(function () {
    var button = document.getElementById("exit-learning-site");
    var status = document.getElementById("success-exit-status");
    // Return to the beginning, retaining the already saved LMS score.
    var home = document.querySelector("#quiz-success .back-home-button");
    home.addEventListener("click", function () {
        document.getElementById("retry-quiz").click();
        status.hidden = true;
    }, true);
    button.addEventListener("click", function () {
        status.hidden = true;
        if (isScormConnected) {
            if (!isScormReview && !scormCompletionSaved) finalizeScormScore();
            if (!isScormReview && !scormCompletionSaved) {
                status.textContent = "הציון עדיין לא נשמר במודל. אפשר לנסות שוב לפני היציאה.";
                status.hidden = false;
                return;
            }
            try {
                if (pipwerks.SCORM.save() !== true || closeScorm() !== true) {
                    status.textContent = "לא התקבל אישור לסיום השמירה במודל. אפשר לנסות שוב.";
                    status.hidden = false;
                    return;
                }
            } catch (error) {
                status.textContent = "לא ניתן לאשר את השמירה במודל. אפשר לנסות שוב.";
                status.hidden = false;
                return;
            }
        }
        // Browsers only permit closing windows/tabs that meet their script-close policy.
        var exitWindow = window;
        try {
            if (window.top !== window && window.top.opener && window.top.location.origin === window.location.origin) exitWindow = window.top;
        } catch (error) {}
        try { exitWindow.close(); } catch (error) {}
        // If the browser kept the page open, show a clear fallback rather than navigating away unexpectedly.
        setTimeout(function () {
            status.textContent = window.top !== window ? "אפשר לסגור את הפעילות ולחזור לקורס באמצעות כפתור היציאה של מודל." : "כדי לצאת, אפשר לסגור את הלשונית בדפדפן.";
            status.hidden = false;
        }, 350);
    });
})();
