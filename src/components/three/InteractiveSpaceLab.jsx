import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles, Target } from 'lucide-react'

const LAB_CONFIG = {
  'Space & Time': {
    mode: 'spacetime',
    badge: 'Interactive 3D Physics Lab',
    title: 'Spacetime Curvature & Time Dilation Simulator',
    subtitle:
      'ลากหมุนมุมกล้อง 3 มิติ ปรับมวลหรือระยะห่างจากขอบฟ้าเหตุการณ์ แล้วสังเกตนาฬิกาทั้งสองเรือนที่เดินด้วยความเร็วต่างกันจริง',
    sliderA: { label: 'Black Hole Mass', min: 1, max: 10, step: 0.1, unit: 'M☉', defaultValue: 5.5 },
    sliderB: { label: 'Observer Distance', min: 1.15, max: 8, step: 0.05, unit: 'rₛ', defaultValue: 3.2 },
    presets: [
      { label: 'วงโคจรปลอดภัย', a: 4.0, b: 6.0 },
      { label: 'Photon Sphere (1.5 rₛ)', a: 6.0, b: 1.5 },
      { label: 'ใกล้ขอบฟ้าเหตุการณ์', a: 9.0, b: 1.18 },
    ],
    mission: {
      prompt: 'ภารกิจ: ลองดึงระยะทางให้เวลาบนโลกเดินเร็วกว่าคุณอย่างน้อย 2 เท่า (1 hr here ≥ 2.00 hrs Earth)',
      success: 'สำเร็จ! เมื่อเข้าใกล้กว่า 1.33 rₛ ค่า √(1 - rₛ/r) จะต่ำกว่า 0.5 ทำให้เวลาของคุณเดินช้ากว่าโลกเกินครึ่งจริงๆ',
    },
  },
  Engineering: {
    mode: 'optics',
    badge: 'Interactive 3D Optics Lab',
    title: 'JWST 18-Segment Gold Mirror Calibration',
    subtitle:
      'ลากหมุนกระจกหกเหลี่ยมทองคำ 18 แผ่นใน 3 มิติ ทดลองจูนความเรียบระดับนาโนเมตรและเปลี่ยนช่วงความยาวคลื่นอินฟราเรด',
    sliderA: { label: 'Mirror Calibration', min: 0, max: 100, step: 1, unit: '%', defaultValue: 62 },
    sliderB: { label: 'Infrared Wavelength', min: 0.6, max: 28, step: 0.2, unit: 'µm', defaultValue: 2.4 },
    presets: [
      { label: 'เพิ่งกางกระจก', a: 20, b: 2.0 },
      { label: 'โฟกัส NIRCam', a: 100, b: 2.2 },
      { label: 'โหมดเย็นจัด MIRI', a: 100, b: 18.0 },
    ],
    mission: {
      prompt: 'ภารกิจ: จูนกระจกให้คลาดเคลื่อนต่ำกว่า 20 nm และสลับช่วงคลื่นเข้าสู่กล้อง MIRI (> 5 µm)',
      success: 'สำเร็จ! กระจกทั้ง 18 แผ่นรวมแสงเข้าจุดโฟกัสเดียวพร้อมทำงานในย่าน Mid-Infrared ที่อุณหภูมิ 7 เคลวินแล้ว',
    },
  },
  Design: {
    mode: 'galaxy',
    badge: 'Interactive 3D Spectral Lab',
    title: 'Spiral Galaxy Geometry & Chromatic Mapping',
    subtitle:
      'ลากหมุนกาแล็กซี 4,000 ดาวใน 3 มิติ ปรับความบิดเกลียวของแขนกังหัน และสลับย่านความยาวคลื่นการลงสีภาพดาราศาสตร์',
    sliderA: { label: 'Spiral Arm Winding', min: 0.8, max: 4.5, step: 0.05, unit: 'rad', defaultValue: 2.1 },
    sliderB: { label: 'Spectral Shift', min: 0, max: 100, step: 1, unit: '%', defaultValue: 25 },
    presets: [
      { label: 'Optical (แสงปกติ)', a: 1.8, b: 10 },
      { label: 'NIRCam (ทอง-น้ำเงิน)', a: 2.8, b: 50 },
      { label: 'MIRI (ฝุ่นอุ่นสีแดง)', a: 3.8, b: 90 },
    ],
    mission: {
      prompt: 'ภารกิจ: บิดแขนกังหันให้แน่นเกิน 3.5 rad และสลับแผนที่สีเข้าสู่ย่าน MIRI (≥ 67%)',
      success: 'สำเร็จ! การลงสีแบบ Chromatic Mapping ช่วยให้เรามองเห็นแนวฝุ่นและก๊าซอุ่นตามแขนกังหันที่ตามนุษย์ปกติมองไม่เห็น',
    },
  },
}

