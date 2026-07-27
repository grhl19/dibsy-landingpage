// script.js
document.addEventListener("DOMContentLoaded", () => {
    const spotsElement = document.getElementById('spots-left');
    let spots = 12;

    setInterval(() => {
        if (Math.random() > 0.85 && spots > 5) {
            spots -= 1;
            spotsElement.textContent = spots;
            spotsElement.style.transform = "scale(1.2)";
            setTimeout(() => {
                spotsElement.style.transform = "scale(1)";
            }, 300);
        }
    }, 12000);

    init3DLeadAnimation();
});

function init3DLeadAnimation() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xFF6B00, 3);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const secondaryLight = new THREE.PointLight(0x7C3AED, 2);
    secondaryLight.position.set(-5, -5, 3);
    scene.add(secondaryLight);

    const coreGeometry = new THREE.IcosahedronGeometry(1.2, 0);
    const coreMaterial = new THREE.MeshStandardMaterial({
        color: 0xFF6B00,
        roughness: 0.2,
        metalness: 0.8,
        wireframe: false
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(coreMesh);

    const ringGeometry = new THREE.TorusGeometry(2.2, 0.03, 16, 100);
    const ringMaterial = new THREE.MeshStandardMaterial({ color: 0x7C3AED, roughness: 0.5 });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = Math.PI / 3;
    scene.add(ringMesh);

    const particleCount = 45;
    const particleGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const particleMaterial = new THREE.MeshStandardMaterial({
        color: 0x10B981,
        emissive: 0x10B981,
        emissiveIntensity: 0.5
    });

    const particles = [];
    for (let i = 0; i < particleCount; i++) {
        const mesh = new THREE.Mesh(particleGeometry, particleMaterial);
        
        const radius = 3.5 + Math.random() * 2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);

        mesh.userData = {
            radius: radius,
            theta: theta,
            phi: phi,
            speed: 0.008 + Math.random() * 0.012,
            initialRadius: radius
        };

        updateParticlePosition(mesh);
        scene.add(mesh);
        particles.push(mesh);
    }

    function updateParticlePosition(p) {
        p.userData.radius -= p.userData.speed;
        if (p.userData.radius < 1.3) {
            p.userData.radius = p.userData.initialRadius;
        }

        const r = p.userData.radius;
        const th = p.userData.theta;
        const ph = p.userData.phi;

        p.position.x = r * Math.sin(ph) * Math.cos(th);
        p.position.y = r * Math.sin(ph) * Math.sin(th);
        p.position.z = r * Math.cos(ph);
    }

    function animate() {
        requestAnimationFrame(animate);

        coreMesh.rotation.x += 0.003;
        coreMesh.rotation.y += 0.005;
        ringMesh.rotation.z += 0.004;

        particles.forEach(p => {
            p.userData.theta += 0.005;
            updateParticlePosition(p);
        });

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}