shader_type canvas_item;
render_mode unshaded;

uniform int cue_shape = 0;
varying vec4 tint;

const int EXCLAMATION = 1;
const int LIGHTNING = 2;

float segment_distance(vec2 point, vec2 start, vec2 end) {
	vec2 axis = end - start;
	float along = clamp(dot(point - start, axis) / dot(axis, axis), 0.0, 1.0);
	return length(point - start - axis * along);
}

float lightning_distance(vec2 point) {
	const vec2 corners[6] = vec2[6](vec2(0.76, 0.24), vec2(-0.11, -0.34), vec2(-0.11, -0.07),
		vec2(-0.76, -0.24), vec2(0.15, 0.34), vec2(0.15, 0.07));
	float distance_to_edge = 2.0;
	bool inside = false;
	for (int i = 0; i < 6; i++) {
		vec2 start = corners[i];
		vec2 end = corners[(i + 1) % 6];
		distance_to_edge = min(distance_to_edge, segment_distance(point, start, end));
		if ((start.y > point.y) != (end.y > point.y)) {
			float edge_x = mix(start.x, end.x, (point.y - start.y) / (end.y - start.y));
			if (point.x < edge_x) {
				inside = !inside;
			}
		}
	}
	return inside ? -distance_to_edge : distance_to_edge;
}

void vertex() {
	tint = COLOR;
}

void fragment() {
	vec2 point = (UV - 0.5) * 2.0;
	vec2 tip = vec2(0.56, 0.0);
	float shaft = segment_distance(point, vec2(-0.65, 0.0), tip);
	float upper = segment_distance(point, vec2(0.09, -0.38), tip);
	float lower = segment_distance(point, vec2(0.09, 0.38), tip);
	float distance_to_stroke = min(shaft, min(upper, lower));
	float along = smoothstep(-0.75, 0.58, point.x);
	float highlight = along * 0.78;
	float opacity = mix(0.04, 1.0, along);
	if (cue_shape == EXCLAMATION) {
		float stem = segment_distance(point, vec2(-0.01, 0.0), vec2(0.56, 0.0));
		float dot_mark = length(point - vec2(-0.46, 0.0)) + 0.015;
		distance_to_stroke = min(stem, dot_mark);
	} else if (cue_shape == LIGHTNING) {
		distance_to_stroke = lightning_distance(point) + 0.125;
	}
	if (cue_shape == EXCLAMATION || cue_shape == LIGHTNING) {
		highlight = mix(0.06, 0.24, along);
		opacity = mix(0.82, 1.0, along);
	}
	float antialias = max(fwidth(distance_to_stroke), 0.018);
	float edge = 1.0 - smoothstep(0.195 - antialias, 0.195 + antialias, distance_to_stroke);
	float fill = 1.0 - smoothstep(0.125 - antialias, 0.125 + antialias, distance_to_stroke);
	vec3 light = mix(tint.rgb, vec3(1.0, 0.98, 0.87), highlight);
	vec3 outline = mix(vec3(0.19, 0.19, 0.21), tint.rgb, 0.28);
	COLOR = vec4(mix(outline, light, fill), edge * tint.a * opacity);
}