const formatClock = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const tenths = Math.floor((seconds * 10) % 10)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`
}

// Custom GLSL: Anti-aliased circular fading spacetime grid with depth glow
const SPACETIME_GRID_VERT = `
  uniform float uDepth;
  varying vec2 vWorldXZ;
  varying float vWell;

  void main() {
    vec3 p = position;
    float r = length(p.xz);
    float y = -uDepth / sqrt(r * r + 0.55);
    p.y = max(-3.8, y);
    vWorldXZ = p.xz;
    vWell = clamp(-p.y / max(0.8, uDepth * 1.15), 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const SPACETIME_GRID_FRAG = `
  precision highp float;
  uniform float uTime;
  varying vec2 vWorldXZ;
  varying float vWell;

  void main() {
    float r = length(vWorldXZ);
    float radialFade = smoothstep(6.6, 2.2, r);
    float innerCut = smoothstep(0.45, 0.85, r);

    // Clean Cartesian grid lines (no diagonal triangulation!)
    vec2 coord = vWorldXZ * 1.25;
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.001));
    float cartLine = 1.0 - min(min(grid.x, grid.y), 1.0);

    // Concentric polar gravity rings
    float ringCoord = r * 1.15;
    float ringDist = abs(fract(ringCoord - 0.5) - 0.5) / max(fwidth(ringCoord), 0.001);
    float polarLine = 1.0 - min(ringDist, 1.0);

    float line = max(cartLine * 0.78, polarLine * 0.65);

    // Subtle energy pulse rippling inward toward the horizon
    float pulse = 0.86 + 0.14 * sin(r * 3.2 + uTime * 2.2);

    vec3 outerCol = vec3(0.24, 0.36, 0.68);   // Deep cosmic sapphire
    vec3 midCol   = vec3(0.96, 0.62, 0.14);   // Warm amber gold
    vec3 coreCol  = vec3(1.00, 0.96, 0.82);   // Blazing ivory-gold

    vec3 col = mix(outerCol, midCol, smoothstep(0.12, 0.65, vWell));
    col = mix(col, coreCol, smoothstep(0.62, 1.0, vWell));

    // Soft glowing well fill + crisp grid lines
    float fillAlpha = vWell * 0.14 * radialFade * innerCut;
    float lineAlpha = line * (0.28 + 0.72 * vWell) * pulse * radialFade * innerCut;
    float alpha = clamp(fillAlpha + lineAlpha, 0.0, 0.95);

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col * (0.9 + 0.45 * vWell), alpha);
  }
`

// Custom GLSL: Fresnel Photon-Ring Halo around Event Horizon
const FRESNEL_HALO_VERT = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRESNEL_HALO_FRAG = `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndotv = max(0.0, dot(vNormal, vViewDir));
    float rim = pow(1.0 - ndotv, 2.8);
    float razor = pow(1.0 - ndotv, 7.5);
    vec3 col = mix(vec3(0.96, 0.56, 0.10), vec3(1.0, 0.97, 0.86), razor);
    float alpha = clamp(rim * 0.92 + razor * 0.6, 0.0, 1.0);
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`

// Custom GLSL: Translucent silky accretion disk (subtle, never obscures the gravity well)
const ACCRETION_DISK_VERT = `
  varying vec2 vLocal;
  void main() {
    vLocal = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ACCRETION_DISK_FRAG = `
  precision highp float;
  uniform float uTime;
  varying vec2 vLocal;

  void main() {
    float r = length(vLocal);
    float normR = clamp((r - 0.92) / 1.48, 0.0, 1.0);
    float innerFade = smoothstep(0.92, 1.08, r);
    float outerFade = smoothstep(2.40, 1.30, r);

    float ang = atan(vLocal.y, vLocal.x);
    float swirl = 0.55
      + 0.25 * sin(ang * 3.0 - uTime * 1.4 + r * 5.0)
      + 0.20 * sin(ang * 5.0 - uTime * 2.1 - r * 3.5);

    vec3 innerCol = vec3(1.00, 0.93, 0.72);
    vec3 outerCol = vec3(0.88, 0.42, 0.08);
    vec3 col = mix(innerCol, outerCol, pow(normR, 0.85));

    float alpha = innerFade * outerFade * swirl * 0.36;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`

// Custom GLSL: Soft radial-glow circular particles (stars, bokeh)
const SOFT_POINT_VERT = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (280.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const SOFT_POINT_FRAG = `
  precision highp float;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 26.0);
    float halo = exp(-d * d * 7.5) * 0.45;
    float alpha = clamp(core + halo, 0.0, 1.0);
    gl_FragColor = vec4(vColor * (1.0 + core * 0.6), alpha);
  }
`

const getSpectralColor = (shift, radiusRatio) => {
  const t = shift / 100
  const color = new THREE.Color()
  if (t < 0.5) {
    const k = t * 2
    const cCore = new THREE.Color(0xfff7e0).lerp(new THREE.Color(0xfde68a), k)
    const cArm = new THREE.Color(0x60a5fa).lerp(new THREE.Color(0xf59e0b), k)
    color.copy(cCore).lerp(cArm, Math.min(1, radiusRatio * 1.15))
  } else {
    const k = (t - 0.5) * 2
    const cCore = new THREE.Color(0xfde68a).lerp(new THREE.Color(0xffedd5), k)
    const cArm = new THREE.Color(0xf59e0b).lerp(new THREE.Color(0xe11d48), k)
    color.copy(cCore).lerp(cArm, Math.min(1, radiusRatio * 1.15))
  }
  return color
}

export function InteractiveSpaceLab({ category = 'Space & Time' }) {
  const config = LAB_CONFIG[category] || LAB_CONFIG['Space & Time']
  const [paramA, setParamA] = useState(config.sliderA.defaultValue)
  const [paramB, setParamB] = useState(config.sliderB.defaultValue)
  const [isPlaying, setIsPlaying] = useState(true)
  const [clocks, setClocks] = useState({ local: 0, earth: 0 })

  const mountRef = useRef(null)
  const stateRef = useRef({
    paramA: config.sliderA.defaultValue,
    paramB: config.sliderB.defaultValue,
    isPlaying: true,
    resetCamera: null,
  })

  useEffect(() => {
    stateRef.current.paramA = paramA
    stateRef.current.paramB = paramB
    stateRef.current.isPlaying = isPlaying
  }, [paramA, paramB, isPlaying])

  // Live Dual Ticking Clocks for Space & Time mode (updates at 10Hz)
  useEffect(() => {
    if (config.mode !== 'spacetime' || !isPlaying) return
    const interval = setInterval(() => {
      const dilation = Math.sqrt(Math.max(0.01, 1 - 1 / stateRef.current.paramB))
      setClocks((prev) => ({
        local: prev.local + 0.1 * dilation,
        earth: prev.earth + 0.1,
      }))
    }, 100)
    return () => clearInterval(interval)
  }, [config.mode, isPlaying])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2)
    const width = container.clientWidth || 640
    const height = container.clientHeight || 400

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)
    renderer.setClearColor(0x020204, 1)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140)

    let yaw = 0.52
    let pitch = 0.44
    let targetYaw = 0.52
    let targetPitch = 0.44
    const camRadius = config.mode === 'optics' ? 7.2 : 8.6
    let dragging = false
    let lastX = 0
    let lastY = 0

    stateRef.current.resetCamera = () => {
      targetYaw = 0.52
      targetPitch = 0.44
    }

    // Deep-space soft circular starfield
    const bgStarCount = isMobile ? 420 : 850
    const bgPos = new Float32Array(bgStarCount * 3)
    const bgCol = new Float32Array(bgStarCount * 3)
    const bgSize = new Float32Array(bgStarCount)
    const starPalette = [
      new THREE.Color(0xbfdbfe),
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xfdba74),
    ]
    for (let i = 0; i < bgStarCount; i += 1) {
      const r = 20 + Math.random() * 34
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      bgPos[i * 3 + 1] = r * Math.cos(phi)
      bgPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const c = starPalette[i % starPalette.length]
      bgCol[i * 3] = c.r
      bgCol[i * 3 + 1] = c.g
      bgCol[i * 3 + 2] = c.b
      bgSize[i] = 0.14 + Math.random() * 0.24
    }
    const bgGeo = new THREE.BufferGeometry()
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3))
    bgGeo.setAttribute('aColor', new THREE.BufferAttribute(bgCol, 3))
    bgGeo.setAttribute('aSize', new THREE.BufferAttribute(bgSize, 1))
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: SOFT_POINT_VERT,
      fragmentShader: SOFT_POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(bgGeo, bgMat))

    const group = new THREE.Group()
    scene.add(group)

    const disposables = [bgGeo, bgMat]
    let updateScene = () => {}

    if (config.mode === 'spacetime') {
      // 1. Custom GLSL Smooth Warped Spacetime Fabric
      const gridGeo = new THREE.PlaneGeometry(13.5, 13.5, 96, 96)
      gridGeo.rotateX(-Math.PI / 2)
      const gridUniforms = {
        uDepth: { value: 0.34 * stateRef.current.paramA },
        uTime: { value: 0 },
      }
      const gridMat = new THREE.ShaderMaterial({
        uniforms: gridUniforms,
        vertexShader: SPACETIME_GRID_VERT,
        fragmentShader: SPACETIME_GRID_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const gridMesh = new THREE.Mesh(gridGeo, gridMat)
      group.add(gridMesh)

      // 2. Pitch-Black Event Horizon Core + Luminous Fresnel Photon Sphere Halo
      const bhGeo = new THREE.SphereGeometry(0.66, 40, 40)
      const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 })
      const bhMesh = new THREE.Mesh(bhGeo, bhMat)
      group.add(bhMesh)

      const haloGeo = new THREE.SphereGeometry(0.84, 40, 40)
      const haloMat = new THREE.ShaderMaterial({
        vertexShader: FRESNEL_HALO_VERT,
        fragmentShader: FRESNEL_HALO_FRAG,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const haloMesh = new THREE.Mesh(haloGeo, haloMat)
      group.add(haloMesh)

      // 3. Subtle Translucent GLSL Accretion Disk (lets the gravity well stay crystal clear)
      const diskGeo = new THREE.RingGeometry(0.92, 2.4, 96, 1)
      diskGeo.rotateX(-Math.PI / 2)
      const diskUniforms = { uTime: { value: 0 } }
      const diskMat = new THREE.ShaderMaterial({
        uniforms: diskUniforms,
        vertexShader: ACCRETION_DISK_VERT,
        fragmentShader: ACCRETION_DISK_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const diskMesh = new THREE.Mesh(diskGeo, diskMat)
      group.add(diskMesh)

      // 4. Delicate Geodesic Orbit Ring + Glowing Observer Probe with Comet Trail
      const orbitSegs = 128
      const orbitPts = new Float32Array(orbitSegs * 3)
      for (let i = 0; i < orbitSegs; i += 1) {
        const a = (i / orbitSegs) * Math.PI * 2
        orbitPts[i * 3] = Math.cos(a)
        orbitPts[i * 3 + 1] = 0
        orbitPts[i * 3 + 2] = Math.sin(a)
      }
      const orbitGeo = new THREE.BufferGeometry()
      orbitGeo.setAttribute('position', new THREE.BufferAttribute(orbitPts, 3))
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.42,
      })
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat)
      group.add(orbitLine)

      const trailCount = 28
      const trailPos = new Float32Array(trailCount * 3)
      const trailCol = new Float32Array(trailCount * 3)
      const trailSize = new Float32Array(trailCount)
      const headCol = new THREE.Color(0xe0f2fe)
      const tailCol = new THREE.Color(0x3b82f6)
      for (let i = 0; i < trailCount; i += 1) {
        const frac = i / (trailCount - 1)
        const c = new THREE.Color().copy(headCol).lerp(tailCol, frac)
        trailCol[i * 3] = c.r * (1 - frac * 0.72)
        trailCol[i * 3 + 1] = c.g * (1 - frac * 0.72)
        trailCol[i * 3 + 2] = c.b * (1 - frac * 0.72)
        trailSize[i] = i === 0 ? 0.72 : (1 - frac) * 0.36
      }
      const trailGeo = new THREE.BufferGeometry()
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
      trailGeo.setAttribute('aColor', new THREE.BufferAttribute(trailCol, 3))
      trailGeo.setAttribute('aSize', new THREE.BufferAttribute(trailSize, 1))
      const trailMat = new THREE.ShaderMaterial({
        vertexShader: SOFT_POINT_VERT,
        fragmentShader: SOFT_POINT_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const probeTrail = new THREE.Points(trailGeo, trailMat)
      group.add(probeTrail)

      disposables.push(
        gridGeo, gridMat, bhGeo, bhMat, haloGeo, haloMat,
        diskGeo, diskMat, orbitGeo, orbitMat, trailGeo, trailMat,
      )

      let probeAngle = 0
      let elapsed = 0
      updateScene = (dt) => {
        if (stateRef.current.isPlaying) elapsed += dt
        const mass = stateRef.current.paramA
        const distRs = stateRef.current.paramB
        const depth = 0.34 * mass
        gridUniforms.uDepth.value = depth
        gridUniforms.uTime.value = elapsed

        const bhScale = 0.62 + mass * 0.045
        bhMesh.scale.setScalar(bhScale)
        haloMesh.scale.setScalar(bhScale)
        const wellCenterY = Math.max(-2.1, -depth * 0.28)
        bhMesh.position.y = wellCenterY
        haloMesh.position.y = wellCenterY

        // Update subtle translucent accretion disk
        diskUniforms.uTime.value = elapsed
        diskMesh.scale.setScalar(0.76 + mass * 0.04)
        diskMesh.position.y = wellCenterY

        // Update observer geodesic orbit + luminous comet trail
        const orbitR = 1.35 + (distRs - 1.15) * 0.62
        const wellY = Math.max(-3.8, -depth / Math.sqrt(orbitR * orbitR + 0.55))
        orbitLine.scale.setScalar(orbitR)
        orbitLine.position.y = wellY + 0.04

        const dilationFactor = Math.sqrt(Math.max(0.05, 1 - 1 / distRs))
        if (stateRef.current.isPlaying) {
          probeAngle += dt * (1.85 / Math.sqrt(orbitR)) * (0.35 + dilationFactor)
        }

        const tAttr = trailGeo.attributes.position
        for (let i = 0; i < trailCount; i += 1) {
          const lagAngle = probeAngle - i * 0.045
          tAttr.setXYZ(
            i,
            Math.cos(lagAngle) * orbitR,
            wellY + 0.08,
            Math.sin(lagAngle) * orbitR,
          )
        }
        tAttr.needsUpdate = true
      }
    } else if (config.mode === 'optics') {
      const amb = new THREE.AmbientLight(0xffffff, 0.45)
      const dir1 = new THREE.DirectionalLight(0xfde68a, 2.8)
      dir1.position.set(5, 6, 7)
      const dir2 = new THREE.DirectionalLight(0x60a5fa, 1.2)
      dir2.position.set(-6, -3, 5)
      const rimLight = new THREE.PointLight(0xf59e0b, 3.5, 14)
      rimLight.position.set(0, 0, 3.2)
      scene.add(amb, dir1, dir2, rimLight)

      const hexRadius = 0.54
      const hexGeo = new THREE.CylinderGeometry(hexRadius * 0.94, hexRadius * 0.94, 0.09, 6)
      hexGeo.rotateX(Math.PI / 2)
      const hexMat = new THREE.MeshStandardMaterial({
        color: 0xf6c344,
        metalness: 0.92,
        roughness: 0.16,
      })
      const edgeGeo = new THREE.EdgesGeometry(hexGeo)
      const edgeMat = new THREE.LineBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.55 })

      const segments = []
      const axialCoords = [
        [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1],
        [2, 0], [2, -1], [2, -2], [1, -2], [0, -2], [-1, -1],
        [-2, 0], [-2, 1], [-2, 2], [-1, 2], [0, 2], [1, 1],
      ]
      const dx = Math.sqrt(3) * hexRadius
      axialCoords.forEach(([q, r], idx) => {
        const x = dx * (q + r / 2)
        const y = 1.5 * hexRadius * r
        const seg = new THREE.Mesh(hexGeo, hexMat)
        seg.add(new THREE.LineSegments(edgeGeo, edgeMat))
        seg.position.set(x, y, 0)
        seg.userData = {
          baseZ: -(x * x + y * y) * 0.042,
          randTiltX: Math.sin(idx * 1.7) * 0.36,
          randTiltY: Math.cos(idx * 2.3) * 0.36,
        }
        group.add(seg)
        segments.push(seg)
      })

      // Glowing Focal Flare Point
      const focalPos = new Float32Array([0, 0, 2.75])
      const focalCol = new Float32Array([1.0, 0.92, 0.65])
      const focalSize = new Float32Array([1.35])
      const focalGeo = new THREE.BufferGeometry()
      focalGeo.setAttribute('position', new THREE.BufferAttribute(focalPos, 3))
      focalGeo.setAttribute('aColor', new THREE.BufferAttribute(focalCol, 3))
      focalGeo.setAttribute('aSize', new THREE.BufferAttribute(focalSize, 1))
      const focalMat = new THREE.ShaderMaterial({
        vertexShader: SOFT_POINT_VERT,
        fragmentShader: SOFT_POINT_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const focalFlare = new THREE.Points(focalGeo, focalMat)
      group.add(focalFlare)

      // Converging Photon Rays + Traveling Photon Pulses
      const rayPositions = new Float32Array(segments.length * 2 * 3)
      const rayGeo = new THREE.BufferGeometry()
      rayGeo.setAttribute('position', new THREE.BufferAttribute(rayPositions, 3))
      const rayMat = new THREE.LineBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.42,
      })
      group.add(new THREE.LineSegments(rayGeo, rayMat))

      const pulsePos = new Float32Array(segments.length * 3)
      const pulseCol = new Float32Array(segments.length * 3)
      const pulseSize = new Float32Array(segments.length).fill(0.32)
      const pulseGeo = new THREE.BufferGeometry()
      pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3))
      pulseGeo.setAttribute('aColor', new THREE.BufferAttribute(pulseCol, 3))
      pulseGeo.setAttribute('aSize', new THREE.BufferAttribute(pulseSize, 1))
      const pulseMat = new THREE.ShaderMaterial({
        vertexShader: SOFT_POINT_VERT,
        fragmentShader: SOFT_POINT_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      group.add(new THREE.Points(pulseGeo, pulseMat))

      disposables.push(
        hexGeo, hexMat, edgeGeo, edgeMat,
        focalGeo, focalMat, rayGeo, rayMat, pulseGeo, pulseMat,
      )

      let timeAcc = 0
      updateScene = (dt) => {
        if (stateRef.current.isPlaying) timeAcc += dt
        const cal = stateRef.current.paramA / 100
        const misalign = 1 - cal
        const wlNorm = (stateRef.current.paramB - 0.6) / (28 - 0.6)

        const beamColor = new THREE.Color(0x60a5fa).lerp(
          new THREE.Color(0xf59e0b),
          Math.min(1, wlNorm * 1.4),
        )
        if (wlNorm > 0.5) {
          beamColor.lerp(new THREE.Color(0xef4444), (wlNorm - 0.5) * 2)
        }
        rayMat.color.copy(beamColor)
        rimLight.color.copy(beamColor)

        const fColAttr = focalGeo.attributes.aColor
        fColAttr.setXYZ(0, beamColor.r, beamColor.g, beamColor.b)
        fColAttr.needsUpdate = true
        const fSizeAttr = focalGeo.attributes.aSize
        fSizeAttr.setX(0, 0.95 + cal * 0.75 + Math.sin(timeAcc * 3.5) * 0.08)
        fSizeAttr.needsUpdate = true

        const rAttr = rayGeo.attributes.position
        const pPosAttr = pulseGeo.attributes.position
        const pColAttr = pulseGeo.attributes.aColor

        segments.forEach((seg, idx) => {
          seg.position.z = seg.userData.baseZ + misalign * Math.sin(idx + timeAcc) * 0.24
          seg.rotation.x = seg.userData.randTiltX * misalign
          seg.rotation.y = seg.userData.randTiltY * misalign

          const scatterX = seg.userData.randTiltY * misalign * 1.75
          const scatterY = seg.userData.randTiltX * misalign * 1.75
          rAttr.setXYZ(idx * 2, seg.position.x, seg.position.y, seg.position.z + 0.06)
          rAttr.setXYZ(idx * 2 + 1, scatterX, scatterY, 2.75)

          const tPulse = (timeAcc * 0.75 + idx / segments.length) % 1
          pPosAttr.setXYZ(
            idx,
            THREE.MathUtils.lerp(seg.position.x, scatterX, tPulse),
            THREE.MathUtils.lerp(seg.position.y, scatterY, tPulse),
            THREE.MathUtils.lerp(seg.position.z + 0.06, 2.75, tPulse),
          )
          pColAttr.setXYZ(idx, beamColor.r, beamColor.g, beamColor.b)
        })
        rAttr.needsUpdate = true
        pPosAttr.needsUpdate = true
        pColAttr.needsUpdate = true
      }
    } else {
      // Soft Radial-Glow 4,000-Star Logarithmic Spiral Galaxy
      const count = isMobile ? 2200 : 4000
      const positions = new Float32Array(count * 3)
      const colors = new Float32Array(count * 3)
      const sizes = new Float32Array(count)
      const seeds = []

      for (let i = 0; i < count; i += 1) {
        const radius = Math.pow(Math.random(), 0.75) * 4.5
        const arm = i % 2
        const spread = (Math.random() - 0.5) * (0.28 + radius * 0.12)
        const yOff = (Math.random() - 0.5) * (0.4 * Math.exp(-radius * 0.5) + 0.05)
        seeds.push({ radius, arm, spread, yOff })
        sizes[i] = 0.12 + (1 - radius / 4.5) * 0.28 + Math.random() * 0.1
      }

      const galGeo = new THREE.BufferGeometry()
      galGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      galGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
      galGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
      const galMat = new THREE.ShaderMaterial({
        vertexShader: SOFT_POINT_VERT,
        fragmentShader: SOFT_POINT_FRAG,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const galaxyPoints = new THREE.Points(galGeo, galMat)
      group.add(galaxyPoints)

      // Soft Glowing Galactic Core Bulge
      const coreGeo = new THREE.BufferGeometry()
      coreGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3))
      coreGeo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array([1.0, 0.94, 0.78]), 3))
      coreGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array([2.6]), 1))
      const coreGlow = new THREE.Points(coreGeo, galMat)
      group.add(coreGlow)

      disposables.push(galGeo, coreGeo, galMat)

      let lastWind = -1
      let lastShift = -1
      updateScene = (dt) => {
        if (stateRef.current.isPlaying) {
          galaxyPoints.rotation.y += dt * 0.16
        }
        const wind = stateRef.current.paramA
        const shift = stateRef.current.paramB
        if (wind !== lastWind || shift !== lastShift) {
          lastWind = wind
          lastShift = shift
          const pAttr = galGeo.attributes.position
          const cAttr = galGeo.attributes.aColor
          for (let i = 0; i < count; i += 1) {
            const s = seeds[i]
            const angle = s.arm * Math.PI + s.radius * wind + s.spread
            pAttr.setXYZ(i, Math.cos(angle) * s.radius, s.yOff, Math.sin(angle) * s.radius)
            const col = getSpectralColor(shift, s.radius / 4.5)
            cAttr.setXYZ(i, col.r, col.g, col.b)
          }
          pAttr.needsUpdate = true
          cAttr.needsUpdate = true
        }
      }
    }

    const onPointerDown = (e) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const onPointerMove = (e) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      targetYaw -= dx * 0.008
      targetPitch = Math.max(-1.05, Math.min(1.25, targetPitch + dy * 0.007))
    }
    const onPointerUp = (e) => {
      dragging = false
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    }

    const onResize = () => {
      const w = container.clientWidth || 640
      const h = container.clientHeight || 400
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const dom = renderer.domElement
    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('resize', onResize)

    const timer = new THREE.Timer()
    timer.connect(document)
    let isVisible = true
    let rafId = 0

    const tick = (timestamp) => {
      if (!isVisible) {
        rafId = 0
        return
      }
      timer.update(timestamp)
      const dt = Math.max(0, Math.min(timer.getDelta(), 0.05))

      if (stateRef.current.isPlaying && !dragging) {
        targetYaw += dt * 0.1
      }
      yaw += (targetYaw - yaw) * 0.08
      pitch += (targetPitch - pitch) * 0.08

      camera.position.set(
        camRadius * Math.cos(pitch) * Math.sin(yaw),
        camRadius * Math.sin(pitch),
        camRadius * Math.cos(pitch) * Math.cos(yaw),
      )
      camera.lookAt(0, -0.35, 0)

      updateScene(dt)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible && !rafId) {
          timer.reset()
          rafId = requestAnimationFrame(tick)
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { threshold: 0.05 },
    )
    observer.observe(container)
    rafId = requestAnimationFrame(tick)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(rafId)
      timer.dispose()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', onResize)
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      if (dom.parentNode === container) {
        container.removeChild(dom)
      }
    }
  }, [config.mode])

  // Compute live physics telemetry, dynamic insight, and mission completion
  let telemetry
  let liveInsight
  let missionComplete

  if (config.mode === 'spacetime') {
    const dilation = Math.sqrt(Math.max(0.01, 1 - 1 / paramB))
    const earthHoursNum = 1 / dilation
    const earthHours = earthHoursNum.toFixed(2)
    const redshift = (earthHoursNum - 1).toFixed(2)
    telemetry = [
      { label: 'Time Dilation', value: `${(dilation * 100).toFixed(1)}%` },
      { label: '1 hr here = Earth', value: `${earthHours} hrs` },
      { label: 'Grav. Redshift (z)', value: `+${redshift}` },
    ]
    missionComplete = earthHoursNum >= 2.0
    if (paramB <= 1.35) {
      liveInsight = `เข้าใกล้ขอบฟ้าเหตุการณ์มาก! นาฬิกาของคุณเดินช้าลงเหลือ ${(dilation * 100).toFixed(0)}% — แค่คุณพักอยู่ตรงนี้ 1 ชั่วโมง โลกจะผ่านไปแล้ว ${earthHours} ชั่วโมง`
    } else if (paramB <= 1.8) {
      liveInsight = `คุณกำลังอยู่ที่ย่าน Photon Sphere (ประมาณ 1.5 rₛ) — แรงโน้มถ่วงตรงนี้แรงพอจะดัดแสงให้โคจรรอบหลุมดำเป็นวงกลมได้`
    } else {
      liveInsight = `ระยะนี้ยังค่อนข้างปลอดภัย เวลาเดินใกล้เคียงกับบนโลก ลองดึง Observer Distance เข้าใกล้ 1.2 rₛ แล้วดูนาฬิกาคู่ด้านล่างวิ่งต่างกัน`
    }
  } else if (config.mode === 'optics') {
    const nmError = Math.max(8, Math.round((100 - paramA) * 4.2))
    const band = paramB < 5 ? 'NIRCam' : 'MIRI'
    telemetry = [
      { label: 'Surface Error', value: `${nmError} nm` },
      { label: 'Active Instrument', value: band },
      { label: 'Cryo Temp', value: paramB < 5 ? '40 K' : '7 K' },
    ]
    missionComplete = nmError < 20 && paramB > 5
    if (nmError >= 80) {
      liveInsight = `กระจกทั้ง 18 แผ่นยังเอียงไม่ตรงกัน (คลาดเคลื่อน ${nmError} nm) ทำให้ลำแสงกระจายออกและภาพเบลอ ลองดัน Mirror Calibration ไปที่ 100%`
    } else if (paramB <= 5) {
      liveInsight = `กระจกรวมแสงคมชัดแล้วในย่าน NIRCam (${paramB} µm) เหมาะกับถ่ายดาวฤกษ์และกาแล็กซี — ลองเลื่อนความยาวคลื่นเกิน 5 µm เพื่อสลับไปย่าน MIRI`
    } else {
      liveInsight = `กำลังรับแสงย่าน Mid-Infrared (${paramB} µm) ด้วยหัววัด MIRI ที่เย็นจัด 7 K ทำให้มองทะลุฝุ่นคอสมิกหนาแน่นได้ชัดเจน`
    }
  } else {
    const band = paramB < 33 ? 'Optical' : paramB < 67 ? 'NIRCam' : 'MIRI'
    telemetry = [
      { label: 'Simulated Stars', value: '4,000' },
      { label: 'Pitch Winding', value: `${paramA.toFixed(2)} rad` },
      { label: 'Spectral Map', value: band },
    ]
    missionComplete = paramA >= 3.5 && paramB >= 67
    if (band === 'Optical') {
      liveInsight = 'ย่านแสงตามองเห็น (Optical) — เน้นเห็นดาวฤกษ์สีขาว-น้ำเงินสว่างจ้า แต่กลุ่มฝุ่นมืดจะบังรายละเอียดโครงสร้างด้านใน'
    } else if (band === 'NIRCam') {
      liveInsight = 'ย่าน NIRCam (อินฟราเรดใกล้) — แสงสีทองอำพันเริ่มทะลุผ่านม่านฝุ่น เผยให้เห็นดาวเกิดใหม่ตามแนวแขนกังหัน'
    } else {
      liveInsight = 'ย่าน MIRI (อินฟราเรดกลาง) — เผยโครงกระดูกก๊าซและฝุ่นอุ่นสีส้ม-แดงตลอดแขนกาแล็กซีที่กล้องแสงปกติมองไม่เห็น'
    }
  }

  return (
    <section
      id="interactive-lab"
      className="luxury-card overflow-hidden border border-white/12 bg-zinc-950/90 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
    >
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/8">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] uppercase text-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{config.badge}</span>
          </div>
          <h3 className="section-heading text-lg sm:text-xl text-white">
            {config.title}
          </h3>
          <p className="text-xs text-zinc-400 font-light leading-relaxed max-w-2xl">
            {config.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-200 hover:text-amber-200 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setParamA(config.sliderA.defaultValue)
              setParamB(config.sliderB.defaultValue)
              setClocks({ local: 0, earth: 0 })
              stateRef.current.resetCamera?.()
            }}
            aria-label="Reset simulation"
            className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-200 hover:text-amber-200 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Unobstructed Interactive Three.js 3D Viewport */}
      <div className="relative h-80 sm:h-[420px] w-full bg-[#020204]">
        <div
          ref={mountRef}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Subtle Orbit Hint */}
        <div className="pointer-events-none absolute top-3.5 left-4 glass-pill rounded-full px-3 py-1 text-[10px] tracking-[0.16em] uppercase text-zinc-300">
          Drag to Orbit 3D
        </div>
      </div>

      {/* Dedicated Telemetry Readout Strip (Unobstructed View) */}
      <div className="grid grid-cols-3 divide-x divide-white/8 bg-black/85 border-t border-white/8">
        {telemetry.map((item) => (
          <div key={item.label} className="px-3 sm:px-5 py-3.5 text-center">
            <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-400">
              {item.label}
            </div>
            <div className="text-sm sm:text-base font-semibold text-amber-200 mt-0.5 tabular-nums">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Live Dual Clocks Comparison (Space & Time Mode) */}
      {config.mode === 'spacetime' && (
        <div className="grid grid-cols-2 divide-x divide-white/8 bg-zinc-950/95 border-t border-white/8">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-sky-300/90 font-medium">
              นาฬิกาคุณใกล้หลุมดำ
            </span>
            <span className="font-mono text-sm sm:text-base font-semibold text-sky-200 tabular-nums">
              {formatClock(clocks.local)}
            </span>
          </div>
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-400 font-medium">
              นาฬิกาบนโลก
            </span>
            <span className="font-mono text-sm sm:text-base font-semibold text-white tabular-nums">
              {formatClock(clocks.earth)}
            </span>
          </div>
        </div>
      )}

      {/* Interactive Presets + Sliders + Live Physics Explanation + Mission */}
      <div className="px-6 sm:px-8 py-5 space-y-5 bg-zinc-950/90 border-t border-white/8">
        {/* 1-Click Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-zinc-400 mr-1">ทดลองสถานการณ์:</span>
          {config.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setParamA(preset.a)
                setParamB(preset.b)
              }}
              className="glass-pill rounded-full px-3 py-1 text-[11px] font-medium text-zinc-200 hover:text-amber-200 transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <label className="space-y-2.5 block">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-medium">{config.sliderA.label}</span>
              <span className="text-amber-200 font-mono tabular-nums">
                {paramA} {config.sliderA.unit}
              </span>
            </div>
            <input
              type="range"
              min={config.sliderA.min}
              max={config.sliderA.max}
              step={config.sliderA.step}
              value={paramA}
              onChange={(e) => setParamA(Number(e.target.value))}
              className="w-full h-1.5 rounded-full bg-white/12 accent-amber-200 cursor-pointer"
            />
          </label>

          <label className="space-y-2.5 block">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-medium">{config.sliderB.label}</span>
              <span className="text-amber-200 font-mono tabular-nums">
                {paramB} {config.sliderB.unit}
              </span>
            </div>
            <input
              type="range"
              min={config.sliderB.min}
              max={config.sliderB.max}
              step={config.sliderB.step}
              value={paramB}
              onChange={(e) => setParamB(Number(e.target.value))}
              className="w-full h-1.5 rounded-full bg-white/12 accent-amber-200 cursor-pointer"
            />
          </label>
        </div>

        {/* Dynamic Live Physics Insight */}
        <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-xs font-light text-zinc-200/90 leading-relaxed">
          {liveInsight}
        </div>

        {/* Interactive Hands-on Mission */}
        <div
          className={`rounded-2xl border px-4 py-3 text-xs flex items-start gap-2.5 transition-colors duration-300 ${
            missionComplete
              ? 'border-amber-200/40 bg-amber-200/10 text-amber-100'
              : 'border-white/8 bg-black/50 text-zinc-300'
          }`}
        >
          {missionComplete ? (
            <CheckCircle2 className="w-4 h-4 text-amber-200 shrink-0 mt-0.5" />
          ) : (
            <Target className="w-4 h-4 text-amber-200/80 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">
            {missionComplete ? config.mission.success : config.mission.prompt}
          </span>
        </div>
      </div>
    </section>
  )
}

export default InteractiveSpaceLab
