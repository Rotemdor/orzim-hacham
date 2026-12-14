// Load the embedded game and connect its controls. | טעינת המשחק המוטמע וחיבור כפתורי השליטה.
(function () {
    var slot = el("game-slot"), view = el("game-view"), expand = el("game-expand");
    var placeholder = el("game-placeholder"), loader = el("game-loading");
    var status = el("game-loading-status");
    var shade = el("game-entry-shade"), gameUrl = slot.getAttribute("data-game-src");
    var timer, started = false, entering = false, expanded = false;
    var originalWidth, originalHeight, inertElements = [];
    var gameFrame = null, frameVisible = false, lastVisibility = null, continuePending = false;
    // Send the accessibility setting to the embedded game.
    function sendMotionPreference() {
        if (!gameFrame || !gameFrame.contentWindow) return;
        gameFrame.contentWindow.postMessage({type: "orzim-game-motion", paused: document.body.classList.contains("motion-paused")}, window.origin === "null" ? "*" : window.origin);
    }
    document.getElementById("a11y-motion").addEventListener("click", sendMotionPreference);
    function sendVisibility() {
        if (!gameFrame || !gameFrame.contentWindow) return;
        var visible = frameVisible && !document.hidden;
        if (lastVisibility === visible) return;
        lastVisibility = visible;
        gameFrame.contentWindow.postMessage({type:"orzim-game-visibility", visible:visible}, window.origin === "null" ? "*" : window.origin);
    }
    // The page controls must not cover the touch controls inside the portrait game.
    function positionMobilePageControls(r) {
        var portraitLayout = window.matchMedia("(max-width:819px), (orientation:portrait) and (max-width:1024px), (orientation:landscape) and (max-width:1000px) and (max-height:500px)").matches;
        var nearGame = portraitLayout && !expanded && r.bottom > 0 && r.top < innerHeight + 70;
        var nav = document.querySelector(".journey-nav");
        var navBounds = nav.getBoundingClientRect();
        var overlapsNav = nearGame && r.top < navBounds.bottom && r.bottom > navBounds.top;
        document.body.classList.toggle("game-mobile-nav-clear", overlapsNav);
        document.body.classList.toggle("game-mobile-a11y-docked", nearGame);
        if (nearGame) {
            var toolbar = view.querySelector(".game-view-toolbar").getBoundingClientRect();
            document.body.style.setProperty("--game-a11y-top", Math.max(0,toolbar.top + window.scrollY + 2) + "px");
            document.body.style.setProperty("--game-a11y-left", Math.max(8,toolbar.left + window.scrollX) + "px");
        }
    }
    function checkVisibility() {
        if (!gameFrame || gameFrame.hidden) return;
        var r = gameFrame.getBoundingClientRect();
        positionMobilePageControls(r);
        var visible = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
        frameVisible = visible >= Math.min(r.height, innerHeight) * .25 && r.right > 0 && r.left < innerWidth;
        sendVisibility();
    }
    window.addEventListener("scroll", checkVisibility, {passive:true});
    window.addEventListener("resize", checkVisibility);
    document.addEventListener("visibilitychange", sendVisibility);
    function setLoading(active) {
        loader.hidden = !active;
        slot.setAttribute("aria-busy", String(active));
        if (!active) clearTimeout(timer);
    }
    function startGame() {
        if (!gameUrl || started) return;
        started = true;
        var frame = document.createElement("iframe");
        frame.title = "משחק אורזים חכם";
        frame.setAttribute("allow", "autoplay; fullscreen");
        gameFrame = frame;
        frame.hidden = true;
        placeholder.hidden = true;
        setLoading(true);
        frame.addEventListener("load", function () {
            frame.hidden = false;
            setLoading(false);
            lastVisibility = null;
            sendMotionPreference();
            checkVisibility();
        });
        frame.addEventListener("error", function () {
            setLoading(false);
            placeholder.hidden = false;
            placeholder.querySelector("span").textContent = "לא הצלחנו לטעון את המשחק. נסו לרענן את הדף.";
        });
        timer = setTimeout(function () {status.textContent = "הטעינה מתארכת. אפשר לנסות לרענן את הדף.";}, 20000);
        frame.src = slot.getAttribute("data-game-src");
        slot.appendChild(frame);
    }
    if (!gameUrl) expand.hidden = true;
    // Lazy loading on arrival, including normal scrolling; do not reload the iframe.
    if (gameUrl) {
        if ("IntersectionObserver" in window) {
            var observer = new IntersectionObserver(function (entries) {
                if (entries[0].isIntersecting) {startGame(); observer.disconnect();}
            }, {threshold:0.15});
            observer.observe(slot);
        } else startGame();
    }
    window.enterGameWithTransition = function () {
        if (entering || expanded) return;
        entering = true;
        cancelSnap();
        function arrive() {
            try { history.replaceState(null,"","#game"); } catch (error) {}
            window.scrollTo({top:Math.max(0,sectionTop(el("game"))-72),behavior:"instant"});
            startGame();
            if (!expand.hidden) expand.focus({preventScroll:true});
            else {slot.setAttribute("tabindex", "-1"); slot.focus({preventScroll:true});}
        }
        if (noMotion()) {arrive(); entering=false; return;}
        shade.hidden = false;
        void shade.offsetWidth;
        shade.classList.add("game-entry-active");
        setTimeout(function () {
            arrive();
            shade.classList.remove("game-entry-active");
            setTimeout(function () {shade.hidden=true; entering=false;}, 280);
        }, 270);
    };
    function fitGame() {
        if (!expanded) return;
        var size = view.getBoundingClientRect();
        var scale = Math.min((size.width - 16) / originalWidth, (size.height - 72) / originalHeight);
        view.style.setProperty("--game-view-scale", String(Math.max(.05,scale)));
    }
    function isolateGame() {
        for (var node = view; node && node !== document.body; node = node.parentElement) {
            var siblings = node.parentElement.children;
            for (var i=0;i<siblings.length;i++) {
                var item=siblings[i];
                if (item!==node && !item.inert && !/^(SCRIPT|STYLE)$/.test(item.tagName)) {item.inert=true;inertElements.push(item);}
            }
        }
    }
    function restoreGame() {
        if (!expanded) return;
        expanded=false;
        view.classList.remove("game-expanded");
        view.removeAttribute("role");view.removeAttribute("aria-modal");
        document.body.classList.remove("game-view-open");document.documentElement.classList.remove("game-view-open");
        for (var i=0;i<inertElements.length;i++) inertElements[i].inert=false;
        inertElements=[];
        expand.setAttribute("aria-pressed","false");
        expand.querySelector("span").textContent="מסך מלא";
        expand.focus({preventScroll:true});
        if (continuePending) {continuePending=false; goToGate();}
        checkVisibility();
    }
    function goToGate() {
        cancelSnap();
        var gate = el("game-unlock-notice");
        gate.scrollIntoView({behavior:noMotion() ? "instant" : "smooth", block:"start"});
        gate.focus({preventScroll:true});
    }
    window.continueFromGame = function () {
        if (expanded) {continuePending=true;closeGame();} else goToGate();
    };
    function fullElement() {return document.fullscreenElement || document.webkitFullscreenElement;}
    function closeGame() {
        if (fullElement()===view) {
            var exit = document.exitFullscreen || document.webkitExitFullscreen;
            if (exit) {try {var result=exit.call(document);if(result && result.catch) result.catch(restoreGame);} catch(e){restoreGame();}}
            else restoreGame();
        } else restoreGame();
    }
    function openGame() {
        cancelSnap();
        var bounds=slot.getBoundingClientRect();
        originalWidth=bounds.width; originalHeight=bounds.height;
        if (!originalWidth || !originalHeight) return;
        expanded=true;
        view.style.setProperty("--game-base-w",originalWidth+"px");
        view.style.setProperty("--game-base-h",originalHeight+"px");
        view.classList.add("game-expanded");
        view.setAttribute("role","dialog");view.setAttribute("aria-modal","true");
        document.body.classList.add("game-view-open");document.documentElement.classList.add("game-view-open");
        isolateGame();
        expand.setAttribute("aria-pressed","true");expand.querySelector("span").textContent="יציאה ממסך מלא";
        fitGame();
        // Native fullscreen when allowed; fixed, proportion-preserving view otherwise.
        var request=view.requestFullscreen || view.webkitRequestFullscreen;
        if (request) {try {var result=request.call(view);if(result && result.catch) result.catch(function(){fitGame();});} catch(e){fitGame();}}
        expand.focus({preventScroll:true});
        checkVisibility();
    }
    expand.addEventListener("click",function(){if(expanded)closeGame();else openGame();});
    var wasNative = false;
    function fullscreenChanged(){if(fullElement()===view){wasNative=true;fitGame();}else if(wasNative){wasNative=false;restoreGame();}}
    document.addEventListener("fullscreenchange",fullscreenChanged);
    document.addEventListener("webkitfullscreenchange",fullscreenChanged);
    window.addEventListener("resize",fitGame);
    document.addEventListener("keydown",function(event){if(expanded && event.key==="Escape"){event.preventDefault();closeGame();}});
})();
