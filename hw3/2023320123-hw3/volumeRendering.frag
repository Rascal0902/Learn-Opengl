#version 140
#extension GL_ARB_compatibility: enable

in vec3 pixelPosition;
uniform vec3 eyePosition;
uniform vec3 objectMin;
uniform vec3 objectMax;
uniform vec3 up;
uniform sampler3D tex;
uniform float isoValue;


void main()
{
	vec4 composedColor=vec4(0,0,0,0);

	vec3 rayOrigin = eyePosition;
    vec3 rayDir = normalize(pixelPosition);

	vec3 invDir = 1.0 / rayDir;

    vec3 t1 = (objectMin - rayOrigin) * invDir;
    vec3 t2 = (objectMax - rayOrigin) * invDir;

	vec3 tMin = min(t1, t2);  
    vec3 tMax = max(t1, t2);

	float tEntry = max(max(tMin.x, tMin.y), tMin.z);
    float tExit  = min(min(tMax.x, tMax.y), tMax.z);

	if (tExit < 0.0 || tEntry > tExit)
    {
        gl_FragColor = composedColor;
        return;
    }

    if (tEntry < 0.0)
        tEntry = 0.0;

    vec3 boxSize = objectMax - objectMin;
    float boxDiag = length(boxSize);
    float dt = boxDiag / 256.0;

    float tPrev = tEntry;
    vec3 posPrevWorld = rayOrigin + rayDir * tPrev;

    vec3 posPrevTex = (posPrevWorld - objectMin) / boxSize;
    float valPrev = texture(tex, posPrevTex).r;

    bool hit = false;
    vec3 hitPosWorld = posPrevWorld;
    vec3 hitPosTex   = posPrevTex;

    for (float t = tEntry + dt; t <= tExit; t += dt)
    {
        vec3 posWorld = rayOrigin + rayDir * t;
        vec3 posTex   = (posWorld - objectMin) / boxSize;

        if (any(lessThan(posTex, vec3(0.0))) || any(greaterThan(posTex, vec3(1.0))))
        {
            tPrev = t;
            posPrevWorld = posWorld;
            posPrevTex   = posTex;
            valPrev      = texture(tex, clamp(posPrevTex, 0.0, 1.0)).r;
            continue;
        }

        float valCurr = texture(tex, posTex).r;

        float fPrev = valPrev - isoValue;
        float fCurr = valCurr - isoValue;

        if (fPrev * fCurr <= 0.0)
        {
            float tLow  = tPrev;
            float tHigh = t;
            float tMid  = 0.0;

            vec3  midPosWorld;
            vec3  midPosTex;
            float midVal;

            for (int iter = 0; iter < 4; ++iter) 
            {
                tMid = 0.5 * (tLow + tHigh);
                midPosWorld = rayOrigin + rayDir * tMid;
                midPosTex   = (midPosWorld - objectMin) / boxSize;
                midVal      = texture(tex, midPosTex).r;

                float fMid = midVal - isoValue;

                if ((fPrev * fMid) <= 0.0)
                {
                    tHigh = tMid;
                    fCurr = fMid;
                }
                else
                {
                    tLow  = tMid;
                    fPrev = fMid;
                }
            }

            hit = true;
            hitPosWorld = rayOrigin + rayDir * tMid;
            hitPosTex   = (hitPosWorld - objectMin) / boxSize;
            break; 
        }

        tPrev       = t;
        posPrevWorld = posWorld;
        posPrevTex   = posTex;
        valPrev      = valCurr;
    }

    if (!hit)
    {
        gl_FragColor = composedColor;
        return;
    }

    float h = 1.0 / 256.0;

    vec3 texX1 = hitPosTex + vec3( h, 0.0, 0.0 );
    vec3 texX2 = hitPosTex - vec3( h, 0.0, 0.0 );
    vec3 texY1 = hitPosTex + vec3( 0.0, h, 0.0 );
    vec3 texY2 = hitPosTex - vec3( 0.0, h, 0.0 );
    vec3 texZ1 = hitPosTex + vec3( 0.0, 0.0, h );
    vec3 texZ2 = hitPosTex - vec3( 0.0, 0.0, h );

    texX1 = clamp(texX1, vec3(0.0), vec3(1.0));
    texX2 = clamp(texX2, vec3(0.0), vec3(1.0));
    texY1 = clamp(texY1, vec3(0.0), vec3(1.0));
    texY2 = clamp(texY2, vec3(0.0), vec3(1.0));
    texZ1 = clamp(texZ1, vec3(0.0), vec3(1.0));
    texZ2 = clamp(texZ2, vec3(0.0), vec3(1.0));

    float gx = texture(tex, texX1).r - texture(tex, texX2).r;
    float gy = texture(tex, texY1).r - texture(tex, texY2).r;
    float gz = texture(tex, texZ1).r - texture(tex, texZ2).r;

    vec3 N = normalize(vec3(gx, gy, gz));

    if (dot(N, -rayDir) < 0.0) N = -N;

    vec3 P = hitPosWorld;  
    vec3 L = normalize(eyePosition - P);  
    vec3 V = normalize(eyePosition - P);  
    vec3 R = normalize(reflect(-L, N)); 
    
    float ka = 0.1;   
    float kd = 0.7;   
    float ks = 0.2;   
    float shininess = 32.0;

    vec3 baseColor = vec3(1.0, 1.0, 1.0);

    float diff = max(dot(N, L), 0.0);
    float spec = 0.0;
    if (diff > 0.0) {
        spec = pow(max(dot(R, V), 0.0), shininess);
    }

    vec3 ambient  = ka * baseColor;
    vec3 diffuse  = kd * diff * baseColor;
    vec3 specular = ks * spec * vec3(1.0, 1.0, 1.0);

    vec3 finalColor = ambient + diffuse + specular;

    composedColor = vec4(finalColor, 1.0);
	
    gl_FragColor = composedColor;
}