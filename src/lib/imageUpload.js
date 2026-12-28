export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024

export const resizeImageToDataUrl = (file, maxDimension = 960) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result || ''))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/webp', 0.86))
      }
      img.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ภาพได้'))
      img.src = String(reader.result || '')
    }
    reader.onerror = () => reject(new Error('ไม่สามารถอัปโหลดไฟล์ได้'))
    reader.readAsDataURL(file)
  })
