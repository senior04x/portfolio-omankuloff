document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('canvas-container');
    if (!container || typeof THREE === 'undefined') return;

    // Scene setup
    const scene = new THREE.Scene();
    
    // Setup Camera
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    let controls;
    
    function updateCamera() {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (window.innerWidth > 1024) {
            camera.position.set(0, 0, 5); 
            if (controls) controls.target.set(0, 0, 0);
            camera.clearViewOffset();
        } else {
            camera.position.set(0, 0, 6);
            if (controls) controls.target.set(0, 0, 0);
            camera.setViewOffset(w, h, 0, -h * 0.25, w, h);
        }
    }
    updateCamera();

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // Disable zoom to prevent shrinking on scroll
    controls.enablePan = false;
    controls.autoRotate = false; 
    controls.minPolarAngle = Math.PI / 2.5; 
    controls.maxPolarAngle = Math.PI / 1.5;

    // Lighting 
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2); 
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
    mainLight.position.set(5, 5, 5);
    scene.add(mainLight);

    const rimLight = new THREE.DirectionalLight(0xd1a88a, 2.0); 
    rimLight.position.set(-5, 2, -5);
    scene.add(rimLight);

    // Interaction variables
    let loadedModel = null;
    let clock = new THREE.Clock();
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationY = -Math.PI / 2.5; // Initial rotation facing camera slightly left
    let targetRotationX = 0;
    let baseModelY = 0;

    document.addEventListener('mousemove', (event) => {
        // Normalize mouse coordinates from -1 to 1
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    // Load Model
    const loader = new THREE.GLTFLoader();
    
    // Loading Indicator
    const loadingText = document.createElement('div');
    loadingText.style.position = 'absolute';
    loadingText.style.top = '50%';
    loadingText.style.left = '50%';
    loadingText.style.transform = 'translate(-50%, -50%)';
    loadingText.style.color = 'var(--accent-color)';
    loadingText.style.fontFamily = 'Anton, sans-serif';
    loadingText.style.fontSize = '2rem';
    loadingText.textContent = '0%';
    container.appendChild(loadingText);

    loader.load(
        'plush doll 3d model.glb',
        function (gltf) {
            const model = gltf.scene;
            loadedModel = model;
            
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3()).length();
            const center = box.getCenter(new THREE.Vector3());
            
            model.position.x += (model.position.x - center.x);
            model.position.y += (model.position.y - center.y);
            model.position.z += (model.position.z - center.z);
            
            const targetSize = 3.5; 
            const scale = targetSize / size;
            model.scale.set(scale, scale, scale);

            // Set base initial rotation (facing camera)
            model.rotation.y = targetRotationY;
            baseModelY = model.position.y;

            scene.add(model);
            
            if(loadingText.parentNode) {
                loadingText.parentNode.removeChild(loadingText);
            }
        },
        function (xhr) {
            if (xhr.total > 0) {
                loadingText.textContent = `${Math.round(xhr.loaded / xhr.total * 100)}%`;
            }
        },
        function (error) {
            console.error('Error loading 3D model:', error);
            loadingText.textContent = 'Error';
        }
    );

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        
        if (loadedModel) {
            const time = clock.getElapsedTime();
            // Subtle floating effect (up and down gently)
            loadedModel.position.y = baseModelY + Math.sin(time * 2.5) * 0.05;
            
            // Mouse parallax rotation (looks at cursor)
            let finalTargetY = targetRotationY + (mouseX * 0.5);
            let finalTargetX = targetRotationX + (mouseY * 0.2);
            
            loadedModel.rotation.y += (finalTargetY - loadedModel.rotation.y) * 0.05;
            loadedModel.rotation.x += (finalTargetX - loadedModel.rotation.x) * 0.05;
        }

        renderer.render(scene, camera);
    }
    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
        updateCamera();
    });
});
