class LevelSystem {
    constructor(game) {
        this.game = game;
        this.currentLevel = 1;
        this.levelData = this.getLevelData(1);
        
        this.movePatterns = ['linear', 'sine', 'circle', 'zigzag'];
    }
    
    getLevelData(level) {
        const baseTimeLimit = 60;
        const baseTargetCount = 10;
        const baseActiveTargets = 5;
        const baseSpeed = 1;
        
        const levels = {
            1: {
                name: '新手训练',
                timeLimit: baseTimeLimit,
                targetCount: baseTargetCount,
                maxActiveTargets: baseActiveTargets,
                targetTypes: ['balloon'],
                targetSpeeds: [baseSpeed * 0.5],
                targetHealth: [1],
                targetPoints: [100],
                movePatterns: ['linear'],
                hiddenTargets: false,
                reward: null
            },
            2: {
                name: '气球狂潮',
                timeLimit: baseTimeLimit,
                targetCount: baseTargetCount + 5,
                maxActiveTargets: baseActiveTargets + 1,
                targetTypes: ['balloon'],
                targetSpeeds: [baseSpeed * 0.7],
                targetHealth: [1],
                targetPoints: [100],
                movePatterns: ['linear', 'sine'],
                hiddenTargets: false,
                reward: null
            },
            3: {
                name: '怪物来袭',
                timeLimit: baseTimeLimit,
                targetCount: baseTargetCount + 8,
                maxActiveTargets: baseActiveTargets + 2,
                targetTypes: ['balloon', 'monster'],
                targetSpeeds: [baseSpeed * 0.6, baseSpeed * 0.8],
                targetHealth: [1, 2],
                targetPoints: [100, 200],
                movePatterns: ['linear', 'sine', 'circle'],
                hiddenTargets: false,
                reward: '解锁新武器: 水枪'
            },
            4: {
                name: '速度挑战',
                timeLimit: baseTimeLimit - 10,
                targetCount: baseTargetCount + 10,
                maxActiveTargets: baseActiveTargets + 3,
                targetTypes: ['balloon', 'fast'],
                targetSpeeds: [baseSpeed * 0.8, baseSpeed * 1.5],
                targetHealth: [1, 1],
                targetPoints: [100, 250],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: false,
                reward: null
            },
            5: {
                name: '混合战场',
                timeLimit: baseTimeLimit - 10,
                targetCount: baseTargetCount + 12,
                maxActiveTargets: baseActiveTargets + 3,
                targetTypes: ['balloon', 'monster', 'fast'],
                targetSpeeds: [baseSpeed * 0.8, baseSpeed * 0.9, baseSpeed * 1.3],
                targetHealth: [1, 2, 1],
                targetPoints: [100, 200, 250],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: false,
                reward: null
            },
            6: {
                name: '暗影突袭',
                timeLimit: baseTimeLimit,
                targetCount: baseTargetCount + 10,
                maxActiveTargets: baseActiveTargets + 3,
                targetTypes: ['balloon', 'monster', 'hidden'],
                targetSpeeds: [baseSpeed * 0.9, baseSpeed * 1.0, baseSpeed * 1.2],
                targetHealth: [1, 2, 2],
                targetPoints: [100, 200, 400],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: true,
                reward: '解锁新武器: 激光枪'
            },
            7: {
                name: '混乱之都',
                timeLimit: baseTimeLimit - 15,
                targetCount: baseTargetCount + 15,
                maxActiveTargets: baseActiveTargets + 4,
                targetTypes: ['balloon', 'monster', 'fast', 'hidden'],
                targetSpeeds: [baseSpeed * 1.0, baseSpeed * 1.1, baseSpeed * 1.5, baseSpeed * 1.3],
                targetHealth: [1, 2, 1, 2],
                targetPoints: [100, 200, 250, 400],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: true,
                reward: null
            },
            8: {
                name: '精英挑战',
                timeLimit: baseTimeLimit - 15,
                targetCount: baseTargetCount + 18,
                maxActiveTargets: baseActiveTargets + 4,
                targetTypes: ['monster', 'fast', 'hidden'],
                targetSpeeds: [baseSpeed * 1.2, baseSpeed * 1.8, baseSpeed * 1.5],
                targetHealth: [2, 1, 2],
                targetPoints: [200, 250, 400],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: true,
                reward: null
            },
            9: {
                name: 'Boss战',
                timeLimit: baseTimeLimit,
                targetCount: 5,
                maxActiveTargets: 2,
                targetTypes: ['boss'],
                targetSpeeds: [baseSpeed * 0.8],
                targetHealth: [10],
                targetPoints: [1000],
                movePatterns: ['sine', 'circle'],
                hiddenTargets: false,
                reward: '解锁新武器: 导弹炮'
            },
            10: {
                name: '终极对决',
                timeLimit: baseTimeLimit - 20,
                targetCount: baseTargetCount + 25,
                maxActiveTargets: baseActiveTargets + 5,
                targetTypes: ['monster', 'fast', 'hidden', 'boss'],
                targetSpeeds: [baseSpeed * 1.5, baseSpeed * 2.0, baseSpeed * 1.8, baseSpeed * 1.0],
                targetHealth: [2, 1, 2, 8],
                targetPoints: [200, 250, 400, 800],
                movePatterns: ['linear', 'sine', 'circle', 'zigzag'],
                hiddenTargets: true,
                reward: '恭喜通关！你是真正的射击大师！'
            }
        };
        
        return levels[level] || levels[1];
    }
    
