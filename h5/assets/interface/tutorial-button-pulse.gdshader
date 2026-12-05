shader_type canvas_item;

uniform vec2 button_center;
uniform float pulse_scale = 1.0;

void vertex() {
	VERTEX = button_center + (VERTEX - button_center) * pulse_scale;
}
