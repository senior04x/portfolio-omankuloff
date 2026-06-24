document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === 'undefined' || typeof SplitType === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    // Split text for animations
    const splitTitles = new SplitType('.title-split', { types: 'chars, words' });
    const splitText = new SplitType('.text-reveal', { types: 'words, lines' });

    // Hide characters initially for titles
    gsap.set('.title-split .char', { y: 100, opacity: 0 });

    // 1. Preloader Sequence
    let progress = 0;
    const counterEl = document.querySelector('.preloader-counter');
    
    const preloaderInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 1;
        if (progress >= 100) {
            progress = 100;
            clearInterval(preloaderInterval);
            finishPreloader();
        }
        if (counterEl) counterEl.textContent = progress + '%';
    }, 30);

    function finishPreloader() {
        const tl = gsap.timeline();
        tl.to('.preloader-text', { opacity: 0, y: -20, duration: 0.5 })
          .to('.preloader-counter', { opacity: 0, scale: 1.5, duration: 0.8, ease: 'power3.in' }, '-=0.2')
          .to('#preloader', { height: 0, duration: 1, ease: 'expo.inOut' })
          .call(() => {
              document.body.classList.remove('loading');
              initScrollAnimations();
          }, null, '-=0.5');

        // Hero Title Animation
        tl.to('#hero .char', {
            y: 0,
            opacity: 1,
            stagger: 0.05,
            duration: 1.5,
            ease: 'expo.out'
        }, '-=0.5');

        tl.from('.hero-subtitle', { opacity: 0, y: 20, duration: 1 }, '-=1');
        tl.from('.scroll-down', { opacity: 0, duration: 1 }, '-=0.5');
    }

    function initScrollAnimations() {
        // About Text Scrubbing Effect
        const aboutWords = document.querySelectorAll('.about-text .word');
        if (aboutWords.length > 0) {
            gsap.fromTo(aboutWords, 
                { color: 'var(--color-gray)' },
                {
                    color: 'var(--color-text)',
                    stagger: 0.1,
                    scrollTrigger: {
                        trigger: '.about-section',
                        start: 'top 70%',
                        end: 'bottom 50%',
                        scrub: true
                    }
                }
            );
        }

        // Stats Reveal
        gsap.from('.stat', {
            scrollTrigger: {
                trigger: '.stats-row',
                start: 'top 85%'
            },
            y: 50,
            opacity: 0,
            stagger: 0.2,
            duration: 1,
            ease: 'power3.out'
        });

        // Section Headings Reveal
        document.querySelectorAll('.section-heading, .contact-title').forEach(heading => {
            const chars = heading.querySelectorAll('.char');
            gsap.to(chars, {
                scrollTrigger: {
                    trigger: heading,
                    start: 'top 85%',
                },
                y: 0,
                opacity: 1,
                stagger: 0.02,
                duration: 1,
                ease: 'power4.out'
            });
        });

        // Portfolio Parallax
        document.querySelectorAll('.work-item').forEach(item => {
            const img = item.querySelector('.work-image');
            gsap.to(img, {
                y: '-20%',
                ease: 'none',
                scrollTrigger: {
                    trigger: item,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            });
        });
    }
});
