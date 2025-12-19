#version 140
#extension GL_ARB_compatibility: enable

out vec4 color;
out vec2 texCoord;

uniform mat4 Mv;
uniform mat4 P;

void main()
{
    gl_Position = P * Mv * gl_Vertex;
    color = gl_Color;
    texCoord = gl_MultiTexCoord0.st;
}
