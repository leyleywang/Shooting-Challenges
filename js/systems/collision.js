class CollisionSystem {
    constructor(game) {
        this.game = game;
    }
    
    checkCollision(projectile, target) {
        const projectilePos = projectile.position;
        const targetPos = target.position;
        
        const dx = projectilePos.x - targetPos.x;
        const dy = projectilePos.y - targetPos.y;
        const dz = projectilePos.z - targetPos.z;
        
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const collisionRadius = Math.max(projectile.scale.x, projectile.scale.y, projectile.scale.z) * 3 + target.radius;
        
        return distance < collisionRadius;
    }
    
    checkRaycastCollision(rayStart, rayDirection, target) {
        const rayEnd = {
            x: rayStart.x + rayDirection.x * 100,
            y: rayStart.y + rayDirection.y * 100,
            z: rayStart.z + rayDirection.z * 100
        };
        
        const dx = rayEnd.x - rayStart.x;
        const dy = rayEnd.y - rayStart.y;
        const dz = rayEnd.z - rayStart.z;
        
        const a = dx * dx + dy * dy + dz * dz;
        const b = 2 * (
            dx * (rayStart.x - target.position.x) +
            dy * (rayStart.y - target.position.y) +
            dz * (rayStart.z - target.position.z)
        );
        const c = (
            (rayStart.x - target.position.x) * (rayStart.x - target.position.x) +
            (rayStart.y - target.position.y) * (rayStart.y - target.position.y) +
            (rayStart.z - target.position.z) * (rayStart.z - target.position.z)
        ) - target.radius * target.radius;
        
        const discriminant = b * b - 4 * a * c;
        
        if (discriminant < 0) {
            return null;
        }
        
        const t = (-b - Math.sqrt(discriminant)) / (2 * a);
        
        if (t < 0 || t > 1) {
            return null;
        }
        
        return {
            distance: t * Math.sqrt(a),
            point: {
                x: rayStart.x + dx * t,
                y: rayStart.y + dy * t,
                z: rayStart.z + dz * t
            }
        };
    }
    
    checkPowerupCollision(mousePos, powerup) {
        const dx = mousePos.x - powerup.position.x;
        const dy = mousePos.y - powerup.position.y;
        const dz = mousePos.z - powerup.position.z;
        
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const minDistance = 2.0;
        
        return distance < minDistance;
    }
    
    checkAABB(a, b) {
        return (
            a.min.x <= b.max.x &&
            a.max.x >= b.min.x &&
            a.min.y <= b.max.y &&
            a.max.y >= b.min.y &&
            a.min.z <= b.max.z &&
            a.max.z >= b.min.z
        );
    }
    
    checkSphere(sphere1, sphere2) {
        const dx = sphere1.center.x - sphere2.center.x;
        const dy = sphere1.center.y - sphere2.center.y;
        const dz = sphere1.center.z - sphere2.center.z;
        
        const distanceSquared = dx * dx + dy * dy + dz * dz;
        const radiusSum = sphere1.radius + sphere2.radius;
        
        return distanceSquared <= radiusSum * radiusSum;
    }
    
    findNearestTarget(position, targets) {
        let nearest = null;
        let minDistance = Infinity;
        
        for (const target of targets) {
            const dx = position.x - target.position.x;
            const dy = position.y - target.position.y;
            const dz = position.z - target.position.z;
            
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (distance < minDistance) {
                minDistance = distance;
                nearest = target;
            }
        }
        
        return nearest;
    }
    
    findTargetsInRadius(position, targets, radius) {
        const found = [];
        
        for (const target of targets) {
            const dx = position.x - target.position.x;
            const dy = position.y - target.position.y;
            const dz = position.z - target.position.z;
            
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (distance <= radius + target.radius) {
                found.push(target);
            }
        }
        
        return found;
    }
    
    getBoundingBox(entity) {
        const scale = entity.scale || { x: 1, y: 1, z: 1 };
        const radius = entity.radius || Math.max(scale.x, scale.y, scale.z);
        
        return {
            min: {
                x: entity.position.x - radius,
                y: entity.position.y - radius,
                z: entity.position.z - radius
            },
            max: {
                x: entity.position.x + radius,
                y: entity.position.y + radius,
                z: entity.position.z + radius
            }
        };
    }
    
    getScreenToWorldRay(screenX, screenY, renderer) {
        const x = (screenX / window.innerWidth) * 2 - 1;
        const y = -(screenY / window.innerHeight) * 2 + 1;
        
        const nearPoint = { x: x, y: y, z: -1 };
        const farPoint = { x: x, y: y, z: 1 };
        
        const invProjection = this.invertMatrix(renderer.projectionMatrix);
        const invView = this.invertMatrix(renderer.viewMatrix);
        const invPV = this.multiplyMatrices(invView, invProjection);
        
        const nearWorld = this.transformPoint(invPV, nearPoint);
        const farWorld = this.transformPoint(invPV, farPoint);
        
        const direction = {
            x: farWorld.x - nearWorld.x,
            y: farWorld.y - nearWorld.y,
            z: farWorld.z - nearWorld.z
        };
        
        const length = Math.sqrt(
            direction.x * direction.x +
            direction.y * direction.y +
            direction.z * direction.z
        );
        
        return {
            origin: nearWorld,
            direction: {
                x: direction.x / length,
                y: direction.y / length,
                z: direction.z / length
            }
        };
    }
    
    invertMatrix(m) {
        const inv = new Array(16);
        
        inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
        inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
        inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
        inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
        inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
        inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
        inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
        inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
        inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
        inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
        inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
        inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
        inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
        inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
        inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
        inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
        
        const det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
        if (det === 0) return null;
        
        const invDet = 1.0 / det;
        for (let i = 0; i < 16; i++) {
            inv[i] *= invDet;
        }
        
        return inv;
    }
    
    multiplyMatrices(a, b) {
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
    }
    
    transformPoint(matrix, point) {
        const w = matrix[3] * point.x + matrix[7] * point.y + matrix[11] * point.z + matrix[15];
        return {
            x: (matrix[0] * point.x + matrix[4] * point.y + matrix[8] * point.z + matrix[12]) / w,
            y: (matrix[1] * point.x + matrix[5] * point.y + matrix[9] * point.z + matrix[13]) / w,
            z: (matrix[2] * point.x + matrix[6] * point.y + matrix[10] * point.z + matrix[14]) / w
        };
    }
}
