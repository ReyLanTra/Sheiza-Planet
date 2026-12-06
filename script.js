/* =========================================================
   1. INTERAKSI UI & EVENT HANDLER
========================================================= */
const loadingScreen = document.getElementById('loading-screen');
const questionModal = document.getElementById('question-modal');
const guideModal = document.getElementById('guide-modal');
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const btnCloseGuide = document.getElementById('btn-close-guide');
const bgMusic = document.getElementById('bg-music');

setTimeout(() => {
  loadingScreen.style.opacity = '0';
  setTimeout(() => {
    loadingScreen.style.display = 'none';
    questionModal.style.display = 'flex';
  }, 600);
}, 2500);

/* --- TOMBOL "NO WAY" LARI LEBIH JAUH JIKA TERUS DIKLIK --- */
let noClickCount = 0;
function moveNoButton() {
  noClickCount++;
  const distanceMultiplier = 180 + (noClickCount * 60);
  const x = (Math.random() - 0.5) * distanceMultiplier;
  const y = (Math.random() - 0.5) * distanceMultiplier;
  btnNo.style.transform = `translate(${x}px, ${y}px)`;
}

btnNo.addEventListener('mouseover', moveNoButton);
btnNo.addEventListener('touchstart', (e) => {
  e.preventDefault();
  moveNoButton();
});
btnNo.addEventListener('click', moveNoButton);

/* --- TOMBOL "OF COURSE" PLAY AUDIO --- */
btnYes.addEventListener('click', () => {
  if (bgMusic) {
    bgMusic.play().catch(err => console.log('Audio autoplay blocked:', err));
  }

  questionModal.style.opacity = '0';
  setTimeout(() => {
    questionModal.style.display = 'none';
    guideModal.style.display = 'flex';
  }, 400);
});

btnCloseGuide.addEventListener('click', () => {
  guideModal.style.display = 'none';
});

/* =========================================================
   2. CANVAS TEXTURE FOR ROUND PARTICLES
========================================================= */
function createCircleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.beginPath();
  ctx.arc(32, 32, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}
const circleTexture = createCircleTexture();

/* =========================================================
   3. THREE.JS SCENE SETUP
========================================================= */
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050508, 0.0008);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 22, 48);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('canvas-container').appendChild(renderer.domElement);

/* --- KONTROL KAMERA --- */
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false; 
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN
};

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

/* --- PLANET PARTIKEL BERGETAR --- */
const planetRadius = 4.2;
const planetParticleCount = 8000;
const planetGeo = new THREE.BufferGeometry();
const planetBasePositions = new Float32Array(planetParticleCount * 3);
const planetCurrentPositions = new Float32Array(planetParticleCount * 3);

for (let i = 0; i < planetParticleCount; i++) {
  const u = Math.random();
  const v = Math.random();
  const theta = u * 2.0 * Math.PI;
  const phi = Math.acos(2.0 * v - 1.0);
  const r = planetRadius + (Math.random() - 0.5) * 0.15;

  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);

  planetBasePositions[i * 3] = x;
  planetBasePositions[i * 3 + 1] = y;
  planetBasePositions[i * 3 + 2] = z;

  planetCurrentPositions[i * 3] = x;
  planetCurrentPositions[i * 3 + 1] = y;
  planetCurrentPositions[i * 3 + 2] = z;
}

planetGeo.setAttribute('position', new THREE.BufferAttribute(planetCurrentPositions, 3));

const planetMat = new THREE.PointsMaterial({
  color: 0xa855f7,
  size: 0.18,
  map: circleTexture,
  transparent: true,
  opacity: 0.9,
  alphaTest: 0.01
});

const planetPoints = new THREE.Points(planetGeo, planetMat);
scene.add(planetPoints);

/* --- CINCIN PLANET --- */
const ringParticleCount = 28000;
const ringInnerRadius = 6.2;
const ringOuterRadius = 38.0;

const ringGeometry = new THREE.BufferGeometry();
const ringPositions = new Float32Array(ringParticleCount * 3);
const ringColors = new Float32Array(ringParticleCount * 3);

const colorP1 = new THREE.Color(0xd8b4fe);
const colorP2 = new THREE.Color(0xa855f7);
const colorP3 = new THREE.Color(0xec4899);

