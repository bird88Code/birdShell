import { birdFilesHeaderHeight } from './design.js'

export const defaultFileRatio = 0.443

export function fileDockSize (height, ratio, mode) {
  const total = Math.max(0, height)
  if (mode === 'maximized') return total
  if (mode === 'minimized') return Math.min(birdFilesHeaderHeight, total)
  const min = Math.min(150, total * 0.45)
  return Math.round(Math.max(min, Math.min(total - min, total * ratio)))
}
