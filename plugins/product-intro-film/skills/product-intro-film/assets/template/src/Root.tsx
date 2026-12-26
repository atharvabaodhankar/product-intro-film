import { Composition } from 'remotion'
import { Film } from './Film'
import { formats } from './script'
import { FPS, total } from './timeline'

export function Root() {
  return (
    <>
      {Object.entries(formats).map(([id, { width, height }]) => (
        <Composition
          key={id}
          id={id}
          component={Film}
          fps={FPS}
          width={width}
          height={height}
          durationInFrames={total}
        />
      ))}
    </>
  )
}
