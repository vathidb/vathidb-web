// Each dash is a small flat piece stretched between two points of the ring's surface.
export const dashVertex = /* glsl */ `
  uniform vec2 size;
  uniform float seconds;
  attribute vec2 spot;
  varying vec2 at;
  varying float reach;
  varying float bright;

  vec3 surface(float round, float along) {
    float petals = 1.0 + 0.09 * sin(round * 9.0) * smoothstep(0.2, 1.0, cos(along));
    float tube = 0.9 * petals;
    float far = 1.0 + tube * cos(along);
    return vec3(far * cos(round), tube * sin(along), far * sin(round));
  }

  void main() {
    vec4 start = modelViewMatrix * vec4(surface(spot.x - 0.007, spot.y), 1.0);
    vec4 end = modelViewMatrix * vec4(surface(spot.x + 0.007, spot.y), 1.0);
    vec4 a = projectionMatrix * start;
    vec4 b = projectionMatrix * end;
    vec2 from = a.xy / a.w * size * 0.5;
    vec2 to = b.xy / b.w * size * 0.5;
    vec2 way = to - from;
    float span = max(length(way), 0.001);
    way /= span;

    float halo = 7.0;
    reach = span * 0.5;
    at = position.xy * vec2(reach + halo, halo);
    vec2 middle = (from + to) * 0.5 + way * at.x + vec2(-way.y, way.x) * at.y;
    gl_Position = vec4(middle / (size * 0.5), 0.0, 1.0);

    // Waves of light run over the surface, and the far side is dimmer.
    float wave = pow(0.5 + 0.5 * cos(spot.y * 2.0 - seconds * 0.6), 2.0);
    float near = smoothstep(-13.0, -8.0, start.z);
    bright = (0.4 + 0.6 * wave) * (0.25 + 0.75 * near);
  }
`;

export const dashFragment = /* glsl */ `
  uniform vec3 sky;
  uniform vec3 ice;
  uniform float power;
  varying vec2 at;
  varying float reach;
  varying float bright;

  void main() {
    float far = length(vec2(max(abs(at.x) - reach, 0.0), at.y));
    float core = 1.0 - smoothstep(0.9, 2.1, far);
    float halo = exp(-far * far / 9.0) * 0.16;
    gl_FragColor = vec4(mix(sky, ice, core * 0.6) * (core * 0.85 + halo) * bright * power, 1.0);
    #include <colorspace_fragment>
  }
`;

export const glowVertex = /* glsl */ `
  varying vec2 place;

  void main() {
    place = position.xy * 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const glowFragment = /* glsl */ `
  uniform vec2 size;
  uniform vec2 centre;
  uniform float width;
  uniform float power;
  uniform vec3 deep;
  varying vec2 place;

  void main() {
    vec2 away = (place - centre) * vec2(size.x / size.y, 1.0) / width;
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(deep * exp(-dot(away, away) * 0.8) * power * 0.75, 1.0);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (grain - 0.5) / 128.0;
  }
`;