for (let i = 0; i < ringParticleCount; i++) {
  const r = ringInnerRadius + Math.sqrt(Math.random()) * (ringOuterRadius - ringInnerRadius);
  const theta = Math.random() * Math.PI * 2;

  ringPositions[i * 3] = r * Math.cos(theta);
  ringPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
  ringPositions[i * 3 + 2] = r * Math.sin(theta);

  let mixed;
  if (Math.random() < 0.6) {
    mixed = colorP1.clone().lerp(colorP2, Math.random());
  } else {
    mixed = colorP2.clone().lerp(colorP3, Math.random());
  }

  ringColors[i * 3] = mixed.r;
  ringColors[i * 3 + 1] = mixed.g;
  ringColors[i * 3 + 2] = mixed.b;
}

ringGeometry.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
ringGeometry.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));

const ringMaterial = new THREE.PointsMaterial({
  size: 0.2,
  map: circleTexture,
  vertexColors: true,
  transparent: true,
  opacity: 0.85,
  alphaTest: 0.01
});

const ringPoints = new THREE.Points(ringGeometry, ringMaterial);
scene.add(ringPoints);

/* --- FOTO DI ATAS CINCIN --- */
const customPhotos = [
  'image/image1.jpg',
  'image/image2.jpg',
  'image/image3.jpg',
  'image/image4.jpg',
  'image/image5.jpg',
  'image/image6.jpg',
  'image/image7.jpg',
  'image/image8.jpg',
  'image/image9.jpg',
  'image/image10.jpg',
  'image/image11.jpg',
  'image/image12.jpg',
  'image/image13.jpg',
  'image/image14.jpg',
  'image/image15.jpg',
  'image/image16.jpg',
  'image/image17.jpg',
  'image/image18.jpg',
  'image/image19.jpg',
  'image/image20.jpg',
  'image/image21.jpg',
  'image/image22.jpg',
  'image/image23.jpg',
  'image/image24.jpg',
  'image/image25.jpg',
  'image/image26.jpg',
  'image/image27.jpg',
  'image/image28.jpg',
  'image/image29.jpg',
  'image/image30.jpg',
  'image/image31.jpg',
  'image/image32.jpg',
  'image/image33.jpg',
  'image/image34.jpg',
  'image/image35.jpg'
];

const textureLoader = new THREE.TextureLoader();
const totalPhotoSprites = 180;
const photoGroup = new THREE.Group();

const loadedTextures = customPhotos.map(url => {
  return textureLoader.load(url, (texture) => {
    const image = texture.image;
    if (image && image.width && image.height) {
      const aspectRatio = image.width / image.height;
      const baseScale = 1.1;

      photoGroup.children.forEach(sprite => {
        if (sprite.material.map === texture) {
          sprite.scale.set(baseScale * aspectRatio, baseScale, 1);
        }
      });
    }
  });
});

for (let i = 0; i < totalPhotoSprites; i++) {
  const photoUrl = customPhotos[i % customPhotos.length];
  const texture = loadedTextures[i % loadedTextures.length];
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);

  sprite.userData = { url: photoUrl }; // Simpan URL foto asli

  const r = ringInnerRadius + 1 + Math.random() * (ringOuterRadius - ringInnerRadius - 2.5);
  const theta = Math.random() * Math.PI * 2;

  sprite.position.x = r * Math.cos(theta);
  sprite.position.z = r * Math.sin(theta);
  sprite.position.y = (Math.random() - 0.5) * 1.2;

  sprite.scale.set(1.1, 1.1, 1);
  photoGroup.add(sprite);
}
scene.add(photoGroup);

/* --- BINTANG BACKGROUND --- */
const starCount = 3500;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
  const vec = new THREE.Vector3(
    (Math.random() - 0.5) * 2,
    (Math.random() - 0.5) * 2,
    (Math.random() - 0.5) * 2
  ).normalize();

  const dist = 30 + Math.random() * 270;
  vec.multiplyScalar(dist);

  starPos[i * 3] = vec.x;
  starPos[i * 3 + 1] = vec.y;
  starPos[i * 3 + 2] = vec.z;
}

starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xf43f5e,
  size: 0.32,
  map: circleTexture,
  transparent: true,
  opacity: 0.8,
  alphaTest: 0.01
});
scene.add(new THREE.Points(starGeo, starMat));

