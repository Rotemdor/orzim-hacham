// Learning section animations. | אנימציות באזורי הלמידה.
(function () {
    var reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
    function allowed(){return !reduceMotion.matches && !document.body.classList.contains("motion-paused");}
    var visuals=["step-home","step-two","step-three"].map(function(id){return document.getElementById(id).querySelector(".detail-visual");});
    if (allowed() && "IntersectionObserver" in window) visuals[1].classList.add("thought-pending");
    function complete(visual){
        clearTimeout(visual.detailMotionTimer);
        visual.classList.remove("thought-pending","detail-motion-active");
        visual.setAttribute("data-detail-motion-done","true");
    }
    if ("IntersectionObserver" in window){
        var observer=new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                var visual=entry.target;
                clearTimeout(visual.detailMotionTimer);
                if(!entry.isIntersecting || entry.intersectionRatio<.30) return;
                if(!allowed()){complete(visual);observer.unobserve(visual);return;}
                if(visual.getAttribute("data-detail-motion-done")==="true") return;
                visual.detailMotionTimer=setTimeout(function(){
                    if(!allowed()){complete(visual);observer.unobserve(visual);return;}
                    visual.classList.add("detail-motion-active");
                    observer.unobserve(visual);
                    setTimeout(function(){complete(visual);},1100);
                }, visual===visuals[1]?1650:800);
            });
        },{threshold:[0,.30]});
        visuals.forEach(function(visual){observer.observe(visual);});
    }
    function stopIfReduced(){if(!allowed()) visuals.forEach(complete);}
    new MutationObserver(stopIfReduced).observe(document.body,{attributes:true,attributeFilter:["class"]});
    if(reduceMotion.addEventListener) reduceMotion.addEventListener("change",stopIfReduced);
    var success=document.getElementById("quiz-success");
    var medal=success.querySelector(".achievement-medal");
    var medalImage=medal.querySelector("img");
    var shine=document.createElement("span");
    shine.className="medal-light-sweep";
    shine.setAttribute("aria-hidden","true");
    shine.style.webkitMaskImage='url("'+medalImage.src+'")';
    shine.style.maskImage='url("'+medalImage.src+'")';
    medal.appendChild(shine);
    var shineTimer;
    function refreshMedal(){
        clearTimeout(shineTimer);
        medal.classList.remove("detail-motion-active");
        if(success.hidden || !allowed()) return;
        shineTimer=setTimeout(function(){
            if(!success.hidden && allowed()) medal.classList.add("detail-motion-active");
        },1000);
    }
    new MutationObserver(refreshMedal).observe(success,{attributes:true,attributeFilter:["hidden"]});
    shine.addEventListener("animationend",function(){medal.classList.remove("detail-motion-active");});
    refreshMedal();
})();
