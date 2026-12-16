import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Radio, RotateCcw, Sparkles } from 'lucide-react'

const HORIZON_R = 1.9

// Custom GLSL: Flowing radial spacetime waterfall disc with razor-sharp 1.0 r_s Event Horizon ring
const WATERFALL_VERT = `
  varying vec2 vXZ;
  varying float vWell;
  void main() {
    vec3 p = position;
    float r = length(p.xz);
    float y = -2.1 / sqrt(r * r + 0.55);
    p.y = max(-2.4, y);
    vXZ = p.xz;
    vWell = clamp(-p.y / 2.2, 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const WATERFALL_FRAG = `
  precision highp float;
  uniform float uTime;
  uniform float uHorizonR;
  varying vec2 vXZ;
  varying float vWell;

  void main() {
    float r = length(vXZ);
    float outerFade = smoothstep(6.2, 2.4, r);
    float innerCut = smoothstep(0.68, 0.92, r);

    // Subtle concentric rings flowing INWARD like a waterfall
    float flowWave = fract(r * 0.85 + uTime * 0.45);
    float flowRing = smoothstep(0.06, 0.0, abs(flowWave - 0.5));

    // Clean radial meridian spokes
    float ang = atan(vXZ.y, vXZ.x);
    float spokes = smoothstep(0.96, 1.0, abs(cos(ang * 6.0)));

    // Crisp glowing Event Horizon ring at r = uHorizonR
    float ehDist = abs(r - uHorizonR);
    float ehCore = exp(-ehDist * ehDist * 180.0);
    float ehGlow = exp(-ehDist * ehDist * 14.0) * 0.45;

    bool inside = r < uHorizonR;
    vec3 safeCol = vec3(0.28, 0.52, 0.92);
    vec3 trapCol = vec3(0.92, 0.28, 0.38);
    vec3 baseCol = inside ? trapCol : safeCol;

    vec3 col = baseCol * (0.25 + 0.75 * flowRing + 0.35 * spokes);
    col += vec3(1.0, 0.90, 0.62) * (ehCore * 1.45 + ehGlow);

    float alpha = (0.06 + flowRing * 0.28 + spokes * 0.14 + ehCore * 0.95 + ehGlow * 0.5) * outerFade * innerCut;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`

// Custom GLSL: Crisp Fresnel Photon Halo
const HALO_VERT = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const HALO_FRAG = `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndotv = max(0.0, dot(vNormal, vViewDir));
    float rim = pow(1.0 - ndotv, 3.0);
    float razor = pow(1.0 - ndotv, 8.0);
    vec3 col = mix(vec3(0.96, 0.58, 0.12), vec3(1.0, 0.97, 0.86), razor);
    gl_FragColor = vec4(col * 1.35, clamp(rim * 0.9 + razor * 0.6, 0.0, 1.0));
  }
`

const LIGHT_TUBE_VERT = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const LIGHT_TUBE_FRAG = `
  precision highp float;
  uniform vec3 uColor;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = abs(dot(vNormal, vViewDir));
    float core = pow(ndotv, 1.4);
    float tipFade = smoothstep(1.0, 0.18, vUv.x);
    float baseFade = smoothstep(0.0, 0.08, vUv.x);
    float flow = 0.62 + 0.38 * sin(vUv.x * 14.0 - uTime * 5.2);
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.92), core * 0.55);
    float alpha = (0.28 + core * 0.65) * tipFade * baseFade * flow;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col * 1.25, clamp(alpha, 0.0, 0.92));
  }
`

const SOFT_SPARK_VERT = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (260.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`

const SOFT_SPARK_FRAG = `
  precision highp float;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 28.0);
    float halo = exp(-d * d * 7.0) * 0.5;
    gl_FragColor = vec4(vColor * (1.1 + core * 0.7), clamp(core + halo, 0.0, 1.0));
  }
`

