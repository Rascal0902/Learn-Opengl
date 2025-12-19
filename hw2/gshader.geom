//
// Passing example with per-vertex coloring
//
#version 150

layout(triangles) in;
layout(triangle_strip, max_vertices = 3) out;

in  vec3 vPosES[];
in  vec3 vNrmES[];

out vec3 gPosES;
out vec3 gNrmES;
 
uniform int uFlat;

void main(){
    vec3 p0 = vPosES[0];
    vec3 p1 = vPosES[1];
    vec3 p2 = vPosES[2];
    vec3 fn = normalize(cross(p1 - p0, p2 - p0));

    for (int i = 0; i < gl_in.length(); ++i) {
        gl_Position = gl_in[i].gl_Position;
        gPosES = vPosES[i];
        gNrmES = (uFlat != 0) ? fn : normalize(vNrmES[i]);
        EmitVertex();
    }
    EndPrimitive();
}
