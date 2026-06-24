// A simple WebGL noise background using Three.js
document.addEventListener("DOMContentLoaded", () => {
    // Check if Three is loaded
    if (typeof THREE === 'undefined') return;

    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        uniform float u_time;
        uniform vec2 u_mouse;
        uniform vec2 u_resolution;
        varying vec2 vUv;

        // Simple noise function
        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
        float snoise(vec2 v) {
            const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
            vec2 i  = floor(v + dot(v, C.yy) );
            vec2 x0 = v -   i + dot(i, C.xx);
            vec2 i1; i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
            vec4 x12 = x0.xyxy + C.xxzz;
            x12.xy -= i1;
            i = mod289(i);
            vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
            vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
            m = m*m; m = m*m;
            vec3 x = 2.0 * fract(p * C.www) - 1.0;
            vec3 h = abs(x) - 0.5;
            vec3 ox = floor(x + 0.5);
            vec3 a0 = x - ox;
            m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
            vec3 g;
            g.x  = a0.x  * x0.x  + h.x  * x0.y;
            g.yz = a0.yz * x12.xz + h.yz * x12.yw;
            return 130.0 * dot(m, g);
        }

        void main() {
            vec2 st = gl_FragCoord.xy / u_resolution.xy;
            st.x *= u_resolution.x / u_resolution.y;

            // Normalize mouse position
            vec2 normMouse = u_mouse / u_resolution;
            normMouse.x *= u_resolution.x / u_resolution.y;

            // Distort based on mouse
            vec2 mouseDist = st - normMouse;
            float d = length(mouseDist);
            vec2 distort = st + mouseDist * exp(-d * 3.0) * 0.1;

            float n = snoise(distort * 2.0 + u_time * 0.2);
            n += 0.5 * snoise(distort * 4.0 - u_time * 0.3);
            
            // Muted, cinematic dark grey/green tones
            vec3 color1 = vec3(0.02, 0.02, 0.02);
            vec3 color2 = vec3(0.08, 0.08, 0.10);
            vec3 color3 = vec3(0.05, 0.07, 0.02);

            vec3 finalColor = mix(color1, color2, n * 0.5 + 0.5);
            finalColor = mix(finalColor, color3, sin(u_time * 0.1) * 0.5 + 0.5);

            gl_FragColor = vec4(finalColor, 1.0);
        }
    `;

    const uniforms = {
        u_time: { value: 0 },
        u_mouse: { value: new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2) },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
    };

    const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // Track mouse with easing
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = window.innerHeight - e.clientY;
    });

    window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        
        // Easing the mouse position
        currentX += (targetX - currentX) * 0.05;
        currentY += (targetY - currentY) * 0.05;
        uniforms.u_mouse.value.set(currentX, currentY);

        uniforms.u_time.value = clock.getElapsedTime();
        renderer.render(scene, camera);
    }
    animate();
});
