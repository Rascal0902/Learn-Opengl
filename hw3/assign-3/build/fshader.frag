#version 140
#extension GL_ARB_compatibility: enable

in vec4 color;
in vec2 texCoord;
out vec4 fColor;

uniform sampler2D color_tex;

void main()
{
    vec4 tex = texture(color_tex, texCoord);
    fColor = tex * color;
}