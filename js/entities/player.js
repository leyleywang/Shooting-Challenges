class Player {
    constructor(game) {
        this.game = game;
        this.position = { x: 0, y: 0, z: 8 };
        this.rotation = { x: 0, y: 0, z: 0 };
        this.targetRotation = { x: 0, y: 0, z: 0 };
        
        this.weapons = [
            {
                name: '弓箭',
                damage: 1,
                fireRate: 0.3,
                projectileSpeed: 15,
                projectileType: 'arrow',
                color: [0.8, 0.6, 0.2, 1.0]
            },
            {
                name: '水枪',
                damage: 1.5,
                fireRate: 0.2,
                projectileSpeed: 18,
                projectileType: 'water',
                color: [0.2, 0.6, 1.0, 1.0]
            },
            {
                name: '激光枪',
                damage: 2,
                fireRate: 0.15,
                projectileSpeed: 25,
                projectileType: 'laser',
                color: [1.0, 0.2, 0.2, 1.0]
            },
            {
                name: '导弹炮',
                damage: 4,
                fireRate: 0.8,
                projectileSpeed: 10,
                projectileType: 'missile',
                color: [0.5, 0.5, 0.5, 1.0]
            }
        ];
        
        this.currentWeaponIndex = 0;
        this.currentWeapon = this.weapons[0];
        this.lastFireTime = 0;
        
        this.powerups = {};
        this.powerupTimers = {};
        
        this.bobOffset = 0;
    }
    
    selectWeapon(index) {
        if (index >= 0 && index < this.weapons.length) {
            this.currentWeaponIndex = index;
            this.currentWeapon = this.weapons[index];
            this.game.uiSystem.updateWeapon(this.currentWeapon.name);
        }
    }
    
    shoot(targetPos) {
        const now = Date.now();
        const fireRate = this.currentWeapon.fireRate * 1000;
        
        if (now - this.lastFireTime < fireRate) {
            return;
        }
        
        this.lastFireTime = now;
        
        const direction = {
            x: targetPos.x - this.position.x,
            y: targetPos.y - this.position.y,
            z: targetPos.z - this.position.z
        };
        
        const length = Math.sqrt(
            direction.x * direction.x +
            direction.y * direction.y +
            direction.z * direction.z
        );
        
        if (length > 0) {
            direction.x /= length;
            direction.y /= length;
            direction.z /= length;
        }
        
        const projectile = new Projectile({
            position: { ...this.position },
            velocity: {
                x: direction.x * this.currentWeapon.projectileSpeed,
                y: direction.y * this.currentWeapon.projectileSpeed,
                z: direction.z * this.currentWeapon.projectileSpeed
            },
            type: this.currentWeapon.projectileType,
            color: [...this.currentWeapon.color],
            damage: this.currentWeapon.damage
        });
        
        this.game.projectiles.push(projectile);
    }
    
    activatePowerup(type) {
        this.powerups[type] = true;
        this.powerupTimers[type] = 10;
        
        let powerupName = '';
        switch (type) {
            case 'doubleDamage':
                powerupName = '双倍伤害';
                break;
            case 'slowTargets':
                powerupName = '目标减速';
                this.slowAllTargets();
                break;
            case 'rapidFire':
                powerupName = '快速射击';
                break;
            case 'doublePoints':
                powerupName = '双倍分数';
                break;
        }
        
        this.game.uiSystem.updatePowerup(powerupName);
    }
    
    hasPowerup(type) {
        return this.powerups[type] === true;
    }
    
    slowAllTargets() {
        for (const target of this.game.targets) {
            target.slowed = true;
            target.slowTimer = 10;
        }
    }
    
    update(deltaTime, targetPos) {
        for (const type in this.powerupTimers) {
            this.powerupTimers[type] -= deltaTime;
            if (this.powerupTimers[type] <= 0) {
                delete this.powerups[type];
                delete this.powerupTimers[type];
                this.game.uiSystem.updatePowerup('无');
            }
        }
        
        this.targetRotation.x = (targetPos.y - this.position.y) * 0.1;
        this.targetRotation.y = (targetPos.x - this.position.x) * 0.05;
        
        this.rotation.x = MathUtils.lerp(this.rotation.x, this.targetRotation.x, deltaTime * 10);
        this.rotation.y = MathUtils.lerp(this.rotation.y, this.targetRotation.y, deltaTime * 10);
        
        this.bobOffset += deltaTime * 2;
    }
    
    render(renderer) {
        const bobY = Math.sin(this.bobOffset) * 0.1;
        
        let modelMatrix = MathUtils.matrix4x4.translate(
            this.position.x,
            this.position.y + bobY,
            this.position.z
        );
        
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateY(this.rotation.y)
        );
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.rotateX(this.rotation.x)
        );
        
        const weaponScale = 0.3;
        modelMatrix = MathUtils.matrix4x4.multiply(
            modelMatrix,
            MathUtils.matrix4x4.scale(weaponScale, weaponScale, weaponScale)
        );
        
        const geometry = renderer.buffers.cylinder;
        renderer.drawSimple(geometry, modelMatrix, this.currentWeapon.color);
        
        this.renderCrosshairHint(renderer);
    }
    
    renderCrosshairHint(renderer) {
        const mousePos = this.game.mouseWorldPos;
        
        let hintMatrix = MathUtils.matrix4x4.translate(
            mousePos.x,
            mousePos.y,
            mousePos.z
        );
        
        const scale = 0.05 + Math.sin(Date.now() * 0.01) * 0.02;
        hintMatrix = MathUtils.matrix4x4.multiply(
            hintMatrix,
            MathUtils.matrix4x4.scale(scale, scale, scale)
        );
        
        const geometry = renderer.buffers.sphere;
        renderer.drawSimple(geometry, hintMatrix, [1.0, 1.0, 1.0, 0.5]);
    }
}
