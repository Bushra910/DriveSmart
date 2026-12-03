'use client'

import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'

// A single shared import() reference for the simulator's JS chunk (and, by
// extension, everything it pulls in — Car/CarModel/BuildingModel/etc, whose
// modules call useGLTF.preload(...) as a side effect of just being loaded).
// Calling this once, ahead of time, warms Next's chunk cache *and* kicks
// off the .glb fetches in the background so that by the time the person
// actually opens the simulator, the code and the 3D assets are already
// downloaded/cached instead of starting cold on click.
const loadDrivingGame = () => import('@/components/drive-simulator/simulator/Game')

export const preloadDrivingSimulator = () => {
  // No-op on the server / if called before the browser is ready.
  if (typeof window === 'undefined') return
  loadDrivingGame().catch(() => {
    // Ignore — a failed prefetch just means the normal lazy-load path
    // (dynamic() below) will fetch it when the simulator actually mounts.
  })
}

const DrivingGame = dynamic(loadDrivingGame, {
  ssr: false,
  loading: () => (
    <div className="flex h-[650px] w-full items-center justify-center bg-black text-primary">
      <div className="text-center">
        <div className="mb-3 text-lg font-bold uppercase tracking-widest animate-pulse">
          Loading 3D Driving Simulator...
        </div>
        <p className="text-xs text-muted-foreground">Initializing map, physics & models</p>
      </div>
    </div>
  ),
})

interface EmbeddedDrivingSimulatorProps {
  levelId: number
  sessionNumber: number
  onFinish: () => void
  isTestMode?: boolean
  // Whether this instance is the one currently visible on screen. Lets a
  // caller keep the simulator mounted (and its 3D assets/WebGL context
  // warm) in the background between sessions while telling the render
  // loop to pause instead of rendering frames nobody can see.
  active?: boolean
}

export const EmbeddedDrivingSimulator = ({
  levelId,
  sessionNumber,
  onFinish,
  isTestMode = false,
  active = true,
}: EmbeddedDrivingSimulatorProps) => {
  return (
    <section className="w-full">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {isTestMode ? '3D Test Simulator' : '3D Practice Simulator'}
          </p>
          <h2 className="text-xl font-bold text-foreground">
            {isTestMode
              ? 'Official Driving Assessment'
              : `Level ${levelId} · Session ${sessionNumber}`}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {isTestMode
              ? 'Drive from the Level 1 start zone to the Level 3 Highway Endpoint. Stop completely to finish.'
              : 'Use W/A/S/D or the arrow keys to drive. Space activates the hand brake.'}
          </p>
        </div>
        <Button
          type="button"
          onClick={onFinish}
          className={
            isTestMode
              ? 'bg-red-600 text-white hover:bg-red-500'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          }
        >
          {isTestMode ? 'Abandon Test' : 'Finish Session'}
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-lg border-2 border-primary bg-black shadow-2xl w-full min-h-[500px] h-[650px]">
        <DrivingGame
          height="650px"
          levelId={levelId}
          sessionNumber={sessionNumber}
          isTestMode={isTestMode}
          onFinish={onFinish}
          active={active}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>W / ↑ Accelerate</span>
        <span>S / ↓ Brake</span>
        <span>A / ← Steer Left</span>
        <span>D / → Steer Right</span>
        <span>Space Hand Brake</span>
        <span>R Reverse</span>
      </div>
    </section>
  )
}
