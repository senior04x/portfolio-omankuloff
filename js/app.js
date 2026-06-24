document.addEventListener("DOMContentLoaded", () => {
    // --- Lenis Smooth Scroll ---
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
    });
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // --- GSAP Preloader ---
    gsap.to(".preloader", {
        yPercent: -100,
        duration: 1.5,
        ease: "power4.inOut",
        delay: 1,
        onComplete: () => {
            document.querySelector('.preloader').style.display = 'none';
            // Initial animation if hash is present
            const startHash = window.location.hash || '#home';
            const startPage = document.querySelector(startHash);
            if(startPage) {
                startPage.classList.add('active');
                initPageAnimation(startPage);
            }
        }
    });

    // --- Navigation & Mobile Menu ---
    const hamburger = document.querySelector('.hamburger');
    const navContainer = document.querySelector('.nav-container');
    const navItems = document.querySelectorAll('.nav-item, .nav-link');
    const pages = document.querySelectorAll('.page');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navContainer.classList.toggle('open');
        });
    }

    // Split text preparation
    const splitTexts = document.querySelectorAll('.split-text');
    splitTexts.forEach(text => {
        new SplitType(text, { types: 'lines, chars' });
    });

    function initPageAnimation(page) {
        if (!page) return;
        const chars = page.querySelectorAll('.char');
        const glassBoxes = page.querySelectorAll('.glass');
        const btn = page.querySelector('.btn');

        const tl = gsap.timeline();
        
        if (chars.length) {
            tl.fromTo(chars, 
                { y: 100, opacity: 0 }, 
                { y: 0, opacity: 1, stagger: 0.02, duration: 0.8, ease: "back.out(1.7)" }
            );
        }
        if (glassBoxes.length) {
            tl.fromTo(glassBoxes, 
                { y: 50, opacity: 0 }, 
                { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: "power3.out" },
                "-=0.5"
            );
        }
        if (btn) {
            tl.fromTo(btn,
                { scale: 0, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" },
                "-=0.5"
            );
        }
    }

    function navigateTo(hash) {
        if (!hash) hash = '#home';
        
        const targetPage = document.querySelector(hash);
        if (!targetPage || targetPage.classList.contains('active')) return;

        const currentPage = document.querySelector('.page.active');
        
        // Hide current
        if (currentPage) {
            gsap.to(currentPage, {
                opacity: 0,
                y: -50,
                duration: 0.5,
                ease: "power2.in",
                onComplete: () => {
                    currentPage.classList.remove('active');
                    currentPage.style.opacity = 1;
                    currentPage.style.transform = "none";
                    
                    // Show next
                    targetPage.classList.add('active');
                    initPageAnimation(targetPage);
                }
            });
        } else {
            targetPage.classList.add('active');
            initPageAnimation(targetPage);
        }

        // Active nav class
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        const activeNav = document.querySelector(`.nav-item[href="${hash}"]`);
        if (activeNav) activeNav.classList.add('active');

        // Close mobile menu
        if (hamburger && hamburger.classList.contains('active')) {
            hamburger.classList.remove('active');
            navContainer.classList.remove('open');
        }
    }

    window.addEventListener('hashchange', () => navigateTo(window.location.hash));
    
    // Magnetic Buttons
    if (window.innerWidth > 1024) {
        const magnets = document.querySelectorAll('.magnetic, .magnetic-card');
        magnets.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                gsap.to(btn, { x: x * 0.2, y: y * 0.2, duration: 0.3, ease: "power2.out" });
            });
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
            });
        });
    }

    // Language switch logic
    const langBtns = document.querySelectorAll('.lang-btn');
    function setLanguage(lang) {
        if (!translations[lang]) return;
        langBtns.forEach(btn => {
            if (btn.getAttribute('data-lang') === lang) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const keys = key.split('.');
            let text = translations[lang];
            keys.forEach(k => { if(text) text = text[k]; });
            if (text) {
                if (el.classList.contains('split-text')) {
                    el.textContent = text;
                    new SplitType(el, { types: 'lines, chars' });
                } else {
                    el.textContent = text;
                }
            }
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const keys = key.split('.');
            let text = translations[lang];
            keys.forEach(k => { if(text) text = text[k]; });
            if (text) el.setAttribute('placeholder', text);
        });
        localStorage.setItem('portfolio_lang', lang);
    }

    langBtns.forEach(btn => {
        btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang')));
    });

    const savedLang = localStorage.getItem('portfolio_lang') || 'uz';
    setLanguage(savedLang);
});
