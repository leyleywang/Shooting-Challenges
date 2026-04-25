const MathUtils = {
    degToRad: function(degrees) {
        return degrees * Math.PI / 180;
    },
    
    radToDeg: function(radians) {
        return radians * 180 / Math.PI;
    },
    
    lerp: function(a, b, t) {
        return a + (b - a) * t;
    },
    
    clamp: function(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },
    
    randomRange: function(min, max) {
        return Math.random() * (max - min) + min;
    },
    
    randomInt: function(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    
    distance: function(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    distance3D: function(x1, y1, z1, x2, y2, z2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dz = z2 - z1;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    },
    
    normalize: function(x, y) {
        const length = Math.sqrt(x * x + y * y);
        if (length === 0) return { x: 0, y: 0 };
        return { x: x / length, y: y / length };
    },
    
    normalize3D: function(x, y, z) {
        const length = Math.sqrt(x * x + y * y + z * z);
        if (length === 0) return { x: 0, y: 0, z: 0 };
        return { x: x / length, y: y / length, z: z / length };
    },
    
    dotProduct: function(x1, y1, x2, y2) {
        return x1 * x2 + y1 * y2;
    },
    
    dotProduct3D: function(x1, y1, z1, x2, y2, z2) {
        return x1 * x2 + y1 * y2 + z1 * z2;
    },
    
    crossProduct: function(x1, y1, z1, x2, y2, z2) {
        return {
            x: y1 * z2 - z1 * y2,
            y: z1 * x2 - x1 * z2,
            z: x1 * y2 - y1 * x2
        };
    },
    
    matrix4x4: {
        identity: function() {
            return [
                1, 0, 0, 0,
                0, 1, 0, 0,
                0, 0, 1, 0,
                0, 0, 0, 1
            ];
        },
        
        multiply: function(a, b) {
            const result = new Array(16);
            for (let i = 0; i < 4; i++) {
                for (let j = 0; j < 4; j++) {
                    result[i * 4 + j] = 
                        a[i * 4 + 0] * b[0 * 4 + j] +
                        a[i * 4 + 1] * b[1 * 4 + j] +
                        a[i * 4 + 2] * b[2 * 4 + j] +
                        a[i * 4 + 3] * b[3 * 4 + j];
                }
            }
            return result;
        },
        
        translate: function(x, y, z) {
            return [
                1, 0, 0, 0,
                0, 1, 0, 0,
                0, 0, 1, 0,
                x, y, z, 1
            ];
        },
        
        rotateX: function(angle) {
            const c = Math.cos(angle);
            const s = Math.sin(angle);
            return [
                1, 0, 0, 0,
                0, c, s, 0,
                0, -s, c, 0,
                0, 0, 0, 1
            ];
        },
        
        rotateY: function(angle) {
            const c = Math.cos(angle);
            const s = Math.sin(angle);
            return [
                c, 0, -s, 0,
                0, 1, 0, 0,
                s, 0, c, 0,
                0, 0, 0, 1
            ];
        },
        
        rotateZ: function(angle) {
            const c = Math.cos(angle);
            const s = Math.sin(angle);
            return [
                c, s, 0, 0,
                -s, c, 0, 0,
                0, 0, 1, 0,
                0, 0, 0, 1
            ];
        },
        
        scale: function(x, y, z) {
            return [
                x, 0, 0, 0,
                0, y, 0, 0,
                0, 0, z, 0,
                0, 0, 0, 1
            ];
        },
        
        perspective: function(fov, aspect, near, far) {
            const f = 1.0 / Math.tan(fov / 2);
            const nf = 1 / (near - far);
            return [
                f / aspect, 0, 0, 0,
                0, f, 0, 0,
                0, 0, (far + near) * nf, -1,
                0, 0, (2 * far * near) * nf, 0
            ];
        },
        
        lookAt: function(eyeX, eyeY, eyeZ, targetX, targetY, targetZ, upX, upY, upZ) {
            const zAxis = MathUtils.normalize3D(
                eyeX - targetX,
                eyeY - targetY,
                eyeZ - targetZ
            );
            const xAxis = MathUtils.normalize3D(
                MathUtils.crossProduct(upX, upY, upZ, zAxis.x, zAxis.y, zAxis.z).x,
                MathUtils.crossProduct(upX, upY, upZ, zAxis.x, zAxis.y, zAxis.z).y,
                MathUtils.crossProduct(upX, upY, upZ, zAxis.x, zAxis.y, zAxis.z).z
            );
            const yAxis = MathUtils.crossProduct(zAxis.x, zAxis.y, zAxis.z, xAxis.x, xAxis.y, xAxis.z);
            
            return [
                xAxis.x, yAxis.x, zAxis.x, 0,
                xAxis.y, yAxis.y, zAxis.y, 0,
                xAxis.z, yAxis.z, zAxis.z, 0,
                -(xAxis.x * eyeX + xAxis.y * eyeY + xAxis.z * eyeZ),
                -(yAxis.x * eyeX + yAxis.y * eyeY + yAxis.z * eyeZ),
                -(zAxis.x * eyeX + zAxis.y * eyeY + zAxis.z * eyeZ),
                1
            ];
        },
        
        transformPoint: function(matrix, x, y, z) {
            const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
            return {
                x: (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w,
                y: (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w,
                z: (matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]) / w
            };
        }
    },
    
    vector3: {
        create: function(x = 0, y = 0, z = 0) {
            return { x, y, z };
        },
        
        add: function(v1, v2) {
            return {
                x: v1.x + v2.x,
                y: v1.y + v2.y,
                z: v1.z + v2.z
            };
        },
        
        subtract: function(v1, v2) {
            return {
                x: v1.x - v2.x,
                y: v1.y - v2.y,
                z: v1.z - v2.z
            };
        },
        
        multiply: function(v, scalar) {
            return {
                x: v.x * scalar,
                y: v.y * scalar,
                z: v.z * scalar
            };
        },
        
        length: function(v) {
            return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
        },
        
        normalize: function(v) {
            const len = MathUtils.vector3.length(v);
            if (len === 0) return { x: 0, y: 0, z: 0 };
            return {
                x: v.x / len,
                y: v.y / len,
                z: v.z / len
            };
        },
        
        dot: function(v1, v2) {
            return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
        },
        
        cross: function(v1, v2) {
            return {
                x: v1.y * v2.z - v1.z * v2.y,
                y: v1.z * v2.x - v1.x * v2.z,
                z: v1.x * v2.y - v1.y * v2.x
            };
        },
        
        lerp: function(v1, v2, t) {
            return {
                x: MathUtils.lerp(v1.x, v2.x, t),
                y: MathUtils.lerp(v1.y, v2.y, t),
                z: MathUtils.lerp(v1.z, v2.z, t)
            };
        }
    },
    
    easing: {
        linear: function(t) {
            return t;
        },
        
        easeInQuad: function(t) {
            return t * t;
        },
        
        easeOutQuad: function(t) {
            return t * (2 - t);
        },
        
        easeInOutQuad: function(t) {
            return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        },
        
        easeInCubic: function(t) {
            return t * t * t;
        },
        
        easeOutCubic: function(t) {
            return (--t) * t * t + 1;
        },
        
        easeInOutCubic: function(t) {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        },
        
        easeOutBounce: function(t) {
            if (t < (1 / 2.75)) {
                return 7.5625 * t * t;
            } else if (t < (2 / 2.75)) {
                return 7.5625 * (t -= (1.5 / 2.75)) * t + 0.75;
            } else if (t < (2.5 / 2.75)) {
                return 7.5625 * (t -= (2.25 / 2.75)) * t + 0.9375;
            } else {
                return 7.5625 * (t -= (2.625 / 2.75)) * t + 0.984375;
            }
        }
    }
};
