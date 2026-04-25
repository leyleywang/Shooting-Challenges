class Projectile {
    constructor(options = {}) {
        this.position = options.position || { x: 0, y: 0, z: 0 };
        this.velocity = options.velocity || { x: 0, y: 0, z: -10 };
        this.type = options.type || 'arrow';
        this.color = options.color || [1.0, 1.0, 1.0, 1.0];
        this.damage = options.damage || 1;
        this.lifetime = options.lifetime || 3;
        
        this.rotation = { x: 0, y: 0, z: 0 };
        this.scale = this.getScaleByType();
        this.trail = [];
    }
    
    getScaleByType() {
        switch (this.type) {
            case 'arrow':
                return { x: 0.05, y: 0.05, z: 0.3 };
            case 'water':
                return { x: 0.08, y: 0.08, z: 0.08 };
            case 'laser':
                return { x: 0.03, y: 0.03, z: 0.5 };
            case 'missile':
                return { x: 0.1, y: 0.1, z: 0.4 };
            default:
                return { x: 0.1, y: 0.1, z: 0.1 };
        }
    }
    
    update(deltaTime) {
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;
        
        this.lifetime -= deltaTime;
        
        this.rotation.x += deltaTime * 5;
        this.rotation.y += deltaTime * 3;
        this.rotation.z += deltaTime * 7;
        
        this.trail.push({ ...this.position });
        if (this.trail.length > 10) {
            this.trail.shift();
        }
    }
    
    render(renderer) {
        for (let i = 0; i < this.trail.length; i++) {
            const trailPos = this.trail[i];
            const alpha = (i + 1) / this.trail.length * 0.5;
            
            let trailMatrix = MathUtils.matrix4x4.translate(
                trailPos.x,
                trailPos.y,
                trailPos.z
            );
            
            const trailScale = this.scale.x * 0.5 * (i + 1) / this.trail.length;
            trailMatrix = MathUtils.matrix4x4.multiply(
                trailMatrix,
                MathUtils.matrix4x4.scale(trailScale, trailScale, trailScale)
            );
            
            const trailColor = [...this.color];
            trailColor[3] = alpha;
            renderer.drawSimple(renderer.buffers.sphere, trailMatrix, trailColor);
        }
        
        let modelMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y,
            this.position.z
        );
        
        const speed = Math.sqrt(
            this.velocity.x * this.velocity.x +
            this.velocity.y * this.velocity.y +
            this.velocity.z * this.velocity.z
        );
        
        if (speed > 0) {
            const dirX = this.velocity.x / speed;
            const dirY = this.velocity.y / speed;
            const dirZ = this.velocity.z / speed;
            
            const angleY = Math.atan2(dirX, -dirZ);
            const angleX = -Math.asin(dirY);
            
            modelMatrix = MathUtils.matrix4x4.multiply(
                modelMatrix,
                MathUtils.matrix4x4.rotateY(angleY)
            );
            modelMatrix = MathUtils.matrix4x4.multiply(
                modelMatrix,
                MathUtils.matrix4x4.rotateX(angleX)
            );
        }
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.scale(this.scale.x, this.scale.y, this.scale.z)
        );
        
        let geometry = renderer.buffers.sphere;
        
        switch (this.type) {
            case 'arrow':
                geometry = renderer.buffers.cylinder;
                break;
            case 'water':
                geometry = renderer.buffers.sphere;
                break;
            case 'laser':
                geometry = renderer.buffers.cylinder;
                break;
            case 'missile':
                geometry = renderer.buffers.cylinder;
                break;
        }
        
        renderer.drawSimple(geometry, modelMatrix, this.color);
        
        if (this.type === 'missile') {
            this.renderFlame(renderer);
        }
    }
    
    renderFlame(renderer) {
        const flameOffset = -this.scale.z * 1.5;
        
        let flameMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y,
            this.position.z
        );
        
        const speed = Math.sqrt(
            this.velocity.x * this.velocity.x +
            this.velocity.y * this.velocity.y +
            this.velocity.z * this.velocity.z
        );
        
        if (speed > 0) {
            const dirX = this.velocity.x / speed;
            const dirY = this.velocity.y / speed;
            const dirZ = this.velocity.z / speed;
            
            const angleY = Math.atan2(dirX, -dirZ);
            const angleX = -Math.asin(dirY);
            
            flameMatrix = MathUtils.matrix4x4.multiply(
                flameMatrix,
                MathUtils.matrix4x4.rotateY(angleY)
            );
            flameMatrix = MathUtils.matrix4x4.multiply(
                flameMatrix,
                MathUtils.matrix4x4.rotateX(angleX)
            );
        }
        
        flameMatrix = MathUtils.matrix4x4.multiply(
            flameMatrix,
            MathUtils.matrix4x4.translate(0, 0, flameOffset)
        );
        
        const flameScale = 0.1 + Math.sin(Date.now() * 0.02) * 0.03;
        flameMatrix = MathUtils.matrix4x4.multiply(
            flameMatrix,
            MathUtils.matrix4x4.scale(flameScale, flameScale, flameScale * 2)
        );
        
        const flameColor = [
            1.0,
            0.5 + Math.random() * 0.3,
            0.1,
            0.8
        ];
        
        renderer.drawSimple(renderer.buffers.sphere, flameMatrix, flameColor);
    }
}
