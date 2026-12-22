export const TAU = 2 * Math.PI
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const mix = (a, b, t) => a + (b - a) * t
export const decay = (a, b, rate, dt) => mix(a, b, 1 - Math.exp(-rate * dt))
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export function random(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 | 0) >>> 0) / 4294967296
}
export const herdSize = 56
export const walls = { left: -22, right: 22, foot: -15, top: 53 }
// [distance up the glen, middle of low rail, half-width]
export const gates = [[15, 0, 14], [34, 2, 11.5]]
export const stride = 20
export const step = 1 / 30

// Same grazing surface on both sides of the GL boundary.
export function meadow(x, z) {
  return 0.31 * Math.sin(0.21 * x + z * 0.09) + 0.23 * Math.sin(0.31 * z - x * 0.08)
    + 0.006 * x * x - 0.022 * z
}
export const floorGL = `
float meadow(vec2 p) {
  return .31*sin(.21*p.x+.09*p.y) + .23*sin(.31*p.y-.08*p.x) + .006*p.x*p.x - .022*p.y;
}`

export function program(gl, vert, frag, feedback) {
  const p = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp int;\n' + source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + source)
    gl.attachShader(p, s)
    gl.deleteShader(s)
  }
  if (feedback) gl.transformFeedbackVaryings(p, feedback, gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  const uniforms = {}
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const u = gl.getActiveUniform(p, i).name
    uniforms[u] = gl.getUniformLocation(p, u)
  }
  return Object.assign(p, {u: uniforms})
}

export function texture(gl, unit, filter = gl.NEAREST, wrap = gl.CLAMP_TO_EDGE) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
  return t
}

export function triangles(gl, data, sizes) {
  const vao = gl.createVertexArray(), array = gl.createBuffer()
  const stride = sizes.reduce((a, b) => a + b)
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, array)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
  let off = 0
  sizes.forEach((s, i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride * 4, off * 4)
    off += s
  })
  return {vao, count: data.length / stride}
}
