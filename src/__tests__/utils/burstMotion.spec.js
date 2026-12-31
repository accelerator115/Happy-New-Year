import { expect, it } from 'vitest'
import { Firework, getBurstMotion } from '../../utils/firework.js'

it('环形对向扩散，爱心左右对称，垂柳先向上再下落', () => {
  expect(getBurstMotion('ring', 0, 40).x).toBeGreaterThan(0)
  expect(getBurstMotion('ring', 20, 40).x).toBeLessThan(0)
  const right = getBurstMotion('heart', 10, 40)
  const left = getBurstMotion('heart', 30, 40)
  expect(right.x).toBeCloseTo(-left.x)
  expect(right.y).toBeCloseTo(left.y)
  const motion = getBurstMotion('willow', 20, 40)
  expect(motion.y).toBeLessThan(0)
  const willow = Firework.acquire(0, 0, [255, 200, 100], motion)
  for (let frame = 0; frame < 120; frame++) willow.update()
  expect(willow.velocityY).toBeGreaterThan(0)
  expect(willow.alpha).toBeLessThanOrEqual(0)
  Firework.release(willow)
  const next = Firework.acquire(0, 0, [255, 200, 100])
  expect(next).toBe(willow)
  expect(next.gravity).toBe(0.12)
  expect(next.alpha).toBe(1)
})
