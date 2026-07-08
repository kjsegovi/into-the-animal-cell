import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { molecules } from '@/data/molecules'
import { dropTargets } from '@/data/dropTargets'
import { preloadTextures } from '@/utils/materials'

const ORGANELLE_MODELS = [
  'CellOuterWall.glb',
  'Sheath.glb',
  'CellInnerWall.glb',
  'DNA Ball.glb',
  'rnaStrand.glb',
  'Mitochondria.glb',
  'Golgi.glb',
  'RoughER.glb',
  'SmoothER.glb',
  'Ribosome.glb',
  'Centriole.glb',
  'Vesicle.glb',
] as const

const loader = new GLTFLoader()
const cache = new Map<string, Promise<void>>()

function uniqueUrls(): string[] {
  const organelleUrls = [
    ...ORGANELLE_MODELS,
    ...dropTargets.map((t) => t.modelFile).filter(Boolean) as string[],
  ].map((file) => `/assets/models/organelles/${file}`)

  const moleculeUrls = [...new Set(molecules.map((m) => m.modelFile))].map(
    (file) => `/assets/models/molecules/${file}`
  )

  return [...new Set([...organelleUrls, ...moleculeUrls])]
}

function preloadUrl(url: string): Promise<void> {
  const existing = cache.get(url)
  if (existing) return existing

  const promise = new Promise<void>((resolve, reject) => {
    loader.load(
      url,
      () => resolve(),
      undefined,
      (err) => reject(err)
    )
  })
  cache.set(url, promise)
  return promise
}

export interface AssetLoadReport {
  loaded: string[]
  failed: Array<{ url: string; error: string }>
}

export async function preloadAllAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<AssetLoadReport> {
  const urls = uniqueUrls()
  const report: AssetLoadReport = { loaded: [], failed: [] }
  let completed = 0
  const totalSteps = urls.length + 1

  await Promise.all(
    urls.map(async (url) => {
      try {
        await preloadUrl(url)
        report.loaded.push(url)
      } catch (err) {
        report.failed.push({
          url,
          error: err instanceof Error ? err.message : String(err),
        })
      } finally {
        completed += 1
        onProgress?.(completed, totalSteps)
      }
    })
  )

  try {
    await preloadTextures()
    report.loaded.push('textures')
  } catch (err) {
    report.failed.push({
      url: 'textures',
      error: err instanceof Error ? err.message : String(err),
    })
  } finally {
    completed += 1
    onProgress?.(completed, totalSteps)
  }

  return report
}

export function logAssetLoadReport(report: AssetLoadReport) {
  if (!import.meta.env.DEV) return

  const rows = [
    ...report.loaded.map((url) => ({ url, status: 'ok' as const })),
    ...report.failed.map(({ url, error }) => ({ url, status: 'missing' as const, error })),
  ]
  console.table(rows)
  if (report.failed.length > 0) {
    console.warn(
      `[asset preload] ${report.failed.length} model(s) failed to load`,
      report.failed
    )
  }
}
