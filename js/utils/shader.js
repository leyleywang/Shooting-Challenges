const ShaderUtils = {
    vertexShaderSource: `
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        attribute vec2 aTexCoord;
        attribute vec4 aColor;
        
        uniform mat4 uProjection;
        uniform mat4 uView;
        uniform mat4 uModel;
        uniform mat4 uNormalMatrix;
        
        varying vec3 vNormal;
        varying vec2 vTexCoord;
        varying vec4 vColor;
        varying vec3 vPosition;
        
        void main() {
            vec4 worldPosition = uModel * vec4(aPosition, 1.0);
            vPosition = worldPosition.xyz;
            vNormal = (uNormalMatrix * vec4(aNormal, 0.0)).xyz;
            vTexCoord = aTexCoord;
            vColor = aColor;
            gl_Position = uProjection * uView * worldPosition;
        }
    `,
    
    fragmentShaderSource: `
        precision mediump float;
        
        varying vec3 vNormal;
        varying vec2 vTexCoord;
        varying vec4 vColor;
        varying vec3 vPosition;
        
        uniform vec3 uLightPosition;
        uniform vec3 uLightColor;
        uniform vec3 uAmbientColor;
        uniform float uShininess;
        uniform sampler2D uTexture;
        uniform bool uUseTexture;
        
        void main() {
            vec3 normal = normalize(vNormal);
            vec3 lightDir = normalize(uLightPosition - vPosition);
            vec3 viewDir = normalize(-vPosition);
            vec3 reflectDir = reflect(-lightDir, normal);
            
            float diff = max(dot(normal, lightDir), 0.0);
            float spec = pow(max(dot(viewDir, reflectDir), 0.0), uShininess);
            
            vec3 diffuse = uLightColor * diff;
            vec3 specular = uLightColor * spec * 0.5;
            vec3 ambient = uAmbientColor;
            
            vec3 result = ambient + diffuse + specular;
            vec4 color = vColor;
            
            if (uUseTexture) {
                color = texture2D(uTexture, vTexCoord);
            }
            
            gl_FragColor = vec4(result * color.rgb, color.a);
        }
    `,
    
    simpleVertexShader: `
        attribute vec3 aPosition;
        attribute vec4 aColor;
        
        uniform mat4 uProjection;
        uniform mat4 uView;
        uniform mat4 uModel;
        
        varying vec4 vColor;
        
        void main() {
            vColor = aColor;
            gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
        }
    `,
    
    simpleFragmentShader: `
        precision mediump float;
        
        varying vec4 vColor;
        
        void main() {
            gl_FragColor = vColor;
        }
    `,
    
    textureVertexShader: `
        attribute vec3 aPosition;
        attribute vec2 aTexCoord;
        
        uniform mat4 uProjection;
        uniform mat4 uView;
        uniform mat4 uModel;
        
        varying vec2 vTexCoord;
        
        void main() {
            vTexCoord = aTexCoord;
            gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
        }
    `,
    
    textureFragmentShader: `
        precision mediump float;
        
        varying vec2 vTexCoord;
        
        uniform sampler2D uTexture;
        uniform vec4 uColor;
        
        void main() {
            gl_FragColor = uColor * texture2D(uTexture, vTexCoord);
        }
    `,
    
    particleVertexShader: `
        attribute vec3 aPosition;
        attribute vec4 aColor;
        attribute float aSize;
        
        uniform mat4 uProjection;
        uniform mat4 uView;
        
        varying vec4 vColor;
        
        void main() {
            vColor = aColor;
            vec4 mvPosition = uView * vec4(aPosition, 1.0);
            gl_Position = uProjection * mvPosition;
            gl_PointSize = aSize / -mvPosition.z;
        }
    `,
    
    particleFragmentShader: `
        precision mediump float;
        
        varying vec4 vColor;
        
        void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
            gl_FragColor = vec4(vColor.rgb, vColor.a * alpha);
        }
    `,
    
    createShader: function(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Shader compile error:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        
        return shader;
    },
    
    createProgram: function(gl, vertexShader, fragmentShader) {
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);
        
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error('Program link error:', gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }
        
        return program;
    },
    
    createProgramFromSources: function(gl, vertexSource, fragmentSource) {
        const vertexShader = this.createShader(gl, gl.VERTEX_SHADER, vertexSource);
        const fragmentShader = this.createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
        
        if (!vertexShader || !fragmentShader) {
            return null;
        }
        
        const program = this.createProgram(gl, vertexShader, fragmentShader);
        
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
        
        return program;
    },
    
    getUniformLocations: function(gl, program, uniformNames) {
        const locations = {};
        uniformNames.forEach(name => {
            locations[name] = gl.getUniformLocation(program, name);
        });
        return locations;
    },
    
    getAttribLocations: function(gl, program, attribNames) {
        const locations = {};
        attribNames.forEach(name => {
            locations[name] = gl.getAttribLocation(program, name);
        });
        return locations;
    }
};
