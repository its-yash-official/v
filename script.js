"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const isDesktop = window.matchMedia("(pointer:fine)").matches;

    /* ═══════════  SPOTLIGHT CURSOR (desktop only)  ═══════════ */
    const spot = document.getElementById("spotlight");

    if (isDesktop && spot) {
        let mx = 0, my = 0, sx = 0, sy = 0;
        let rafId = null;

        window.addEventListener("mousemove", (e) => {
            mx = e.clientX;
            my = e.clientY;
            if (spot.style.opacity !== "1") spot.style.opacity = "1";
        }, { passive: true });

        document.addEventListener("mouseleave", () => { spot.style.opacity = "0"; });

        const loop = () => {
            sx += (mx - sx) * 0.08;
            sy += (my - sy) * 0.08;
            spot.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%)`;
            rafId = requestAnimationFrame(loop);
        };
        loop();

        document.addEventListener("visibilitychange", () => {
            if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = null; }
            else if (!document.hidden && !rafId) { loop(); }
        });
    }

    /* ═══════════  TEXT SCRAMBLE (footer)  ═══════════ */
    const scrambleEl = document.getElementById("scramble");
    if (scrambleEl) {
        const target = "STATUS_OK";
        const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let tick = 0;
        const sid = setInterval(() => {
            scrambleEl.textContent = target.split("").map((ch, i) =>
                i < tick ? ch : pool[Math.floor(Math.random() * pool.length)]
            ).join("");
            tick += 0.4;
            if (tick >= target.length) { clearInterval(sid); scrambleEl.textContent = target; }
        }, 40);
    }

    /* ═══════════  SCROLL REVEAL (IntersectionObserver)  ═══════════ */
    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
            for (let i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) {
                    entries[i].target.style.animationPlayState = "running";
                    io.unobserve(entries[i].target);
                }
            }
        }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

        const items = document.querySelectorAll(".anim-up");
        for (let i = 0; i < items.length; i++) {
            items[i].style.animationPlayState = "paused";
            io.observe(items[i]);
        }
    } else {
        // Fallback
        const items = document.querySelectorAll(".anim-up");
        for (let i = 0; i < items.length; i++) {
            items[i].style.opacity = "1";
            items[i].style.transform = "none";
        }
    }

    /* ═══════════  MAGNETIC TILT ON CARDS (desktop only)  ═══════════ */
    if (isDesktop) {
        const cards = document.querySelectorAll(".card");
        for (let i = 0; i < cards.length; i++) {
            const card = cards[i];
            card.addEventListener("mousemove", (e) => {
                const r = card.getBoundingClientRect();
                const x = e.clientX - r.left;
                const y = e.clientY - r.top;
                const tiltX = ((y - r.height / 2) / (r.height / 2)) * 2;
                const tiltY = ((r.width / 2 - x) / (r.width / 2)) * 2;
                card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-5px) scale(1.01)`;
            }, { passive: true });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        }
    }

    /* ═══════════  MOBILE: Touch ripple effect  ═══════════ */
    if (!isDesktop) {
        const interactables = document.querySelectorAll(".card, .soc-link, .ch-btn, .tag");
        for (let i = 0; i < interactables.length; i++) {
            interactables[i].addEventListener("touchstart", function (e) {
                const el = this;
                if (el.querySelector(".touch-ripple")) return; // prevent duplicates

                const ripple = document.createElement("span");
                ripple.className = "touch-ripple";

                const rect = el.getBoundingClientRect();
                const touch = e.touches[0];
                const size = Math.max(rect.width, rect.height) * 2;

                ripple.style.cssText = `
          position:absolute;border-radius:50%;pointer-events:none;
          width:${size}px;height:${size}px;
          left:${touch.clientX - rect.left - size / 2}px;
          top:${touch.clientY - rect.top - size / 2}px;
          background:radial-gradient(circle,rgba(127,90,240,.12) 0%,transparent 70%);
          transform:scale(0);opacity:1;
          animation:ripple-expand .6s ease-out forwards;
          z-index:100;
        `;
                el.appendChild(ripple);

                setTimeout(() => { if (ripple.parentNode) ripple.remove(); }, 650);
            }, { passive: true });
        }

        // Inject ripple keyframes once
        const style = document.createElement("style");
        style.textContent = `@keyframes ripple-expand{to{transform:scale(1);opacity:0}}`;
        document.head.appendChild(style);
    }

    /* ═══════════  PAUSE ANIMATIONS WHEN TAB IS HIDDEN  ═══════════ */
    document.addEventListener("visibilitychange", () => {
        document.body.style.animationPlayState = document.hidden ? "paused" : "running";
    });
});
