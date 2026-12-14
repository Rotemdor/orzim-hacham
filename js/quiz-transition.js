// Transition into the final quiz. | מעבר כניסה לשאלון המסכם.
(function(){
    var shade=document.getElementById("quiz-entry-shade"), busy=false;
    window.enterQuizWithTransition=function(link){
        if(busy || document.body.classList.contains("game-locked")) return;
        var target=document.getElementById("quiz"), title=document.getElementById("quiz-title");
        if(!target || !title) return;
        cancelSnap();
        function arrive(){
            cancelSnap();
            try {history.replaceState(null,"","#quiz");} catch(e) {}
            window.scrollTo({top:sectionTop(target),behavior:"instant"});
            title.setAttribute("tabindex","-1");
            title.focus({preventScroll:true});
        }
        if(noMotion()){arrive();return;}
        busy=true; link.classList.add("quiz-entry-pressed");
        shade.hidden=false; void shade.offsetWidth; shade.classList.add("quiz-entry-active");
        setTimeout(arrive,380);
        setTimeout(function(){shade.classList.remove("quiz-entry-active");},1050);
        setTimeout(function(){shade.hidden=true;link.classList.remove("quiz-entry-pressed");busy=false;},1400);
    };
})();