    configureLevel(level) {
        this.currentLevel = level;
        this.levelData = this.getLevelData(level);
        this.game.uiSystem.updateLevel(level);
        this.game.uiSystem.updateTargetCount(0, this.levelData.targetCount);
    }
    
    spawnTargets() {
        const count = Math.min(
            this.levelData.maxActiveTargets,
            this.levelData.targetCount
        );
        
        for (let i = 0; i < count; i++) {
            this.spawnSingleTarget();
        }
    }
    
    spawnSingleTarget() {
        const totalKills = this.game.kills;
        const remaining = this.levelData.targetCount - totalKills;
        
        if (remaining <= 0) return;
        
        const targetTypes = this.levelData.targetTypes;
        const targetSpeeds = this.levelData.targetSpeeds;
        const targetHealth = this.levelData.targetHealth;
        const targetPoints = this.levelData.targetPoints;
        const movePatterns = this.levelData.movePatterns;
        
        const typeIndex = MathUtils.randomInt(0, targetTypes.length - 1);
        const type = targetTypes[typeIndex];
        const speed = targetSpeeds[typeIndex] * (1 + (this.currentLevel - 1) * 0.1);
        const health = targetHealth[typeIndex];
        const points = targetPoints[typeIndex];
        const movePattern = movePatterns[MathUtils.randomInt(0, movePatterns.length - 1)];
        
        const position = this.getRandomSpawnPosition();
        
        const target = new Target({
            position: position,
            type: type,
            speed: speed,
            health: health,
            points: points,
            movePattern: movePattern,
            hidden: this.levelData.hiddenTargets && type === 'hidden'
        });
        
        this.game.targets.push(target);
    }
    
    getRandomSpawnPosition() {
        const margin = 1;
        return {
            x: MathUtils.randomRange(-6 + margin, 6 - margin),
            y: MathUtils.randomRange(-3 + margin, 3 - margin),
            z: MathUtils.randomRange(-8, -4)
        };
    }
    
    spawnPowerup() {
        const powerup = new Powerup({
            position: {
                x: MathUtils.randomRange(-5, 5),
                y: MathUtils.randomRange(-2, 2),
                z: MathUtils.randomRange(-7, -4)
            }
        });
        
        this.game.powerups.push(powerup);
    }
    
    getReward(level) {
        const rewards = {
            3: '解锁新武器: 水枪',
            6: '解锁新武器: 激光枪',
            9: '解锁新武器: 导弹炮',
            10: '恭喜通关！你是真正的射击大师！'
        };
        
        return rewards[level] || null;
    }
}
