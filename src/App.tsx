import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { CellScene } from './components/CellScene'
import { CameraController } from './components/CameraController'
import { ErrorBoundary } from './components/ErrorBoundary'
import { QuestBox } from './components/ui/QuestBox'
import { ItemBank, DragGhost } from './components/ui/ItemBank'
import { AlertOverlay } from './components/ui/AlertOverlay'
import { MissionControl } from './components/ui/MissionControl'
import { HealthBar } from './components/ui/HealthBar'
import { LocationLabel } from './components/ui/LocationLabel'
import { useHintTimer } from './systems/hintTimer'
import { logAssetLoadReport, preloadAllAssets } from './utils/assetPreload'
import { locations } from './data/locations'

const initialLocation = locations.find((l) => l.id === 'nervecell')!

export default function App() {
  useHintTimer()
  const [loadProgress, setLoadProgress] = useState(0)
  const [assetsReady, setAssetsReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    preloadAllAssets((loaded, total) => {
      if (!cancelled) setLoadProgress(loaded / total)
    }).then((report) => {
      if (cancelled) return
      logAssetLoadReport(report)
      setLoadProgress(1)
      setAssetsReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const cameraProps = useMemo(
    () => ({
      position: initialLocation.cameraPosition.position as [number, number, number],
      fov: initialLocation.cameraPosition.fov ?? 55,
      near: 0.1,
      far: 250,
    }),
    []
  )

  return (
    <>
      <Canvas
        camera={cameraProps}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        shadows={false}
        style={{ background: '#000000' }}
      >
        <ErrorBoundary name="CellScene">
          <Suspense fallback={null}>
            <CellScene />
          </Suspense>
        </ErrorBoundary>
        <CameraController />
      </Canvas>

      <LoadingOverlay progress={loadProgress} done={assetsReady} />

      <LocationLabel />
      <HealthBar />
      <QuestBox />
      <ItemBank />
      <DragGhost />
      <AlertOverlay />
      <MissionControl />
    </>
  )
}

function LoadingOverlay({ progress, done }: { progress: number; done: boolean }) {
  if (done) return null

  const pct = Math.round(progress * 100)

  return (
    <div
      id="loading-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'linear-gradient(180deg, #0a1628 0%, #061020 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        pointerEvents: 'all',
      }}
    >
      <h1
        style={{
          color: '#E0F0FF',
          fontSize: '32px',
          fontWeight: 300,
          letterSpacing: '4px',
          marginBottom: '16px',
        }}
      >
        INTO THE ANIMAL CELL
      </h1>
      <div
        style={{
          color: '#5a7a99',
          fontSize: '14px',
          letterSpacing: '2px',
          marginBottom: '12px',
        }}
      >
        Loading assets… {pct}%
      </div>
      <div
        style={{
          width: '240px',
          height: '4px',
          background: 'rgba(100, 200, 255, 0.15)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #3498DB, #64C8FF)',
            transition: 'width 0.2s ease',
          }}
        />
      </div>
    </div>
  )
}
