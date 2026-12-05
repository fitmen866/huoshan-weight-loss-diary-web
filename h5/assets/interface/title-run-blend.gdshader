shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;

uniform sampler2D next_atlas : source_color, filter_linear, repeat_disable;
uniform float weight_blend : hint_range(0.0, 1.0);
varying vec4 sprite_tint;

void vertex() {
	sprite_tint = COLOR;
}

void fragment() {
	vec4 pose = texture(TEXTURE, UV);
	pose.rgb *= pose.a;
	if (weight_blend > 0.0) {
		vec4 next_pose = texture(next_atlas, UV);
		next_pose.rgb *= next_pose.a;
		// Blend shared details gently, but exchange exposed outlines quickly to avoid double limbs.
		float overlap = smoothstep(0.22, 0.88, min(pose.a, next_pose.a));
		float outline_blend = smoothstep(0.42, 0.58, weight_blend);
		pose = mix(pose, next_pose, mix(outline_blend, weight_blend, overlap));
	}
	COLOR = pose * vec4(sprite_tint.rgb * sprite_tint.a, sprite_tint.a);
}
