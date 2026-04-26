class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.renderer = new WebGLRenderer(this.canvas);
        this.uiSystem = new UISystem(this);
        
        this.state = 'menu';
        this.currentLevel = 1;
        this.maxUnlockedLevel = 1;
        this.score = 0;
        this.highScore = 0;
        this.kills = 0;
        this.timeRemaining = 60;
        this.levelStartTime = 0;
        
        this.player = null;
        this.targets = [];
        this.projectiles = [];
        this.powerups = [];
        this.particles = [];
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseWorldPos = { x: 0, y: 0, z: 0 };
        
        this.lastTime = 0;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        this.player = new Player(this);
        this.levelSystem = new LevelSystem(this);
        this.collisionSystem = new CollisionSystem(this);
        
        this.setupEventListeners();
        this.loadProgress();
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.renderer.resize();
        });
        
        document.addEventListener('mousemove', (e) => {
            this.onMouseMove(e);
        });
        
        document.addEventListener('click', (e) => {
            this.onClick(e);
        });
        
        document.addEventListener('keydown', (e) => {
            this.onKeyDown(e);
        });
        
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('next-level-button').addEventListener('click', () => {
            this.nextLevel();
        });
        
        document.getElementById('restart-button').addEventListener('click', () => {
            this.restartLevel();
        });
        
        document.getElementById('menu-button').addEventListener('click', () => {
            this.goToMenu();
        });
        
        document.getElementById('resume-button').addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('quit-button').addEventListener('click', () => {
            this.goToMenu();
        });
    }
    
    onMouseMove(e) {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        
        const crosshair = document.getElementById('crosshair');
        crosshair.style.left = this.mouseX + 'px';
        crosshair.style.top = this.mouseY + 'px';
        
        this.updateMouseWorldPosition();
    }
    
    updateMouseWorldPosition() {
        const x = (this.mouseX / window.innerWidth) * 2 - 1;
        const y = -(this.mouseY / window.innerHeight) * 2 + 1;
        
        const fov = MathUtils.degToRad(60);
        const aspect = window.innerWidth / window.innerHeight;
        const targetZ = -10;
        
        const worldX = x * Math.tan(fov / 2) * aspect * Math.abs(targetZ);
        const worldY = y * Math.tan(fov / 2) * Math.abs(targetZ);
        
        this.mouseWorldPos = {
            x: worldX,
            y: worldY,
            z: targetZ
        };
    }
    
    onClick(e) {
        if (this.state === 'playing') {
            const hitTarget = this.checkRaycastHit();
            
            if (hitTarget !== null) {
                this.player.shoot(this.mouseWorldPos);
                
                const damage = this.player.currentWeapon.damage * (this.player.hasPowerup('doubleDamage') ? 2 : 1);
                hitTarget.health -= damage;
                
                this.createHitParticles(hitTarget.position);
                
                if (hitTarget.health <= 0) {
                    const index = this.targets.indexOf(hitTarget);
                    if (index !== -1) {
                        this.destroyTarget(index);
                    }
                }
            } else {
                this.player.shoot(this.mouseWorldPos);
            }
        }
    }
    
    checkRaycastHit() {
        const screenX = (this.mouseX / window.innerWidth) * 2 - 1;
        const screenY = -(this.mouseY / window.innerHeight) * 2 + 1;
        
        const fov = MathUtils.degToRad(60);
        const aspect = window.innerWidth / window.innerHeight;
        
        const rayDirX = screenX * Math.tan(fov / 2) * aspect;
        const rayDirY = screenY * Math.tan(fov / 2);
        
        const rayOrigin = { x: 0, y: 0, z: 10 };
        const rayDirection = MathUtils.normalize3D(rayDirX, rayDirY, -1);
        
        let nearestHit = null;
        let nearestDistance = Infinity;
        
        for (const target of this.targets) {
            if (target.hidden && target.hiddenTimer > 1.0 && target.hiddenTimer < target.hiddenInterval - 1.0) {
                continue;
            }
            
            const collisionRadius = target.radius * 1.8;
            
            const hit = this.checkRaySphereIntersection(
                rayOrigin,
                rayDirection,
                target.position,
                collisionRadius
            );
            
            if (hit !== null && hit < nearestDistance) {
                nearestDistance = hit;
                nearestHit = target;
            }
        }
        
        return nearestHit;
    }
    
    checkRaySphereIntersection(rayOrigin, rayDir, sphereCenter, sphereRadius) {
        const oc = {
            x: rayOrigin.x - sphereCenter.x,
            y: rayOrigin.y - sphereCenter.y,
            z: rayOrigin.z - sphereCenter.z
        };
        
        const a = rayDir.x * rayDir.x + rayDir.y * rayDir.y + rayDir.z * rayDir.z;
        const b = 2 * (oc.x * rayDir.x + oc.y * rayDir.y + oc.z * rayDir.z);
        const c = (oc.x * oc.x + oc.y * oc.y + oc.z * oc.z) - sphereRadius * sphereRadius;
        
        const discriminant = b * b - 4 * a * c;
        
        if (discriminant < 0) {
            return null;
        }
        
        const t = (-b - Math.sqrt(discriminant)) / (2 * a);
        
        if (t > 0) {
            return t;
        }
        
        return null;
    }
    
    onKeyDown(e) {
        if (e.key === 'Escape') {
            if (this.state === 'playing') {
                this.pauseGame();
            } else if (this.state === 'paused') {
                this.resumeGame();
            }
        }
        
        if (this.state === 'playing') {
            if (e.key === '1') {
                this.player.selectWeapon(0);
            } else if (e.key === '2' && this.maxUnlockedLevel >= 3) {
                this.player.selectWeapon(1);
            } else if (e.key === '3' && this.maxUnlockedLevel >= 6) {
                this.player.selectWeapon(2);
            } else if (e.key === '4' && this.maxUnlockedLevel >= 9) {
                this.player.selectWeapon(3);
            }
        }
    }
    
    startGame() {
        this.currentLevel = 1;
        this.score = 0;
        this.kills = 0;
        this.startLevel(this.currentLevel);
    }
    
    startLevel(level) {
        this.currentLevel = level;
        this.levelSystem.configureLevel(level);
        this.kills = 0;
        this.timeRemaining = this.levelSystem.levelData.timeLimit;
        this.levelStartTime = Date.now();
        this.targets = [];
        this.projectiles = [];
        this.powerups = [];
        this.particles = [];
        
        this.levelSystem.spawnTargets();
        this.state = 'playing';
        this.uiSystem.hideAllScreens();
        this.lastTime = performance.now();
        
        document.body.classList.add('game-playing');
        document.getElementById('crosshair').style.display = 'block';
        
        if (!this.animationId) {
            this.gameLoop();
        }
    }
    
    nextLevel() {
        if (this.currentLevel < 10) {
            this.currentLevel++;
            if (this.currentLevel > this.maxUnlockedLevel) {
                this.maxUnlockedLevel = this.currentLevel;
                this.saveProgress();
            }
            this.startLevel(this.currentLevel);
        } else {
            this.goToMenu();
        }
    }
    
    restartLevel() {
        this.startLevel(this.currentLevel);
    }
    
    goToMenu() {
        this.state = 'menu';
        this.uiSystem.hideAllScreens();
        this.uiSystem.showScreen('start-screen');
        
        document.body.classList.remove('game-playing');
        document.getElementById('crosshair').style.display = 'none';
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    pauseGame() {
        this.state = 'paused';
        this.uiSystem.showScreen('pause-screen');
        
        document.body.classList.remove('game-playing');
    }
    
    resumeGame() {
        this.state = 'playing';
        this.uiSystem.hideAllScreens();
        this.lastTime = performance.now();
        
        document.body.classList.add('game-playing');
    }
    
    gameLoop(currentTime = performance.now()) {
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        if (this.state === 'playing') {
            this.update(deltaTime);
        }
        
        this.render();
        
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }
    
    update(deltaTime) {
        this.timeRemaining -= deltaTime;
        this.uiSystem.updateTime(this.timeRemaining);
        
        if (this.timeRemaining <= 0) {
            this.gameOver();
            return;
        }
        
        if (this.kills >= this.levelSystem.levelData.targetCount) {
            this.levelComplete();
            return;
        }
        
        this.player.update(deltaTime, this.mouseWorldPos);
        
        for (let i = this.targets.length - 1; i >= 0; i--) {
            this.targets[i].update(deltaTime);
        }
        
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            projectile.update(deltaTime);
            
            if (projectile.lifetime <= 0 || projectile.position.z < -10 || projectile.position.z > 10) {
                this.projectiles.splice(i, 1);
                continue;
            }
            
            for (let j = this.targets.length - 1; j >= 0; j--) {
                const target = this.targets[j];
                if (this.collisionSystem.checkCollision(projectile, target)) {
                    const damage = this.player.currentWeapon.damage * (this.player.hasPowerup('doubleDamage') ? 2 : 1);
                    target.health -= damage;
                    
                    this.createHitParticles(target.position);
                    
                    if (target.health <= 0) {
                        this.destroyTarget(j);
                    }
                    
                    this.projectiles.splice(i, 1);
                    break;
                }
            }
        }
        
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const powerup = this.powerups[i];
            powerup.update(deltaTime);
            
            if (this.collisionSystem.checkPowerupCollision(this.mouseWorldPos, powerup)) {
                this.player.activatePowerup(powerup.type);
                this.powerups.splice(i, 1);
            }
        }
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            if (this.particles[i].lifetime <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        if (Math.random() < 0.001 * this.currentLevel) {
            this.levelSystem.spawnPowerup();
        }
    }
    
    render() {
        this.renderer.clear();
        
        for (const target of this.targets) {
            target.render(this.renderer);
        }
        
        for (const projectile of this.projectiles) {
            projectile.render(this.renderer);
        }
        
        for (const powerup of this.powerups) {
            powerup.render(this.renderer);
        }
        
        for (const particle of this.particles) {
            particle.render(this.renderer);
        }
        
        this.player.render(this.renderer);
    }
    
    destroyTarget(index) {
        const target = this.targets[index];
        this.createExplosionParticles(target.position, target.color);
        
        const points = target.points * (this.player.hasPowerup('doublePoints') ? 2 : 1);
        this.score += points;
        this.kills++;
        
        this.uiSystem.updateScore(this.score);
        this.uiSystem.updateKills(this.kills, this.levelSystem.levelData.targetCount);
        
        this.targets.splice(index, 1);
        
        if (this.targets.length < this.levelSystem.levelData.maxActiveTargets) {
            this.levelSystem.spawnSingleTarget();
        }
    }
    
    createHitParticles(position) {
        for (let i = 0; i < 10; i++) {
            const particle = new Particle({
                position: { ...position },
                velocity: {
                    x: MathUtils.randomRange(-2, 2),
                    y: MathUtils.randomRange(-2, 2),
                    z: MathUtils.randomRange(-2, 2)
                },
                color: [1.0, 1.0, 0.5, 1.0],
                size: MathUtils.randomRange(0.1, 0.3),
                lifetime: MathUtils.randomRange(0.3, 0.6)
            });
            this.particles.push(particle);
        }
    }
    
    createExplosionParticles(position, color) {
        for (let i = 0; i < 30; i++) {
            const particle = new Particle({
                position: { ...position },
                velocity: {
                    x: MathUtils.randomRange(-5, 5),
                    y: MathUtils.randomRange(-5, 5),
                    z: MathUtils.randomRange(-5, 5)
                },
                color: [...color, 1.0],
                size: MathUtils.randomRange(0.1, 0.5),
                lifetime: MathUtils.randomRange(0.5, 1.5)
            });
            this.particles.push(particle);
        }
    }
    
    levelComplete() {
        this.state = 'levelComplete';
        
        document.body.classList.remove('game-playing');
        document.getElementById('crosshair').style.display = 'none';
        
        const timeSpent = Math.floor((Date.now() - this.levelStartTime) / 1000);
        const timeBonus = Math.max(0, this.levelSystem.levelData.timeLimit - timeSpent) * 10;
        this.score += timeBonus;
        
        this.uiSystem.showLevelComplete(
            this.currentLevel,
            this.score,
            this.kills,
            timeSpent
        );
        
        const reward = this.levelSystem.getReward(this.currentLevel);
        if (reward) {
            this.uiSystem.showReward(reward);
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveProgress();
        }
    }
    
    gameOver() {
        this.state = 'gameOver';
        
        document.body.classList.remove('game-playing');
        document.getElementById('crosshair').style.display = 'none';
        
        this.uiSystem.showGameOver(this.score, this.kills, this.currentLevel);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveProgress();
        }
    }
    
    saveProgress() {
        const data = {
            maxUnlockedLevel: this.maxUnlockedLevel,
            highScore: this.highScore
        };
        localStorage.setItem('shootingGameSave', JSON.stringify(data));
    }
    
    loadProgress() {
        const saved = localStorage.getItem('shootingGameSave');
        if (saved) {
            const data = JSON.parse(saved);
            this.maxUnlockedLevel = data.maxUnlockedLevel || 1;
            this.highScore = data.highScore || 0;
        }
    }
}
