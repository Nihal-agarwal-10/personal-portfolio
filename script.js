// ===============================
// Particle Field Background
// ===============================

const canvas = document.getElementById("particle-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (canvas && ctx) {

    let particles = [];
    let width, height;

    function resize() {

        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

    }

    function createParticles() {

        const count = Math.min(70, Math.floor((width * height) / 22000));

        particles = Array.from({ length: count }, () => ({

            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.4 + 0.6,
            vx: (Math.random() - 0.5) * 0.12,
            vy: (Math.random() - 0.5) * 0.12,
            alpha: Math.random() * 0.35 + 0.15

        }));

    }

    function step() {

        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(181,136,99,${p.alpha})`;
            ctx.fill();

        });

        requestAnimationFrame(step);

    }

    resize();
    createParticles();
    step();

    let resizeTimeout;

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {

            resize();
            createParticles();

        }, 200);

    });

}

// ===============================
// Mobile Menu Toggle
// ===============================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isActive = menuToggle.classList.toggle("active");
        navLinks.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", isActive ? "true" : "false");

    });

}

// ===============================
// Smooth Scroll for Navigation
// (also closes mobile menu on click)
// ===============================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function (e) {

        const targetId = this.getAttribute("href");
        const target = document.querySelector(targetId);

        if (target) {

            e.preventDefault();

            target.scrollIntoView({

                behavior: "smooth",
                block: "start"

            });

        }

        // Close mobile menu after clicking a nav link

        if (menuToggle && navLinks) {

            menuToggle.classList.remove("active");
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");

        }

    });

});

// ===============================
// Navbar Shadow on Scroll
// ===============================

const header = document.querySelector("header");
let headerScrolled = false;

window.addEventListener("scroll", () => {

    const shouldBeScrolled = window.scrollY > 50;

    if (shouldBeScrolled === headerScrolled) return;

    headerScrolled = shouldBeScrolled;

    if (headerScrolled) {

        header.style.background = "rgba(6,20,27,0.85)";
        header.style.backdropFilter = "blur(18px)";
        header.style.borderBottom = "1px solid rgba(255,255,255,0.06)";

    } else {

        header.style.background = "transparent";
        header.style.backdropFilter = "none";
        header.style.borderBottom = "none";

    }

}, { passive: true });

// ===============================
// Active Navigation Link on Scroll
// ===============================

const navLinkEls = document.querySelectorAll(".nav-links a");
const sectionsForNav = document.querySelectorAll("section[id]");

if (navLinkEls.length && sectionsForNav.length) {

    const intersectingSections = new Set();

    function setActiveLink() {

        // Pick the section whose id appears first in document order among
        // all currently-intersecting sections, ensuring exactly one match.

        let activeId = null;

        for (const section of sectionsForNav) {

            if (intersectingSections.has(section.id)) {

                activeId = section.id;
                break;

            }

        }

        navLinkEls.forEach(link => {

            link.classList.toggle(
                "active",
                activeId !== null && link.getAttribute("href") === `#${activeId}`
            );

        });

    }

    const navObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            const id = entry.target.getAttribute("id");

            if (entry.isIntersecting) {

                intersectingSections.add(id);

            } else {

                intersectingSections.delete(id);

            }

        });

        setActiveLink();

    }, {

        rootMargin: "-45% 0px -45% 0px",
        threshold: 0

    });

    sectionsForNav.forEach(section => navObserver.observe(section));

}

// ===============================
// Scroll Reveal Animation (with staggered children)
// ===============================

const revealElements = document.querySelectorAll(".reveal");

// Pre-tag staggerable children inside each reveal section

revealElements.forEach(section => {

    const staggerGroup = section.querySelector(
        ".cards, .leadership-grid, .about-stats, .skills"
    );

    if (staggerGroup) {

        Array.from(staggerGroup.children).forEach((child, i) => {

            child.classList.add("stagger-item");
            child.style.transitionDelay = `${i * 90}ms`;

        });

    }

});

const revealObserver = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            revealObserver.unobserve(entry.target);

        }

    });

}, {

    threshold: 0.15

});

revealElements.forEach(el => revealObserver.observe(el));

// ===============================
// About Stats Counter
// ===============================

function animateCountTo(el, target, duration = 1100) {

    const startTime = performance.now();

    function tick(now) {

        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);

        el.textContent = value;

        if (progress < 1) {

            requestAnimationFrame(tick);

        }

    }

    requestAnimationFrame(tick);

}

const aboutStatEls = document.querySelectorAll(".about-stats .stat h3");

if (aboutStatEls.length) {

    const aboutStatsObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                aboutStatEls.forEach(el => {

                    if (el.dataset.noCount === "true") return;

                    const target = parseInt(el.dataset.target || "0", 10);
                    animateCountTo(el, target);

                });

                aboutStatsObserver.unobserve(entry.target);

            }

        });

    }, { threshold: 0.4 });

    const aboutStatsContainer = document.querySelector(".about-stats");

    if (aboutStatsContainer) aboutStatsObserver.observe(aboutStatsContainer);

}