document.addEventListener("DOMContentLoaded", () => {
    // Disable on touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const cursor = document.querySelector('.cursor');
    if (!cursor) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    const render = () => {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
        requestAnimationFrame(render);
    };
    render();

    // Hover logic
    const magneticElements = document.querySelectorAll('.magnetic, .work-item, .skill-row');
    
    magneticElements.forEach(el => {
        const text = el.getAttribute('data-cursor-text') || '';
        
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
            cursor.setAttribute('data-text', text);
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
            cursor.setAttribute('data-text', '');
            
            // Reset magnetic position if it was moved (only for true .magnetic elements)
            if (el.classList.contains('magnetic')) {
                gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power2.out' });
            }
        });
        
        el.addEventListener('mousemove', (e) => {
            // Magnetic effect only for elements explicitly marked .magnetic
            if (el.classList.contains('magnetic')) {
                const rect = el.getBoundingClientRect();
                const h = rect.width / 2;
                const w = rect.height / 2;
                const x = e.clientX - rect.left - h;
                const y = e.clientY - rect.top - w;
                
                gsap.to(el, {
                    x: x * 0.2,
                    y: y * 0.2,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            }
        });
    });

    // Handle generic links/buttons that aren't specifically handled above
    const interactables = document.querySelectorAll('a:not(.magnetic), button:not(.magnetic)');
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%) scale(0.5)`;
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%) scale(1)`;
        });
    });
});
