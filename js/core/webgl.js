class WebGLRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.gl = null;
        this.programs = {};
        this.buffers = {};
        this.textures = {};
        this.projectionMatrix = null;
        this.viewMatrix = null;
        this.width = 0;
        this.height = 0;
        
        this.init();
    }
    
    init() {
        this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        
        if (!this.gl) {
            console.error('WebGL is not supported');
            return;
        }
        
        this.resize();
        this.initPrograms();
        this.initBuffers();
        this.enableDepthTest();
        this.enableBlend();
        this.setClearColor(0.05, 0.05, 0.15, 1.0);
    }
    
    resize() {
        const dpr = window.devicePixelRatio || 1;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.canvas.style.width = this.width + 'px';
        this.canvas.style.height = this.height + 'px';
        
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        
        const aspect = this.width / this.height;
        this.projectionMatrix = MathUtils.matrix4x4.perspective(
            MathUtils.degToRad(60),
            aspect,
            0.1,
            1000
        );
        
        this.viewMatrix = MathUtils.matrix4x4.lookAt(
            0, 0, 10,
            0, 0, 0,
            0, 1, 0
        );
    }
    
    initPrograms() {
        const gl = this.gl;
        
        this.programs.main = ShaderUtils.createProgramFromSources(
            gl,
            ShaderUtils.vertexShaderSource,
            ShaderUtils.fragmentShaderSource
        );
        
        this.programs.simple = ShaderUtils.createProgramFromSources(
            gl,
            ShaderUtils.simpleVertexShader,
            ShaderUtils.simpleFragmentShader
        );
        
        this.programs.texture = ShaderUtils.createProgramFromSources(
            gl,
            ShaderUtils.textureVertexShader,
            ShaderUtils.textureFragmentShader
        );
        
        this.programs.particle = ShaderUtils.createProgramFromSources(
            gl,
            ShaderUtils.particleVertexShader,
            ShaderUtils.particleFragmentShader
        );
    }
    
    initBuffers() {
        const gl = this.gl;
        
        this.buffers.cube = this.createCubeBuffer();
        this.buffers.sphere = this.createSphereBuffer(1, 32, 32);
        this.buffers.plane = this.createPlaneBuffer();
        this.buffers.cylinder = this.createCylinderBuffer(1, 1, 32);
        this.buffers.torus = this.createTorusBuffer(0.8, 0.3, 32, 32);
    }
    
    createCubeBuffer() {
        const gl = this.gl;
        
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        
        const faces = [
            { normal: [0, 0, 1], verts: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
            { normal: [0, 0, -1], verts: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
            { normal: [0, 1, 0], verts: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
            { normal: [0, -1, 0], verts: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
            { normal: [1, 0, 0], verts: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
            { normal: [-1, 0, 0], verts: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] }
        ];
        
        const faceColors = [
            [1.0, 0.0, 0.0, 1.0],
            [0.0, 1.0, 0.0, 1.0],
            [0.0, 0.0, 1.0, 1.0],
            [1.0, 1.0, 0.0, 1.0],
            [1.0, 0.0, 1.0, 1.0],
            [0.0, 1.0, 1.0, 1.0]
        ];
        
        const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
        
        for (let i = 0; i < faces.length; i++) {
            const face = faces[i];
            const color = faceColors[i];
            
            const indices = [0, 1, 2, 0, 2, 3];
            for (const idx of indices) {
                positions.push(...face.verts[idx]);
                normals.push(...face.normal);
                texCoords.push(...uv[idx]);
                colors.push(...color);
            }
        }
        
        return this.createGeometryBuffer(positions, normals, texCoords, colors);
    }
    
    createSphereBuffer(radius, segments, rings) {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        
        for (let lat = 0; lat <= rings; lat++) {
            const theta = lat * Math.PI / rings;
            const sinTheta = Math.sin(theta);
            const cosTheta = Math.cos(theta);
            
            for (let lon = 0; lon <= segments; lon++) {
                const phi = lon * 2 * Math.PI / segments;
                const sinPhi = Math.sin(phi);
                const cosPhi = Math.cos(phi);
                
                const nx = cosPhi * sinTheta;
                const ny = cosTheta;
                const nz = sinPhi * sinTheta;
                
                const u = lon / segments;
                const v = lat / rings;
                
                positions.push(radius * nx, radius * ny, radius * nz);
                normals.push(nx, ny, nz);
                texCoords.push(u, v);
                colors.push(1.0, 1.0, 1.0, 1.0);
            }
        }
        
        const indexData = [];
        for (let lat = 0; lat < rings; lat++) {
            for (let lon = 0; lon < segments; lon++) {
                const first = (lat * (segments + 1)) + lon;
                const second = first + segments + 1;
                
                indexData.push(first, second, first + 1);
                indexData.push(second, second + 1, first + 1);
            }
        }
        
        return this.createIndexedGeometryBuffer(positions, normals, texCoords, colors, indexData);
    }
    
    createPlaneBuffer() {
        const positions = [
            -1, -1, 0,
            1, -1, 0,
            1, 1, 0,
            -1, -1, 0,
            1, 1, 0,
            -1, 1, 0
        ];
        
        const normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];
        
        const texCoords = [
            0, 0,
            1, 0,
            1, 1,
            0, 0,
            1, 1,
            0, 1
        ];
        
        const colors = [
            1, 1, 1, 1,
            1, 1, 1, 1,
            1, 1, 1, 1,
            1, 1, 1, 1,
            1, 1, 1, 1,
            1, 1, 1, 1
        ];
        
        return this.createGeometryBuffer(positions, normals, texCoords, colors);
    }
    
    createCylinderBuffer(radiusTop, radiusBottom, segments) {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            
            positions.push(radiusTop * cos, 1, radiusTop * sin);
            normals.push(cos, 0, sin);
            texCoords.push(i / segments, 0);
            colors.push(1, 1, 1, 1);
            
            positions.push(radiusBottom * cos, -1, radiusBottom * sin);
            normals.push(cos, 0, sin);
            texCoords.push(i / segments, 1);
            colors.push(1, 1, 1, 1);
        }
        
        const indexData = [];
        for (let i = 0; i < segments; i++) {
            const i1 = i * 2;
            const i2 = i * 2 + 1;
            const i3 = i * 2 + 2;
            const i4 = i * 2 + 3;
            
            indexData.push(i1, i2, i3);
            indexData.push(i2, i4, i3);
        }
        
        return this.createIndexedGeometryBuffer(positions, normals, texCoords, colors, indexData);
    }
    
    createTorusBuffer(outerRadius, innerRadius, segments, sides) {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        
        for (let i = 0; i <= segments; i++) {
            const u = (i / segments) * Math.PI * 2;
            const cosU = Math.cos(u);
            const sinU = Math.sin(u);
            
            for (let j = 0; j <= sides; j++) {
                const v = (j / sides) * Math.PI * 2;
                const cosV = Math.cos(v);
                const sinV = Math.sin(v);
                
                const x = (outerRadius + innerRadius * cosV) * cosU;
                const y = innerRadius * sinV;
                const z = (outerRadius + innerRadius * cosV) * sinU;
                
                const nx = cosV * cosU;
                const ny = sinV;
                const nz = cosV * sinU;
                
                positions.push(x, y, z);
                normals.push(nx, ny, nz);
                texCoords.push(i / segments, j / sides);
                colors.push(1, 1, 1, 1);
            }
        }
        
        const indexData = [];
        for (let i = 0; i < segments; i++) {
            for (let j = 0; j < sides; j++) {
                const a = i * (sides + 1) + j;
                const b = a + sides + 1;
                
                indexData.push(a, b, a + 1);
                indexData.push(b, b + 1, a + 1);
            }
        }
        
        return this.createIndexedGeometryBuffer(positions, normals, texCoords, colors, indexData);
    }
    
    createGeometryBuffer(positions, normals, texCoords, colors) {
        const gl = this.gl;
        
        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
        
        const normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
        
        const texCoordBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);
        
        const colorBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
        
        return {
            positionBuffer,
            normalBuffer,
            texCoordBuffer,
            colorBuffer,
            vertexCount: positions.length / 3,
            indexed: false
        };
    }
    
    createIndexedGeometryBuffer(positions, normals, texCoords, colors, indices) {
        const gl = this.gl;
        
        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
        
        const normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
        
        const texCoordBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);
        
        const colorBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
        
        const indexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
        
        return {
            positionBuffer,
            normalBuffer,
            texCoordBuffer,
            colorBuffer,
            indexBuffer,
            indexCount: indices.length,
            indexed: true
        };
    }
    
    enableDepthTest() {
        this.gl.enable(this.gl.DEPTH_TEST);
    }
    
    enableBlend() {
        const gl = this.gl;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    
    setClearColor(r, g, b, a) {
        this.gl.clearColor(r, g, b, a);
    }
    
    clear() {
        const gl = this.gl;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    
    setViewMatrix(matrix) {
        this.viewMatrix = matrix;
    }
    
    drawGeometry(geometry, modelMatrix, color = null, texture = null) {
        const gl = this.gl;
        const program = this.programs.main;
        
        gl.useProgram(program);
        
        const normalMatrix = this.computeNormalMatrix(modelMatrix);
        
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uProjection'), false, new Float32Array(this.projectionMatrix));
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uView'), false, new Float32Array(this.viewMatrix));
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uModel'), false, new Float32Array(modelMatrix));
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uNormalMatrix'), false, new Float32Array(normalMatrix));
        
        gl.uniform3f(gl.getUniformLocation(program, 'uLightPosition'), 0, 5, 10);
        gl.uniform3f(gl.getUniformLocation(program, 'uLightColor'), 1.0, 1.0, 1.0);
        gl.uniform3f(gl.getUniformLocation(program, 'uAmbientColor'), 0.3, 0.3, 0.3);
        gl.uniform1f(gl.getUniformLocation(program, 'uShininess'), 32.0);
        gl.uniform1i(gl.getUniformLocation(program, 'uUseTexture'), texture ? 1 : 0);
        
        const positionLoc = gl.getAttribLocation(program, 'aPosition');
        const normalLoc = gl.getAttribLocation(program, 'aNormal');
        const texCoordLoc = gl.getAttribLocation(program, 'aTexCoord');
        const colorLoc = gl.getAttribLocation(program, 'aColor');
        
        gl.bindBuffer(gl.ARRAY_BUFFER, geometry.positionBuffer);
        gl.enableVertexAttribArray(positionLoc);
        gl.vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 0, 0);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, geometry.normalBuffer);
        gl.enableVertexAttribArray(normalLoc);
        gl.vertexAttribPointer(normalLoc, 3, gl.FLOAT, false, 0, 0);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, geometry.texCoordBuffer);
        gl.enableVertexAttribArray(texCoordLoc);
        gl.vertexAttribPointer(texCoordLoc, 2, gl.FLOAT, false, 0, 0);
        
        if (color) {
            gl.disableVertexAttribArray(colorLoc);
            gl.vertexAttrib4fv(colorLoc, new Float32Array(color));
        } else {
            gl.bindBuffer(gl.ARRAY_BUFFER, geometry.colorBuffer);
            gl.enableVertexAttribArray(colorLoc);
            gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);
        }
        
        if (texture) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.uniform1i(gl.getUniformLocation(program, 'uTexture'), 0);
        }
        
        if (geometry.indexed) {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geometry.indexBuffer);
            gl.drawElements(gl.TRIANGLES, geometry.indexCount, gl.UNSIGNED_SHORT, 0);
        } else {
            gl.drawArrays(gl.TRIANGLES, 0, geometry.vertexCount);
        }
    }
    
    drawSimple(geometry, modelMatrix, color) {
        const gl = this.gl;
        const program = this.programs.simple;
        
        gl.useProgram(program);
        
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uProjection'), false, new Float32Array(this.projectionMatrix));
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uView'), false, new Float32Array(this.viewMatrix));
        gl.uniformMatrix4fv(gl.getUniformLocation(program, 'uModel'), false, new Float32Array(modelMatrix));
        
        const positionLoc = gl.getAttribLocation(program, 'aPosition');
        const colorLoc = gl.getAttribLocation(program, 'aColor');
        
        gl.bindBuffer(gl.ARRAY_BUFFER, geometry.positionBuffer);
        gl.enableVertexAttribArray(positionLoc);
        gl.vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 0, 0);
        
        gl.disableVertexAttribArray(colorLoc);
        gl.vertexAttrib4fv(colorLoc, new Float32Array(color));
        
        if (geometry.indexed) {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geometry.indexBuffer);
            gl.drawElements(gl.TRIANGLES, geometry.indexCount, gl.UNSIGNED_SHORT, 0);
        } else {
            gl.drawArrays(gl.TRIANGLES, 0, geometry.vertexCount);
        }
    }
    
    computeNormalMatrix(modelMatrix) {
        const m = modelMatrix;
        const inv = [
            m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10],
            -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10],
            m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9],
            -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9],
            -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10],
            m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10],
            -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9],
            m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9],
            m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6],
            -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6],
            m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5],
            -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5],
            -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6],
            m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6],
            -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5],
            m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5]
        ];
        
        const det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
        if (det === 0) return MathUtils.matrix4x4.identity();
        
        const invDet = 1.0 / det;
        const invMatrix = inv.map(v => v * invDet);
        
        return [
            invMatrix[0], invMatrix[1], invMatrix[2], 0,
            invMatrix[4], invMatrix[5], invMatrix[6], 0,
            invMatrix[8], invMatrix[9], invMatrix[10], 0,
            0, 0, 0, 1
        ];
    }
}