export function EventHorizonEscapeLab() {
  const [radiusRs, setRadiusRs] = useState(1.55)
  const [beamsEnabled, setBeamsEnabled] = useState(true)

  const mountRef = useRef(null)
  const stateRef = useRef({
    radiusRs: 1.55,
    beamsEnabled: true,
    resetCamera: null,
  })

  useEffect(() => {
    stateRef.current.radiusRs = radiusRs
    stateRef.current.beamsEnabled = beamsEnabled
  }, [radiusRs, beamsEnabled])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 2)
    const width = container.clientWidth || 640
    const height = container.clientHeight || 340

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)
    renderer.setClearColor(0x020204, 1)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)

    let yaw = 0.32
    let pitch = 0.42
    let targetYaw = 0.32
    let targetPitch = 0.42
    const camDist = 8.4
    let dragging = false
    let lastX = 0
    let lastY = 0

    stateRef.current.resetCamera = () => {
      targetYaw = 0.32
      targetPitch = 0.42
    }

    const group = new THREE.Group()
    group.position.set(-0.6, 0.25, 0)
    scene.add(group)

    // 0. Subtle Deep-Space Starfield Backdrop
    const starCount = isMobile ? 260 : 520
    const starPos = new Float32Array(starCount * 3)
    const starCol = new Float32Array(starCount * 3)
    const starSize = new Float32Array(starCount)
    const starPalette = [
      new THREE.Color(0xbfdbfe),
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xfef3c7),
    ]
    for (let i = 0; i < starCount; i += 1) {
      const r = 18 + Math.random() * 28
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th)
      starPos[i * 3 + 1] = r * Math.cos(ph)
      starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
      const sc = starPalette[i % starPalette.length]
      starCol[i * 3] = sc.r * 0.75
      starCol[i * 3 + 1] = sc.g * 0.75
      starCol[i * 3 + 2] = sc.b * 0.75
      starSize[i] = 0.1 + Math.random() * 0.18
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCol, 3))
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1))
    const sparkMat = new THREE.ShaderMaterial({
      vertexShader: SOFT_SPARK_VERT,
      fragmentShader: SOFT_SPARK_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(starGeo, sparkMat))

    // 1. Flowing Spacetime Waterfall Surface + Razor-Sharp 1.0 r_s Event Horizon Ring
    const discGeo = new THREE.PlaneGeometry(12.5, 12.5, 96, 96)
    discGeo.rotateX(-Math.PI / 2)
    const waterfallUniforms = {
      uTime: { value: 0 },
      uHorizonR: { value: HORIZON_R },
    }
    const waterfallMat = new THREE.ShaderMaterial({
      uniforms: waterfallUniforms,
      vertexShader: WATERFALL_VERT,
      fragmentShader: WATERFALL_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    group.add(new THREE.Mesh(discGeo, waterfallMat))

    // 2. Pitch-Black Singularity Core + Crisp Golden Fresnel Halo
    const bhGeo = new THREE.SphereGeometry(0.76, 40, 40)
    const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 })
    const bhMesh = new THREE.Mesh(bhGeo, bhMat)
    bhMesh.position.y = -0.85
    group.add(bhMesh)

    const haloGeo = new THREE.SphereGeometry(0.92, 40, 40)
    const haloMat = new THREE.ShaderMaterial({
      vertexShader: HALO_VERT,
      fragmentShader: HALO_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const haloMesh = new THREE.Mesh(haloGeo, haloMat)
    haloMesh.position.y = -0.85
    group.add(haloMesh)

    // 3. Soft-Glow Observer Star-Probe + 8-Ray Curved 3D Geodesic Light-Ray Fan + Flowing Photon Sparks
    const probeGroup = new THREE.Group()
    group.add(probeGroup)

    const shipGeo = new THREE.BufferGeometry()
    shipGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3))
    shipGeo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array([0.85, 0.96, 1.0]), 3))
    shipGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array([0.95]), 1))
    probeGroup.add(new THREE.Points(shipGeo, sparkMat))

    const shipHaloGeo = new THREE.RingGeometry(0.16, 0.21, 48)
    shipHaloGeo.rotateX(-Math.PI / 2)
    const shipHaloMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
    const shipHaloMesh = new THREE.Mesh(shipHaloGeo, shipHaloMat)
    probeGroup.add(shipHaloMesh)

    const RAY_COUNT = 8
    const RAY_STEPS = 28
    const RADIAL_SEGS = 6
    const rayCurves = Array.from({ length: RAY_COUNT }, () =>
      Array.from({ length: RAY_STEPS }, () => new THREE.Vector3()),
    )

    // Build pre-allocated 3D volumetric tapered tube geometry for each of the 8 light rays
    const tubeUniforms = {
      uColor: { value: new THREE.Color(0x7dd3fc) },
      uTime: { value: 0 },
    }
    const tubeMat = new THREE.ShaderMaterial({
      uniforms: tubeUniforms,
      vertexShader: LIGHT_TUBE_VERT,
      fragmentShader: LIGHT_TUBE_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const rayTubeGeos = []
    const tubeIndexCount = (RAY_STEPS - 1) * RADIAL_SEGS * 6
    const sharedIndices = new Uint16Array(tubeIndexCount)
    let idxPtr = 0
    for (let s = 0; s < RAY_STEPS - 1; s += 1) {
      for (let r = 0; r < RADIAL_SEGS; r += 1) {
        const nextR = (r + 1) % RADIAL_SEGS
        const a = s * RADIAL_SEGS + r
        const b = s * RADIAL_SEGS + nextR
        const c = (s + 1) * RADIAL_SEGS + r
        const d = (s + 1) * RADIAL_SEGS + nextR
        sharedIndices[idxPtr] = a
        sharedIndices[idxPtr + 1] = c
        sharedIndices[idxPtr + 2] = b
        sharedIndices[idxPtr + 3] = b
        sharedIndices[idxPtr + 4] = c
        sharedIndices[idxPtr + 5] = d
        idxPtr += 6
      }
    }

    const vertCount = RAY_STEPS * RADIAL_SEGS
    const sharedUvs = new Float32Array(vertCount * 2)
    for (let s = 0; s < RAY_STEPS; s += 1) {
      const u = s / (RAY_STEPS - 1)
      for (let r = 0; r < RADIAL_SEGS; r += 1) {
        const vi = (s * RADIAL_SEGS + r) * 2
        sharedUvs[vi] = u
        sharedUvs[vi + 1] = r / RADIAL_SEGS
      }
    }

    const beamsGroup = new THREE.Group()
    group.add(beamsGroup)

    for (let rIdx = 0; rIdx < RAY_COUNT; rIdx += 1) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertCount * 3), 3))
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(vertCount * 3), 3))
      g.setAttribute('uv', new THREE.BufferAttribute(sharedUvs, 2))
      g.setIndex(new THREE.BufferAttribute(sharedIndices, 1))
      const tubeMesh = new THREE.Mesh(g, tubeMat)
      tubeMesh.frustumCulled = false
      beamsGroup.add(tubeMesh)
      rayTubeGeos.push(g)
    }

    // Animated glowing photon sparks traveling inside the 8 3D light tubes
    const raySparkGeo = new THREE.BufferGeometry()
    raySparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAY_COUNT * 3), 3))
    raySparkGeo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(RAY_COUNT * 3), 3))
    raySparkGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(RAY_COUNT).fill(0.42), 1))
    const raySparkPoints = new THREE.Points(raySparkGeo, sparkMat)
    raySparkPoints.frustumCulled = false
    beamsGroup.add(raySparkPoints)

    const disposables = [
      starGeo, sparkMat, discGeo, waterfallMat, bhGeo, bhMat, haloGeo, haloMat,
      shipGeo, shipHaloGeo, shipHaloMat,
      tubeMat, ...rayTubeGeos, raySparkGeo,
    ]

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
      targetPitch = Math.max(0.08, Math.min(1.2, targetPitch + dy * 0.007))
    }
    const onPointerUp = (e) => {
      dragging = false
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    }

    const onResize = () => {
      const w = container.clientWidth || 640
      const h = container.clientHeight || 340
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
    let elapsed = 0
    const safeColor = new THREE.Color(0x7dd3fc)
    const horizonColor = new THREE.Color(0xfde68a)
    const trapColor = new THREE.Color(0xfb7185)
    const curColor = new THREE.Color()

    const wellHeight = (r) => Math.max(-2.4, -2.1 / Math.sqrt(r * r + 0.55))
    let lastBuiltR = -1
    const vTan = new THREE.Vector3()
    const vUp = new THREE.Vector3(0, 1, 0)
    const vSide = new THREE.Vector3()
    const vBinorm = new THREE.Vector3()

    const tick = (timestamp) => {
      if (!isVisible) {
        rafId = 0
        return
      }
      timer.update(timestamp)
      const dt = Math.max(0, Math.min(timer.getDelta(), 0.05))
      elapsed += dt
      waterfallUniforms.uTime.value = elapsed
      tubeUniforms.uTime.value = elapsed

      yaw += (targetYaw - yaw) * 0.08
      pitch += (targetPitch - pitch) * 0.08
      camera.position.set(
        camDist * Math.cos(pitch) * Math.sin(yaw),
        camDist * Math.sin(pitch),
        camDist * Math.cos(pitch) * Math.cos(yaw),
      )
      camera.lookAt(0.2, -0.35, 0)

      // Position Probe on the curved spacetime waterfall
      const rRs = stateRef.current.radiusRs
      const worldR = rRs * HORIZON_R
      const probeY = wellHeight(worldR) + 0.14
      probeGroup.position.set(worldR, probeY, 0)

      if (rRs < 0.99) {
        curColor.copy(trapColor)
      } else if (rRs <= 1.06) {
        curColor.copy(horizonColor)
      } else {
        const blend = Math.max(0, Math.min(1, (rRs - 1.06) / 0.6))
        curColor.copy(horizonColor).lerp(safeColor, blend)
      }
      shipHaloMat.color.copy(curColor)
      shipHaloMesh.scale.setScalar(1 + Math.sin(elapsed * 3.2) * 0.1)
      tubeUniforms.uColor.value.copy(curColor)
      const shipColAttr = shipGeo.attributes.aColor
      shipColAttr.setXYZ(0, 0.55 + curColor.r * 0.45, 0.55 + curColor.g * 0.45, 0.55 + curColor.b * 0.45)
      shipColAttr.needsUpdate = true

      // Rebuild 3D tapered geodesic light tubes only when slider position changes
      if (Math.abs(rRs - lastBuiltR) > 0.0005) {
        lastBuiltR = rRs
        const pullStrength = 2.65 * Math.pow(HORIZON_R / Math.max(0.6, worldR), 1.45)

        for (let rIdx = 0; rIdx < RAY_COUNT; rIdx += 1) {
          const fanAngle = (rIdx / RAY_COUNT) * Math.PI * 2
          const pts = rayCurves[rIdx]

          let rx = worldR
          let ry = probeY
          let rz = 0
          let vx = Math.cos(fanAngle) * 1.15 + 0.45
          let vy = 0.42 + Math.sin(fanAngle) * 0.25
          let vz = Math.sin(fanAngle) * 1.15

          const stepDt = 0.085
          for (let s = 0; s < RAY_STEPS; s += 1) {
            pts[s].set(rx, ry, rz)
            const toCoreX = -rx
            const toCoreY = -0.85 - ry
            const toCoreZ = -rz
            const dist = Math.hypot(toCoreX, toCoreY, toCoreZ)
            if (dist < 0.72) {
              for (let k = s + 1; k < RAY_STEPS; k += 1) {
                pts[k].set(rx, ry, rz)
              }
              break
            }
            const invD3 = pullStrength / Math.pow(Math.max(0.75, dist), 2.15)
            vx += toCoreX * invD3 * stepDt
            vy += toCoreY * invD3 * stepDt
            vz += toCoreZ * invD3 * stepDt
            const vLen = Math.hypot(vx, vy, vz) || 1
            vx = (vx / vLen) * 1.45
            vy = (vy / vLen) * 1.45
            vz = (vz / vLen) * 1.45

            rx += vx * stepDt
            ry += vy * stepDt
            rz += vz * stepDt
          }

          // Extrude smooth tapered 3D tube along pts
          const posAttr = rayTubeGeos[rIdx].attributes.position
          const normAttr = rayTubeGeos[rIdx].attributes.normal
          const baseRadius = rIdx === 0 ? 0.044 : 0.032

          for (let s = 0; s < RAY_STEPS; s += 1) {
            const p = pts[s]
            const prev = pts[Math.max(0, s - 1)]
            const next = pts[Math.min(RAY_STEPS - 1, s + 1)]
            vTan.subVectors(next, prev)
            if (vTan.lengthSq() < 1e-6) {
              vTan.set(1, 0, 0)
            } else {
              vTan.normalize()
            }

            vUp.set(0, 1, 0)
            if (Math.abs(vTan.dot(vUp)) > 0.94) vUp.set(0, 0, 1)
            vSide.crossVectors(vTan, vUp).normalize()
            vBinorm.crossVectors(vSide, vTan).normalize()

            const u = s / (RAY_STEPS - 1)
            const tubeR = baseRadius * (1.0 - u * 0.72)

            for (let r = 0; r < RADIAL_SEGS; r += 1) {
              const ang = (r / RADIAL_SEGS) * Math.PI * 2
              const ca = Math.cos(ang)
              const sa = Math.sin(ang)
              const nx = vSide.x * ca + vBinorm.x * sa
              const ny = vSide.y * ca + vBinorm.y * sa
              const nz = vSide.z * ca + vBinorm.z * sa
              const vi = s * RADIAL_SEGS + r
              posAttr.setXYZ(vi, p.x + nx * tubeR, p.y + ny * tubeR, p.z + nz * tubeR)
              normAttr.setXYZ(vi, nx, ny, nz)
            }
          }
          posAttr.needsUpdate = true
          normAttr.needsUpdate = true
          rayTubeGeos[rIdx].computeBoundingSphere()
        }
      }

      // Toggle visibility of the 8 3D light tubes & flowing sparks
      beamsGroup.visible = stateRef.current.beamsEnabled

      if (beamsGroup.visible) {
        const rsPosAttr = raySparkGeo.attributes.position
        const rsColAttr = raySparkGeo.attributes.aColor
        for (let rIdx = 0; rIdx < RAY_COUNT; rIdx += 1) {
          const pts = rayCurves[rIdx]
          const phase = (((elapsed * 0.65 + rIdx / RAY_COUNT) % 1) + 1) % 1
          const fIdx = phase * (RAY_STEPS - 2)
          const i0 = Math.max(0, Math.min(RAY_STEPS - 2, Math.floor(fIdx)))
          const frac = fIdx - i0
          const p0 = pts[i0]
          const p1 = pts[i0 + 1]
          rsPosAttr.setXYZ(
            rIdx,
            THREE.MathUtils.lerp(p0.x, p1.x, frac),
            THREE.MathUtils.lerp(p0.y, p1.y, frac),
            THREE.MathUtils.lerp(p0.z, p1.z, frac),
          )
          rsColAttr.setXYZ(rIdx, curColor.r, curColor.g, curColor.b)
        }
        rsPosAttr.needsUpdate = true
        rsColAttr.needsUpdate = true
      }

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(tick)
    }

    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(container)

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
      resizeObserver.disconnect()
      observer.disconnect()
      cancelAnimationFrame(rafId)
      timer.dispose()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', onResize)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      if (dom.parentNode === container) {
        container.removeChild(dom)
      }
    }
  }, [])

  const escapeRatio = Math.sqrt(1 / Math.max(0.25, radiusRs))
  const escapePercent = Math.round(escapeRatio * 100)
  const isInside = radiusRs < 0.99
  const isOnHorizon = radiusRs >= 0.99 && radiusRs <= 1.04

  return (
    <section className="my-6 luxury-card overflow-hidden border border-white/12 bg-zinc-950/90 shadow-[0_24px_65px_rgba(0,0,0,0.85)]">
      {/* Header */}
      <div className="px-5 sm:px-6 pt-5 pb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/8">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase text-amber-200">
            <Sparkles className="w-3 h-3" />
            <span>3D Geodesic Light-Ray &amp; Event Horizon Lab</span>
          </div>
          <h4 className="section-heading text-base sm:text-lg text-white">
            เส้นทางลำแสง 3 มิติ: ทำไมข้ามเส้นแล้วแม้แต่แสงก็กลับไม่ได้
          </h4>
        </div>

        <button
          type="button"
          onClick={() => {
            setRadiusRs(1.55)
            setBeamsEnabled(true)
            stateRef.current.resetCamera?.()
          }}
          aria-label="Reset 3D escape lab"
          className="glass-pill w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-200 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Sculptural 3D Three.js Viewport */}
      <div className="relative h-72 sm:h-88 w-full bg-[#020204]">
        <div
          ref={mountRef}
          className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
        />
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_65px_rgba(0,0,0,0.8)]" />

        <div className="pointer-events-none absolute top-3 left-4 glass-pill rounded-full px-3 py-1 text-[10px] tracking-[0.16em] uppercase text-zinc-300">
          Drag to Orbit 3D
        </div>

        <div
          className={`pointer-events-none absolute top-3 right-4 rounded-full bg-black/75 border px-3 py-1 text-[10px] font-mono ${
            isInside
              ? 'border-rose-400/40 text-rose-300'
              : 'border-amber-200/35 text-amber-200'
          }`}
        >
          {radiusRs.toFixed(2)} rₛ · {isInside ? 'INSIDE HORIZON' : isOnHorizon ? 'EVENT HORIZON' : 'OUTSIDE'}
        </div>
      </div>

      {/* Controls + Live Explanation */}
      <div className="px-5 sm:px-6 py-4 space-y-4 bg-black/80 border-t border-white/8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="flex-1 space-y-1.5 block">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300 font-medium">
                เลื่อนยานเข้าหาวงแหวนสีทอง (1.0 rₛ)
              </span>
              <span
                className={`font-mono font-semibold ${
                  isInside ? 'text-rose-300' : 'text-amber-200'
                }`}
              >
                กระแสกาลอวกาศ = {escapePercent}% c
              </span>
            </div>
            <input
              type="range"
              min={0.45}
              max={2.4}
              step={0.02}
              value={radiusRs}
              onChange={(e) => setRadiusRs(Number(e.target.value))}
              className="w-full h-1.5 rounded-full bg-white/12 accent-amber-200 cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => setBeamsEnabled((prev) => !prev)}
            aria-pressed={beamsEnabled}
            className={`shrink-0 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
              beamsEnabled
                ? 'btn-ivory'
                : 'glass-pill text-zinc-300 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{beamsEnabled ? 'ลำแสง: เปิด' : 'ลำแสง: ปิด'}</span>
          </button>
        </div>

        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed transition-colors ${
            isInside
              ? 'border-rose-400/30 bg-rose-500/10 text-rose-200'
              : isOnHorizon
                ? 'border-amber-200/35 bg-amber-200/10 text-amber-100'
                : 'border-white/8 bg-white/4 text-zinc-300'
          }`}
        >
          {!beamsEnabled
            ? 'ปิดการแสดงลำแสงอยู่ — กด "ลำแสง: ปิด" เพื่อเปิดดูเส้นทางที่แสงโค้งตามแรงโน้มถ่วงรอบหลุมดำ'
            : isInside
              ? '✕ ข้ามขอบฟ้าเหตุการณ์แล้ว! ดูลำแสงสีแดงทุกเส้นที่โค้งหักมุมดิ่งลงใจกลางหลุมดำ — ข้างในนี้กระแสกาลอวกาศแรงกว่าแสง ไม่มีทิศทางไหนหนีออกสู่โลกภายนอกได้เลย'
              : isOnHorizon
                ? '⚡ คุณอยู่พอดีบนขอบฟ้าเหตุการณ์ (1.0 rₛ) — ความเร็วแสงกับแรงดึงของกาลอวกาศเสมอกันที่ 100% c ทำให้แสงวิ่งเลาะค้างอยู่บนขอบวงแหวนสีทอง'
                : '✓ อยู่นอกขอบฟ้าเหตุการณ์ — ลำแสงสีฟ้ายังพุ่งหนีออกสู่อวกาศภายนอกได้สำเร็จ ลองลากยานข้ามวงแหวนสีทอง (< 1.0 rₛ) เข้าไปข้างในเพื่อดูแสงโค้งตกลงหลุมดำครับ'}
        </div>
      </div>
    </section>
  )
}

export default EventHorizonEscapeLab
