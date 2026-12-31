// 每个顶点表示一颗烟花粒子，负直径的三个顶点组成全屏拖尾衰减层。
const vertexSource = `
  attribute vec3 geometry;
  attribute vec4 tint;
  uniform vec2 viewport;
  uniform float scale;
  varying lowp vec4 color;
  void main() {
    vec2 position = geometry.xy;
    if (geometry.z > 0.0) {
      position = position / viewport * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
    }
    gl_Position = vec4(position, 0.0, 1.0);
    gl_PointSize = max(1.0, geometry.z * scale);
    color = tint;
  }
`

const fragmentSource = `
  precision mediump float;
  varying lowp vec4 color;
  uniform float fade;
  void main() {
    if (fade > 0.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, fade);
      return;
    }
    float r = length(gl_PointCoord * 2.0 - 1.0);
    float glow = 1.0 - smoothstep(0.0, 1.0, r);
    float alpha = color.a * glow * glow;
    vec3 rgb = mix(vec3(1.0), color.rgb, smoothstep(0.0, 0.16, r));
    gl_FragColor = vec4(rgb * alpha, alpha);
  }
`

const STRIDE = 7
const FIRST_POINT = 3

export function createWebglFireworks(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true, depth: false, antialias: false, preserveDrawingBuffer: true
  })
  if (!gl) return null
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  function dispose() {
    gl.useProgram(null)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
  if (!program || !buffer) {
    dispose()
    return null
  }
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type)
    if (!shader) {
      dispose()
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose()
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.enable(gl.BLEND)
  const viewport = gl.getUniformLocation(program, 'viewport')
  const scale = gl.getUniformLocation(program, 'scale')
  const fade = gl.getUniformLocation(program, 'fade')
  const bytes = Float32Array.BYTES_PER_ELEMENT
  for (const [name, size, offset] of [['geometry', 3, 0], ['tint', 4, 3]]) {
    const location = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * bytes, offset * bytes)
  }

  let vertices = new Float32Array(0)
  let cursor
  function begin(capacity, decay) {
    const required = (capacity + FIRST_POINT) * STRIDE
    if (vertices.length < required) {
      vertices = new Float32Array(Math.max(required, 1024 * STRIDE))
      vertices.set([-1, -1, -1])
      vertices.set([3, -1, -1], STRIDE)
      vertices.set([-1, 3, -1], STRIDE * 2)
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW)
    }
    cursor = FIRST_POINT * STRIDE
    gl.uniform1f(fade, decay)
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLES, 0, FIRST_POINT)
  }
  function add(particle, diameter) {
    vertices[cursor++] = particle.x
    vertices[cursor++] = particle.y
    vertices[cursor++] = diameter
    vertices[cursor++] = particle.color[0] / 255
    vertices[cursor++] = particle.color[1] / 255
    vertices[cursor++] = particle.color[2] / 255
    vertices[cursor++] = particle.alpha * particle.brightness
  }
  function flush() {
    const start = FIRST_POINT * STRIDE
    if (cursor === start) return
    gl.bufferSubData(gl.ARRAY_BUFFER, start * bytes, vertices.subarray(start, cursor))
    gl.uniform1f(fade, 0)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.drawArrays(gl.POINTS, FIRST_POINT, (cursor - start) / STRIDE)
  }
  function resize(width, height, dpr) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform2f(viewport, width, height)
    gl.uniform1f(scale, dpr)
  }
  return { begin, add, flush, resize, dispose, clear: () => gl.clear(gl.COLOR_BUFFER_BIT) }
}
