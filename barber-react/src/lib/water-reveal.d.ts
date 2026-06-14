export class WaterReveal {
  constructor(
    canvas: HTMLCanvasElement,
    opts: { beforeUrl: string; afterUrl: string; onReady?: () => void }
  )
  start(): void
  stop(): void
  dispose(): void
}
