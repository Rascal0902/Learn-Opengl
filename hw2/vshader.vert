#version 140

in vec3 aPos;       
in vec3 aNormal;

uniform mat4 Mvp;         
uniform mat4 ModelView;   

out vec3 vPosES;          
out vec3 vNrmES;       

void main(){
    vec4 posES = ModelView * vec4(aPos, 1.0);
    vPosES = posES.xyz;
    mat3 normalMat = transpose(inverse(mat3(ModelView)));
    vNrmES = normalize(normalMat * aNormal);
    gl_Position = Mvp * vec4(aPos, 1.0);
}


