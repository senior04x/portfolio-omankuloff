document.addEventListener("DOMContentLoaded", () => {
    
    // Initialize Lenis Smooth Scroll
    if (typeof Lenis !== 'undefined') {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,
            smoothTouch: false,
            touchMultiplier: 2,
            infinite: false,
        });

        // Integrate Lenis with GSAP ScrollTrigger
        if (typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0, 0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    }

    // Populate Skills
    const skillsData = [
        { id: '01', name: 'AI MASTER' },
        { id: '02', name: 'WEB DEVELOPMENT' },
        { id: '03', name: 'SMM STRATEGY' },
        { id: '04', name: 'TARGET REKLAMA' },
        { id: '05', name: 'MOBILOGRAFIYA' },
        { id: '06', name: 'ZAPUSK / LAUNCH' },
        { id: '07', name: 'VIDEO MONTAJ' },
        { id: '08', name: 'PERSONAL BRANDING' }
    ];

    const skillsContainer = document.getElementById('skills-container');
    if (skillsContainer) {
        skillsData.forEach(skill => {
            const el = document.createElement('div');
            el.className = 'skill-row magnetic';
            el.setAttribute('data-cursor-text', 'LEARN');
            el.innerHTML = `
                <div class="skill-name">${skill.name}</div>
                <div class="skill-num">${skill.id}</div>
            `;
            skillsContainer.appendChild(el);
        });
    }

    // Hamburger Menu
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            // Basic mobile menu toggle
            if (window.innerWidth <= 768) {
                if (navLinks.style.display === 'flex') {
                    navLinks.style.display = 'none';
                } else {
                    navLinks.style.display = 'flex';
                    navLinks.style.position = 'absolute';
                    navLinks.style.top = '100%';
                    navLinks.style.left = '0';
                    navLinks.style.width = '100%';
                    navLinks.style.background = 'var(--color-bg)';
                    navLinks.style.flexDirection = 'column';
                    navLinks.style.padding = '2rem';
                }
            }
        });
    }
});
