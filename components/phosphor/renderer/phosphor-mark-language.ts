/**
 * The approved phosphor mark language, shared by the signature fish surface
 * and the PHOSPHOR 07 resolution pass. The tone curve and the dot coverage are
 * the owner-selected Gate A values reused in the site's existing shader.
 *
 * Both callers declare the uTone / uBlack / uHighlights uniforms before this
 * source is interpolated. Keeping the math in one place prevents the final
 * chapter from drifting into a decorative lookalike.
 */
export const PHOSPHOR_MARK_GLSL = `
float phosphorLuma709(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float phosphorBayer4(vec2 p) {
  int x = int(mod(floor(p.x), 4.0));
  int y = int(mod(floor(p.y), 4.0));
  int i = y * 4 + x;
  float v;
  if (i == 0) v = 0.0;
  else if (i == 1) v = 8.0;
  else if (i == 2) v = 2.0;
  else if (i == 3) v = 10.0;
  else if (i == 4) v = 12.0;
  else if (i == 5) v = 4.0;
  else if (i == 6) v = 14.0;
  else if (i == 7) v = 6.0;
  else if (i == 8) v = 3.0;
  else if (i == 9) v = 11.0;
  else if (i == 10) v = 1.0;
  else if (i == 11) v = 9.0;
  else if (i == 12) v = 15.0;
  else if (i == 13) v = 7.0;
  else if (i == 14) v = 13.0;
  else v = 5.0;
  return (v + 0.5) / 16.0;
}

float phosphorToneOf(float luma) {
  float t = clamp((luma - uBlack) / max(1.0 - uBlack, 0.0001), 0.0, 1.0);
  t = pow(t, uTone);
  t = clamp((t - 0.5) * 1.28 + 0.5, 0.0, 1.0);
  float knee = 0.62;
  float factor = mix(3.0, 1.0, clamp(uHighlights, 0.0, 1.0));
  if (t > knee) {
    float compressed = knee + (1.0 - knee) * (1.0 - exp(-(t - knee) / (1.0 - knee) * factor));
    t = compressed;
  }
  return clamp(t, 0.0, 1.0);
}

float phosphorMarkRadius(float t) {
  return 0.58 * sqrt(t) + smoothstep(0.72, 1.0, t) * 0.28;
}

/** The exact dithered tone used by the approved fish renderer. */
float phosphorDitheredTone(float tone, vec2 cell) {
  float b = phosphorBayer4(cell);
  return clamp(tone + (b - 0.5) * 0.16 * (1.0 - abs(2.0 * tone - 1.0)), 0.0, 1.0);
}

/** The exact antialiased dot coverage used by the approved fish renderer. */
float phosphorMarkCoverageFromT(float t, vec2 local, float cellPx) {
  vec2 q = local - 0.5;
  float radius = phosphorMarkRadius(t);
  float aa = 0.8 / max(cellPx, 1.0);
  float mark = 1.0 - smoothstep(radius - aa, radius + aa, length(q));
  mark *= smoothstep(0.002, 0.03, t);
  return mark;
}

float phosphorMarkCoverage(float tone, vec2 local, vec2 cell, float cellPx) {
  return phosphorMarkCoverageFromT(phosphorDitheredTone(tone, cell), local, cellPx);
}
`;