/* --- TEKS 3D --- */
const fontLoader = new THREE.FontLoader();
fontLoader.load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/fonts/helvetiker_regular.typeface.json', (font) => {
  const textGeo = new THREE.TextGeometry('Only For You Martsezha Adhelya Pertiwi ', {
    font: font,
    size: 1.2,
    height: 0.2,
    curveSegments: 12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02
  });

  textGeo.center();

  const textMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.5
  });

  const textMesh = new THREE.Mesh(textGeo, textMat);
  textMesh.position.set(0, 9.5, 0);
  scene.add(textMesh);
});

/* =========================================================
   4. FULLSCREEN PHOTO VIEWER & GESTURE LOGIC
========================================================= */
const photoViewerModal = document.getElementById('photo-viewer-modal');
const viewerImg = document.getElementById('viewer-img');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomReset = document.getElementById('btn-zoom-reset');
const btnViewerClose = document.getElementById('btn-viewer-close');

let imgScale = 1;
let imgPanX = 0;
let imgPanY = 0;

function updateImgTransform() {
  viewerImg.style.transform = `translate(${imgPanX}px, ${imgPanY}px) scale(${imgScale})`;
}

function openPhotoViewer(url) {
  viewerImg.src = url;
  imgScale = 1;
  imgPanX = 0;
  imgPanY = 0;
  updateImgTransform();
  photoViewerModal.style.display = 'flex';
}

function closePhotoViewer() {
  photoViewerModal.style.display = 'none';
  viewerImg.src = '';
}

btnViewerClose.addEventListener('click', closePhotoViewer);
btnZoomReset.addEventListener('click', () => {
  imgScale = 1;
  imgPanX = 0;
  imgPanY = 0;
  updateImgTransform();
});

btnZoomIn.addEventListener('click', () => {
  imgScale = Math.min(imgScale + 0.3, 5);
  updateImgTransform();
});

btnZoomOut.addEventListener('click', () => {
  imgScale = Math.max(imgScale - 0.3, 0.5);
  updateImgTransform();
});

/* --- TOUCH GESTURE: GESER 2 JARI (PAN) & PINCH TO ZOOM --- */
let initialTouchDist = 0;
let initialScale = 1;
let touchStartCenter = { x: 0, y: 0 };
let initialPan = { x: 0, y: 0 };

photoViewerModal.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    e.preventDefault();
    const t1 = e.touches[0];
    const t2 = e.touches[1];

    initialTouchDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    initialScale = imgScale;

    touchStartCenter = {
      x: (t1.clientX + t2.clientX) / 2,
      y: (t1.clientY + t2.clientY) / 2
    };

    initialPan = { x: imgPanX, y: imgPanY };
  }
}, { passive: false });

photoViewerModal.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2) {
    e.preventDefault();
    const t1 = e.touches[0];
    const t2 = e.touches[1];

    // 1. Pinch to Zoom
    const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    if (initialTouchDist > 0) {
      const factor = dist / initialTouchDist;
      imgScale = Math.min(Math.max(initialScale * factor, 0.5), 5);
    }

    // 2. Geser 2 Jari (Pan)
    const currentCenter = {
      x: (t1.clientX + t2.clientX) / 2,
      y: (t1.clientY + t2.clientY) / 2
    };

    imgPanX = initialPan.x + (currentCenter.x - touchStartCenter.x);
    imgPanY = initialPan.y + (currentCenter.y - touchStartCenter.y);

    updateImgTransform();
  }
}, { passive: false });

/* =========================================================
   5. DETEKSI KLIK / TAP FOTO (RAYCASTER) & TRIPLE TAP
========================================================= */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let isCinematicActive = false;
let cinematicTime = 0;

function toggleCinematicCamera() {
  isCinematicActive = !isCinematicActive;
  if (isCinematicActive) {
    cinematicTime = 0;
  } else {
    controls.enabled = true;
  }
}

// Logic Ketuk / Klik
let tapCount = 0;
let tapTimeout = null;

let photoTapCount = 0;
let photoTapTimeout = null;
let lastTappedPhotoUrl = null;

function checkPhotoIntersect(clientX, clientY) {
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(photoGroup.children);

  if (intersects.length > 0) {
    const clickedSprite = intersects[0].object;
    if (clickedSprite.userData && clickedSprite.userData.url) {
      return clickedSprite.userData.url;
    }
  }
  return null;
}

