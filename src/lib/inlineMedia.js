const INLINE_MEDIA_STORAGE_KEY = 'my_dimension_inline_media'
const LAB_PRESETS_STORAGE_KEY = 'my_dimension_3d_labs'

export const DEFAULT_LAB_PRESETS = [
  {
    id: 'event-horizon',
    token: '::lab[event-horizon]',
    engine: 'event-horizon',
    title: '3D Event Horizon Escape Lab',
    category: 'Space & Time',
    description:
      'หลุมดำ 3 มิติพร้อมลำแสง 8 ทิศทาง ทดลองเลื่อนระยะห่างข้ามเส้นขอบฟ้าเหตุการณ์ 1.0 rₛ และเปิด-ปิดลำแสง',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'spacetime',
    token: '::lab[spacetime]',
    engine: 'spacetime',
    title: '3D Spacetime & Time Dilation Simulator',
    category: 'Space & Time',
    description:
      'กริดกาลอวกาศ 3 มิติพร้อมนาฬิกาเทียบเวลา 2 เรือน (ผู้สังเกต vs โลก) และภารกิจทดลอง Time Dilation',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'optics',
    token: '::lab[optics]',
    engine: 'optics',
    title: '3D JWST 18-Hex Gold Mirror Lab',
    category: 'Engineering',
    description:
      'จำลองกระจกทองคำหกเหลี่ยม 18 แผ่นของ James Webb ทดลองจูนความเรียบระดับนาโนเมตรและช่วงคลื่นอินฟราเรด',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'galaxy',
    token: '::lab[galaxy]',
    engine: 'galaxy',
    title: '3D Spiral Galaxy Particle Lab',
    category: 'Design',
    description:
      'จำลองกาแล็กซีก้นหอย 4,000 ดวงดาว ปรับอุณหภูมิสีอินฟราเรดและความเร็วการหมุนในมุมมอง 3 มิติ',
    enabled: true,
    builtIn: true,
  },
]

export const LAB_PRESETS = DEFAULT_LAB_PRESETS

export const LAB_ENGINE_OPTIONS = [
  { value: 'event-horizon', label: 'Event Horizon Escape (3D Black Hole + Light Beams)' },
  { value: 'spacetime', label: 'Spacetime Gravity Well & Time Dilation' },
  { value: 'optics', label: 'JWST 18-Segment Gold Mirror Optics' },
  { value: 'galaxy', label: 'Spiral Galaxy 4,000-Star Particle Simulation' },
]

export const SPACE_GALLERY_IMAGES = [
  { src: '/images/articles/img-black-hole.webp', label: 'Event Horizon Black Hole' },
  { src: '/images/articles/img-carina.webp', label: 'Cosmic Cliffs (Carina Nebula)' },
  { src: '/images/articles/img-pillars.webp', label: 'Pillars of Creation' },
  { src: '/images/articles/img-jwst-mirror.webp', label: 'JWST 18-Segment Gold Mirror' },
  { src: '/images/articles/img-deep-field.webp', label: 'Webb Deep Field (SMACS 0723)' },
  { src: '/images/articles/img-quintet.webp', label: "Stephan's Quintet" },
  { src: '/images/articles/img-cartwheel.webp', label: 'Cartwheel Galaxy' },
  { src: '/images/articles/img-ring-nebula.webp', label: 'Southern Ring Nebula' },
  { src: '/images/articles/img-phantom.webp', label: 'Phantom Galaxy (M74)' },
  { src: '/images/articles/img-tarantula.webp', label: 'Tarantula Nebula' },
  { src: '/images/articles/img-crab-nebula.webp', label: 'Crab Nebula' },
  { src: '/images/articles/img-rho-ophiuchi.webp', label: 'Rho Ophiuchi Cloud' },
  { src: '/images/articles/img-milky-way.webp', label: 'Milky Way Galactic Core' },
  { src: '/images/articles/img-jwst-orbit.webp', label: 'JWST Lagrange L2 Orbit' },
  { src: '/images/articles/img-jwst-sunshield.webp', label: 'JWST 5-Layer Sunshield' },
  { src: '/images/articles/img-gps-orbit.webp', label: 'GPS Relativity Orbit' },
  { src: '/images/articles/img-dsn-antenna.webp', label: 'Deep Space Network Antenna' },
  { src: '/images/articles/img-voyager-record.webp', label: 'Voyager Golden Record' },
]

const loadMediaMap = () => {
  try {
    const raw = localStorage.getItem(INLINE_MEDIA_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const persistMediaMap = (map) => {
  try {
    localStorage.setItem(INLINE_MEDIA_STORAGE_KEY, JSON.stringify(map))
    return true
  } catch {
    return false
  }
}

const normalizeMediaEntry = (token, rawValue) => {
  if (typeof rawValue === 'string') {
    return {
      token,
      name: token.replace('local-img://', ''),
      dataUrl: rawValue,
      createdAt: new Date().toISOString(),
      sizeKb: Math.max(1, Math.round((rawValue.length * 0.75) / 1024)),
    }
  }
  return {
    token,
    name: rawValue?.name || token.replace('local-img://', ''),
    dataUrl: rawValue?.dataUrl || '',
    createdAt: rawValue?.createdAt || new Date().toISOString(),
    sizeKb:
      rawValue?.sizeKb ||
      Math.max(1, Math.round(((rawValue?.dataUrl?.length || 0) * 0.75) / 1024)),
  }
}

export function listUploadedMedia() {
  const map = loadMediaMap()
  return Object.entries(map)
    .map(([token, value]) => normalizeMediaEntry(token, value))
    .filter((entry) => Boolean(entry.dataUrl))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function saveInlineMedia(dataUrl, name = '') {
  const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const token = `local-img://${id}`
  const map = loadMediaMap()
  const cleanName = name.trim() || `Uploaded Image ${id.slice(-4)}`
  map[token] = {
    name: cleanName,
    dataUrl,
    createdAt: new Date().toISOString(),
    sizeKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
  }
  const saved = persistMediaMap(map)
  return saved ? token : dataUrl
}

export function deleteInlineMedia(token) {
  const map = loadMediaMap()
  if (token in map) {
    delete map[token]
    persistMediaMap(map)
  }
}

export function resolveMediaUrl(src) {
  if (!src) return ''
  if (!src.startsWith('local-img://')) return src
  const map = loadMediaMap()
  const entry = map[src]
  if (!entry) return ''
  return typeof entry === 'string' ? entry : entry.dataUrl || ''
}

export function loadLabPresets() {
  try {
    const raw = localStorage.getItem(LAB_PRESETS_STORAGE_KEY)
    if (!raw) return DEFAULT_LAB_PRESETS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LAB_PRESETS
    return parsed
  } catch {
    return DEFAULT_LAB_PRESETS
  }
}

export function saveLabPresets(list) {
  try {
    localStorage.setItem(LAB_PRESETS_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage quota errors
  }
}

export function getLabPresetById(id) {
  const all = loadLabPresets()
  return all.find((item) => item.id === id) || null
}
