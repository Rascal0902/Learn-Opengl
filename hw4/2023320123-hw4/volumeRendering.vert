#version 140
#extension GL_ARB_compatibility: enable

out vec3 pixelPosition;

uniform mat3 camRot;

void main(){
    vec3 rayCam = vec3(gl_Vertex.xy, 1.0);
    rayCam = normalize(rayCam);
    pixelPosition = camRot * rayCam;
    gl_Position = gl_Vertex;
}