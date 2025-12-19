#version 140
in  vec3 gPosES;
in  vec3 gNrmES;
out vec4 fColor;

const int MAX_LIGHTS = 2;

uniform int  uNumLights;
uniform vec3 uLightPosES[MAX_LIGHTS];   
uniform vec3 uLightColor[MAX_LIGHTS];  
uniform vec3 uEyePosES;                

uniform vec3 uMatColor;   
uniform float uKa;        
uniform float uKd;     
uniform float uKs;        
uniform float uShininess; 

void main(){
    vec3 N = normalize(gNrmES);
    vec3 V = normalize(uEyePosES - gPosES);

    vec3 ambient = uKa * uMatColor;
    vec3 diffuse = vec3(0.0);
    vec3 specular = vec3(0.0);

    for (int i=0; i<uNumLights; ++i) {
        vec3 L = normalize(uLightPosES[i] - gPosES);
        float ndotl = max(dot(N, L), 0.0);

        diffuse += uKd * ndotl * (uLightColor[i] * uMatColor);

        if (ndotl > 0.0) {
            vec3 H = normalize(L + V);
            float s = pow(max(dot(N, H), 0.0), uShininess);
            specular += uKs * s * uLightColor[i];
        }
    }

    vec3 color = ambient + diffuse + specular;
    fColor = vec4(color, 1.0);
}
