class Target {
    constructor(options = {}) {
        this.position = options.position || { 
            x: MathUtils.randomRange(-6, 6), 
            y: MathUtils.randomRange(-3, 3), 
            z: MathUtils.randomRange(-8, -3) 
        };
        this.type = options.type || 'balloon';
        this.color = options.color || this.getRandomColor();
        this.health = options.health || 1;
        this.maxHealth = this.health;
        this.points = options.points || 100;
        this.speed = options.speed || 1;
        this.baseSpeed = this.speed;
        
        this.rotation = { 
            x: Math.random() * Math.PI * 2, 
            y: Math.random() * Math.PI * 2, 
            z: Math.random() * Math.PI * 2 
        };
        this.rotationSpeed = {
            x: MathUtils.randomRange(-1, 1),
            y: MathUtils.randomRange(-1, 1),
            z: MathUtils.randomRange(-1, 1)
        };
        
        this.scale = this.getScaleByType();
        this.radius = this.getRadiusByType();
        
        this.velocity = {
            x: MathUtils.randomRange(-1, 1) * this.speed,
            y: MathUtils.randomRange(-1, 1) * this.speed,
            z: MathUtils.randomRange(-0.5, 0.5) * this.speed
        };
        
        this.movePattern = options.movePattern || 'linear';
        this.moveTimer = Math.random() * Math.PI * 2;
        this.originalPosition = { ...this.position };
        
        this.slowed = false;
        this.slowTimer = 0;
        this.hidden = options.hidden || false;
        this.hiddenTimer = 0;
        this.hiddenInterval = MathUtils.randomRange(3, 6);
    }
    
    getRandomColor() {
        const colors = [
            [1.0, 0.2, 0.2, 1.0],
            [0.2, 1.0, 0.2, 1.0],
            [0.2, 0.2, 1.0, 1.0],
            [1.0, 1.0, 0.2, 1.0],
            [1.0, 0.2, 1.0, 1.0],
            [0.2, 1.0, 1.0, 1.0],
            [1.0, 0.6, 0.2, 1.0],
            [0.6, 0.2, 1.0, 1.0]
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    getScaleByType() {
        switch (this.type) {
            case 'balloon':
                return { x: 0.5, y: 0.5, z: 0.5 };
            case 'monster':
                return { x: 0.6, y: 0.6, z: 0.6 };
            case 'boss':
                return { x: 1.0, y: 1.0, z: 1.0 };
            case 'fast':
                return { x: 0.35, y: 0.35, z: 0.35 };
            case 'hidden':
                return { x: 0.45, y: 0.45, z: 0.45 };
            default:
                return { x: 0.5, y: 0.5, z: 0.5 };
        }
    }
    
    getRadiusByType() {
        switch (this.type) {
            case 'balloon':
                return 0.5;
            case 'monster':
                return 0.6;
            case 'boss':
                return 1.0;
            case 'fast':
                return 0.35;
            case 'hidden':
                return 0.45;
            default:
                return 0.5;
        }
    }
    
    update(deltaTime) {
        if (this.slowed) {
            this.slowTimer -= deltaTime;
            if (this.slowTimer <= 0) {
                this.slowed = false;
                this.speed = this.baseSpeed;
            } else {
                this.speed = this.baseSpeed * 0.3;
            }
        }
        
        this.moveTimer += deltaTime * this.speed;
        
        switch (this.movePattern) {
            case 'linear':
                this.position.x += this.velocity.x * deltaTime * this.speed;
                this.position.y += this.velocity.y * deltaTime * this.speed;
                this.position.z += this.velocity.z * deltaTime * this.speed;
                break;
                
            case 'sine':
                this.position.x = this.originalPosition.x + Math.sin(this.moveTimer * 2) * 2;
                this.position.y = this.originalPosition.y + Math.cos(this.moveTimer * 1.5) * 1.5;
                this.position.z += this.velocity.z * deltaTime * this.speed;
                break;
                
            case 'circle':
                this.position.x = this.originalPosition.x + Math.cos(this.moveTimer) * 2;
                this.position.y = this.originalPosition.y + Math.sin(this.moveTimer) * 2;
                break;
                
            case 'zigzag':
                this.position.x += Math.sign(Math.sin(this.moveTimer * 3)) * this.speed * deltaTime * 3;
                this.position.y += this.velocity.y * deltaTime * this.speed;
                break;
        }
        
        this.boundaryCheck();
        
        this.rotation.x += this.rotationSpeed.x * deltaTime * this.speed;
        this.rotation.y += this.rotationSpeed.y * deltaTime * this.speed;
        this.rotation.z += this.rotationSpeed.z * deltaTime * this.speed;
        
        if (this.hidden) {
            this.hiddenTimer += deltaTime;
            if (this.hiddenTimer >= this.hiddenInterval) {
                this.hiddenTimer = 0;
                this.hiddenInterval = MathUtils.randomRange(3, 6);
            }
        }
    }
    
    boundaryCheck() {
        if (this.position.x < -7 || this.position.x > 7) {
            this.velocity.x *= -1;
            this.position.x = MathUtils.clamp(this.position.x, -7, 7);
        }
        if (this.position.y < -4 || this.position.y > 4) {
            this.velocity.y *= -1;
            this.position.y = MathUtils.clamp(this.position.y, -4, 4);
        }
        if (this.position.z < -9 || this.position.z > -2) {
            this.velocity.z *= -1;
            this.position.z = MathUtils.clamp(this.position.z, -9, -2);
        }
    }
    
    render(renderer) {
        if (this.hidden) {
            const visible = this.hiddenTimer < 1.0 || this.hiddenTimer > this.hiddenInterval - 1.0;
            if (!visible) return;
        }
        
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
        
        const pulseScale = 1 + Math.sin(Date.now() * 0.005) * 0.05;
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.scale(
                this.scale.x * pulseScale,
                this.scale.y * pulseScale,
                this.scale.z * pulseScale
            )
        );
        
        let geometry = renderer.buffers.sphere;
        let renderColor = [...this.color];
        
        if (this.slowed) {
            renderColor[2] = 1.0;
            renderColor[1] *= 0.5;
        }
        
        if (this.hidden && this.hiddenTimer > 0.5 && this.hiddenTimer < this.hiddenInterval - 0.5) {
            renderColor[3] = 0.3;
        }
        
        switch (this.type) {
            case 'balloon':
                geometry = renderer.buffers.sphere;
                break;
            case 'monster':
                geometry = renderer.buffers.cube;
                break;
            case 'boss':
                geometry = renderer.buffers.torus;
                renderColor[0] *= 1.5;
                break;
            case 'fast':
                geometry = renderer.buffers.sphere;
                renderColor[3] = 0.8;
                break;
            case 'hidden':
                geometry = renderer.buffers.sphere;
                break;
        }
        
        renderer.drawSimple(geometry, modelMatrix, renderColor);
        
        if (this.health < this.maxHealth) {
            this.renderHealthBar(renderer);
        }
        
        if (this.type === 'monster') {
            this.renderEyes(renderer);
        }
    }
    
    renderHealthBar(renderer) {
        const barWidth = 1.0;
        const barHeight = 0.1;
        const healthPercent = this.health / this.maxHealth;
        
        let barMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y + this.scale.y + 0.3,
            this.position.z
        );
        
        barMatrix = MathUtils.matrix4x4.multiply(
            barMatrix,
            MathUtils.matrix4x4.scale(barWidth * 0.5, barHeight * 0.5, 0.05)
        );
        
        renderer.drawSimple(renderer.buffers.plane, barMatrix, [0.3, 0.3, 0.3, 1.0]);
        
        let healthMatrix = MathUtils.matrix4x4.translate(
            this.position.x - barWidth * 0.5 * (1 - healthPercent),
            this.position.y + this.scale.y + 0.3,
            this.position.z + 0.01
        );
        
        healthMatrix = MathUtils.matrix4x4.multiply(
            healthMatrix,
            MathUtils.matrix4x4.scale(barWidth * 0.5 * healthPercent, barHeight * 0.5, 0.05)
        );
        
        const healthColor = healthPercent > 0.5 ? [0.2, 1.0, 0.2, 1.0] :
                           healthPercent > 0.25 ? [1.0, 0.8, 0.0, 1.0] :
                           [1.0, 0.2, 0.2, 1.0];
        
        renderer.drawSimple(renderer.buffers.plane, healthMatrix, healthColor);
    }
    