/* --- EVENT FOR DESKTOP (CLICK 1X UNTUK FOTO) --- */
window.addEventListener('click', (e) => {
  // Abaikan event klik jika dipicu oleh layar sentuh
  if (e.pointerType === 'touch' || 'ontouchstart' in window) return;
  if (guideModal.style.display === 'flex' || questionModal.style.display === 'flex' || photoViewerModal.style.display === 'flex') return;

  const photoUrl = checkPhotoIntersect(e.clientX, e.clientY);

  if (photoUrl) {
    // Pada PC, 1x klik langsung buka foto full screen
    openPhotoViewer(photoUrl);
    tapCount = 0;
    clearTimeout(tapTimeout);
    return;
  }

  // Klik 3x untuk kamera sinematik
  tapCount++;
  clearTimeout(tapTimeout);

  if (tapCount === 3) {
    toggleCinematicCamera();
    tapCount = 0;
  } else {
    tapTimeout = setTimeout(() => {
      tapCount = 0;
    }, 400);
  }
});

/* --- EVENT FOR MOBILE / TOUCHSCREEN (DOUBLE TAP UNTUK FOTO) --- */
window.addEventListener('touchend', (e) => {
  if (guideModal.style.display === 'flex' || questionModal.style.display === 'flex' || photoViewerModal.style.display === 'flex') return;
  if (!e.changedTouches || e.changedTouches.length === 0) return;

  const touch = e.changedTouches[0];
  const photoUrl = checkPhotoIntersect(touch.clientX, touch.clientY);

  if (photoUrl) {
    // Jika foto yang ditap sama dalam rentang waktu singkat -> Double Tap
    if (lastTappedPhotoUrl === photoUrl) {
      photoTapCount++;
    } else {
      photoTapCount = 1;
      lastTappedPhotoUrl = photoUrl;
    }

    clearTimeout(photoTapTimeout);

    if (photoTapCount === 2) {
      openPhotoViewer(photoUrl);
      photoTapCount = 0;
      lastTappedPhotoUrl = null;
      tapCount = 0;
      clearTimeout(tapTimeout);
      return;
    } else {
      photoTapTimeout = setTimeout(() => {
        photoTapCount = 0;
        lastTappedPhotoUrl = null;
      }, 350); // Batas waktu antara tap 1 dan tap 2 (350ms)
    }
  } else {
    // Jika tap di luar foto, reset tracker photo tap
    photoTapCount = 0;
    lastTappedPhotoUrl = null;
  }

  // Triple tap untuk kamera sinematik di mobile
  tapCount++;
  clearTimeout(tapTimeout);

  if (tapCount === 3) {
    toggleCinematicCamera();
    tapCount = 0;
  } else {
    tapTimeout = setTimeout(() => {
      tapCount = 0;
    }, 400);
  }
});

/* =========================================================
   6. MAIN ANIMATION LOOP
========================================================= */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  // 1. Planet Vibration
  const positions = planetGeo.attributes.position.array;
  for (let i = 0; i < planetParticleCount; i++) {
    const i3 = i * 3;
    const jitter = (Math.random() - 0.5) * 0.06;
    positions[i3] = planetBasePositions[i3] + jitter;
    positions[i3 + 1] = planetBasePositions[i3 + 1] + jitter;
    positions[i3 + 2] = planetBasePositions[i3 + 2] + jitter;
  }
  planetGeo.attributes.position.needsUpdate = true;

  // 2. Rotasi Cincin & Foto
  ringPoints.rotation.y += 0.0025;
  photoGroup.rotation.y += 0.0025;
  planetPoints.rotation.y += 0.0012;

  // 3. Pergerakan Kamera Sinematik (Dipercepat 3x: 0.005 -> 0.015)
  if (isCinematicActive) {
    controls.enabled = false;
    cinematicTime += 0.015;

    const radius = 30 + Math.sin(cinematicTime * 0.5) * 12;
    camera.position.x = Math.sin(cinematicTime) * radius;
    camera.position.z = Math.cos(cinematicTime) * radius;
    camera.position.y = 4 + Math.sin(cinematicTime * 0.8) * 14; 

    camera.lookAt(0, 3, 0);
  } else {
    controls.update();
  }

  renderer.render(scene, camera);
}
animate();

// Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
