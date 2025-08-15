// --- SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("#bg-canvas"),
  alpha: true,
  antialias: true,
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(5);

// --- GUI SETUP ---
const gui = new lil.GUI();

// --- SCENE & MATERIAL VARIABLES (to be controlled by GUI) ---
let model, sphereMaterial, metalMaterial;

const settings = {
  backgroundColor: "#111111",
  sphere: {
    color: "#ffffff",
    roughness: 0.8,
    metalness: 0.1,
  },
  metal: {
    color: "#FFD700",
    roughness: 0.2,
    metalness: 1.0,
  },
};

// --- LIGHTING ---
const keyLight = new THREE.PointLight(0xffffff, 2, 100);
keyLight.position.set(0, 5, -9);
const fillLight = new THREE.PointLight(0xffffff, 2, 100);
fillLight.position.set(0, 3, 10);
const backLight = new THREE.PointLight(0xffffff, 0.5, 100);
backLight.position.set(8, -5, -9);
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(keyLight, fillLight, backLight, ambientLight);

// --- MODEL LOADING ---
const loader = new THREE.GLTFLoader();
loader.load("models/sphere_ring.glb", (gltf) => {
  model = gltf.scene;

  // Create materials based on initial settings
  sphereMaterial = new THREE.MeshStandardMaterial({
    color: settings.sphere.color,
    metalness: settings.sphere.metalness,
    roughness: settings.sphere.roughness,
  });
  metalMaterial = new THREE.MeshStandardMaterial({
    color: settings.metal.color,
    metalness: settings.metal.metalness,
    roughness: settings.metal.roughness,
  });

  model.traverse((child) => {
    if (child.isMesh) {
      if (child.name === "Sphere" || child.name === "Sphere_1") {
        child.material = sphereMaterial;
      } else {
        child.material = metalMaterial;
      }
    }
  });

  model.position.y = -10;
  scene.add(model);

  // Animate model into view
  gsap.to(model.position, {
    y: 0,
    duration: 2.5,
    ease: "power3.out",
    delay: 0.5,
  });

  // --- POPULATE GUI AFTER MODEL LOADS ---
  setupGUI();
});

// --- GUI CONTROLS FUNCTION ---
function setupGUI() {
  // Background Color
  const bgFolder = gui.addFolder("Background & Scene");
  bgFolder.addColor(settings, "backgroundColor").onChange((value) => {
    document.body.style.backgroundColor = value;
  });

  // Sphere Material Controls
  const sphereFolder = gui.addFolder("Central Sphere Material");
  sphereFolder.addColor(settings.sphere, "color").onChange((value) => {
    sphereMaterial.color.set(value);
  });
  sphereFolder
    .add(settings.sphere, "roughness", 0, 1, 0.01)
    .onChange((value) => {
      sphereMaterial.roughness = value;
    });
  sphereFolder
    .add(settings.sphere, "metalness", 0, 1, 0.01)
    .onChange((value) => {
      sphereMaterial.metalness = value;
    });

  // Metal Material Controls (Ring & Small Sphere)
  const metalFolder = gui.addFolder("Metal Parts Material");
  metalFolder.addColor(settings.metal, "color").onChange((value) => {
    metalMaterial.color.set(value);
  });
  metalFolder.add(settings.metal, "roughness", 0, 1, 0.01).onChange((value) => {
    metalMaterial.roughness = value;
  });
  metalFolder.add(settings.metal, "metalness", 0, 1, 0.01).onChange((value) => {
    metalMaterial.metalness = value;
  });

  // Lighting Controls
  const lightFolder = gui.addFolder("Lighting");
  const keyLightFolder = lightFolder.addFolder("Key Light (Top Left)");
  keyLightFolder.add(keyLight, "intensity", 0, 10, 0.1);
  keyLightFolder.add(keyLight.position, "x", -20, 20, 0.1).name("position x");
  keyLightFolder.add(keyLight.position, "y", -20, 20, 0.1).name("position y");
  keyLightFolder.add(keyLight.position, "z", -20, 20, 0.1).name("position z");

  const fillLightFolder = lightFolder.addFolder("Fill Light (Front)");
  fillLightFolder.add(fillLight, "intensity", 0, 10, 0.1);
  fillLightFolder.add(fillLight.position, "x", -20, 20, 0.1).name("position x");
  fillLightFolder.add(fillLight.position, "y", -20, 20, 0.1).name("position y");
  fillLightFolder.add(fillLight.position, "z", -20, 20, 0.1).name("position z");

  const backLightFolder = lightFolder.addFolder("Back Light (Bottom Right)");
  backLightFolder.add(backLight, "intensity", 0, 10, 0.1);
  backLightFolder.add(backLight.position, "x", -20, 20, 0.1).name("position x");
  backLightFolder.add(backLight.position, "y", -20, 20, 0.1).name("position y");
  backLightFolder.add(backLight.position, "z", -20, 20, 0.1).name("position z");

  lightFolder
    .add(ambientLight, "intensity", 0, 2, 0.05)
    .name("Ambient Intensity");

  // Camera Controls
  const cameraFolder = gui.addFolder("Camera");
  cameraFolder.add(camera.position, "z", 1, 20, 0.1).name("Zoom");
  cameraFolder
    .add(camera, "fov", 20, 120, 1)
    .name("Field of View")
    .onChange(() => {
      camera.updateProjectionMatrix();
    });
}

// --- MOUSE INTERACTION ---
let mouseX = 0;
document.addEventListener("mousemove", (event) => {
  mouseX = (event.clientX / window.innerWidth) * 2 - 1;
});

// --- RENDER LOOP ---
function animate() {
  requestAnimationFrame(animate);
  if (model) {
    // Subtle continuous rotation
    model.rotation.y += 0.0005;
    // Mouse follow effect (dampened)
    gsap.to(model.rotation, {
      y: model.rotation.y + mouseX * 0.2,
      duration: 1.5,
      ease: "power2.out",
    });
  }
  renderer.render(scene, camera);
}
animate();

// --- RESIZE HANDLER ---
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
});