    renderEyes(renderer) {
        const eyeOffset = 0.3;
        const eyeScale = 0.15;
        
        const eyePositions = [
            { x: -eyeOffset, y: 0.2, z: this.scale.z },
            { x: eyeOffset, y: 0.2, z: this.scale.z }
        ];
        
        for (const eyePos of eyePositions) {
            let eyeMatrix = MathUtils.matrix4x4.translate(
                this.position.x + eyePos.x * this.scale.x,
                this.position.y + eyePos.y * this.scale.y,
                this.position.z + eyePos.z
            );
            
            const eyePulse = 1 + Math.sin(Date.now() * 0.01) * 0.1;
            eyeMatrix = MathUtils.matrix4x4.multiply(
                eyeMatrix,
                MathUtils.matrix4x4.scale(eyeScale * eyePulse, eyeScale * eyePulse, 0.1)
            );
            
            renderer.drawSimple(renderer.buffers.sphere, eyeMatrix, [1.0, 1.0, 1.0, 1.0]);
            
            let pupilMatrix = MathUtils.matrix4x4.translate(
                this.position.x + eyePos.x * this.scale.x,
                this.position.y + eyePos.y * this.scale.y,
                this.position.z + eyePos.z + 0.05
            );
            
            pupilMatrix = MathUtils.matrix4x4.multiply(
                pupilMatrix,
                MathUtils.matrix4x4.scale(eyeScale * 0.5, eyeScale * 0.5, 0.1)
            );
            
            renderer.drawSimple(renderer.buffers.sphere, pupilMatrix, [0.0, 0.0, 0.0, 1.0]);
        }
    }
}
