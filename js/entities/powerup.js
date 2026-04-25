class Powerup {
    constructor(options = {}) {
        this.position = options.position || { 
            x: MathUtils.randomRange(-5, 5), 
            y: MathUtils.randomRange(-2, 2), 
            z: MathUtils.randomRange(-7, -4) 
        };
        this.type = options.type || this.getRandomType();
        
        this.rotation = { x: 0, y: 0, z: 0 };
        this.rotationSpeed = { x: 1, y: 2, z: 0.5 };
        
        this.scale = 0.4;
        this.radius = 0.5;
        
        this.lifetime = options.lifetime || 15;
        this.bobOffset = Math.random() * Math.PI * 2;
        
        this.color = this.getColorByType();
        this.glowIntensity = 0;
    }
    
    getRandomType() {
        const types = ['doubleDamage', 'slowTargets', 'rapidFire', 'doublePoints'];
        return types[Math.floor(Math.random() * types.length)];
    }
    
    getColorByType() {
        switch (this.type) {
            case 'doubleDamage':
                return [1.0, 0.2, 0.2, 1.0];
            case 'slowTargets':
                return [0.2, 0.5, 1.0, 1.0];
            case 'rapidFire':
                return [1.0, 1.0, 0.2, 1.0];
            case 'doublePoints':
                return [0.2, 1.0, 0.2, 1.0];
            default:
                return [1.0, 1.0, 1.0, 1.0];
        }
    }
    
    getSymbolByType() {
        switch (this.type) {
            case 'doubleDamage':
                return '2x';
            case 'slowTargets':
                return '慢';
            case 'rapidFire':
                return '快';
            case 'doublePoints':
                return '★';
            default:
                return '?';
        }
    }
    
    update(deltaTime) {
        this.lifetime -= deltaTime;
        
        this.bobOffset += deltaTime * 3;
        const bobY = Math.sin(this.bobOffset) * 0.2;
        this.position.y = this.position.y + bobY * deltaTime;
        
        this.rotation.x += this.rotationSpeed.x * deltaTime;
        this.rotation.y += this.rotationSpeed.y * deltaTime;
        this.rotation.z += this.rotationSpeed.z * deltaTime;
        
        this.glowIntensity = (Math.sin(Date.now() * 0.005) + 1) * 0.5;
    }
    
    render(renderer) {
        if (this.lifetime < 0) return;
        
        if (this.lifetime < 3) {
            const blink = Math.sin(Date.now() * 0.02) > 0;
            if (!blink) return;
        }
        
        const bobY = Math.sin(this.bobOffset) * 0.2;
        
        let modelMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y + bobY,
            this.position.z
        );
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateX(this.rotation.x)
        );
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateY(this.rotation.y)
        );
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateZ(this.rotation.z)
        );
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.scale(this.scale, this.scale, this.scale)
        );
        
        this.renderGlow(renderer, bobY);
        
        renderer.drawSimple(renderer.buffers.cube, modelMatrix, this.color);
        
        this.renderCore(renderer, bobY);
    }
    
    renderGlow(renderer, bobY) {
        let glowMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y + bobY,
            this.position.z
        );
        
        const glowScale = this.scale * (1.5 + this.glowIntensity * 0.5);
        glowMatrix = MathUtils.matrix4x4.multiply(
            glowMatrix,
            MathUtils.matrix4x4.scale(glowScale, glowScale, glowScale)
        );
        
        const glowColor = [...this.color];
        glowColor[3] = 0.3 + this.glowIntensity * 0.3;
        
        renderer.drawSimple(renderer.buffers.sphere, glowMatrix, glowColor);
    }
    
    renderCore(renderer, bobY) {
        let coreMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y + bobY,
            this.position.z
        );
        
        const pulseScale = 0.3 + Math.sin(Date.now() * 0.01) * 0.05;
        coreMatrix = MathUtils.matrix4x4.multiply(
            coreMatrix,
            MathUtils.matrix4x4.scale(pulseScale, pulseScale, pulseScale)
        );
        
        const coreColor = [1.0, 1.0, 1.0, 1.0];
        renderer.drawSimple(renderer.buffers.sphere, coreMatrix, coreColor);
    }
}

class Particle {
    constructor(options = {}) {
        this.position = options.position || { x: 0, y: 0, z: 0 };
        this.velocity = options.velocity || { x: 0, y: 0, z: 0 };
        this.acceleration = options.acceleration || { x: 0, y: -5, z: 0 };
        this.color = options.color || [1.0, 1.0, 1.0, 1.0];
        this.size = options.size || 0.1;
        this.lifetime = options.lifetime || 1.0;
        this.maxLifetime = this.lifetime;
        this.rotation = options.rotation || { x: 0, y: 0, z: 0 };
        this.rotationSpeed = options.rotationSpeed || {
            x: MathUtils.randomRange(-5, 5),
            y: MathUtils.randomRange(-5, 5),
            z: MathUtils.randomRange(-5, 5)
        };
        
        this.startSize = this.size;
        this.startColor = [...this.color];
    }
    
    update(deltaTime) {
        this.lifetime -= deltaTime;
        
        this.velocity.x += this.acceleration.x * deltaTime;
        this.velocity.y += this.acceleration.y * deltaTime;
        this.velocity.z += this.acceleration.z * deltaTime;
        
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;
        
        this.rotation.x += this.rotationSpeed.x * deltaTime;
        this.rotation.y += this.rotationSpeed.y * deltaTime;
        this.rotation.z += this.rotationSpeed.z * deltaTime;
        
        const lifeRatio = this.lifetime / this.maxLifetime;
        this.size = this.startSize * MathUtils.easing.easeOutQuad(lifeRatio);
        this.color[3] = this.startColor[3] * lifeRatio;
    }
    
    render(renderer) {
        if (this.lifetime <= 0) return;
        
        let modelMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y,
            this.position.z
        );
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateX(this.rotation.x)
        );
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateY(this.rotation.y)
        );
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateZ(this.rotation.z)
        );
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.scale(this.size, this.size, this.size)
        );
        
        renderer.drawSimple(renderer.buffers.sphere, modelMatrix, this.color);
    }
}
