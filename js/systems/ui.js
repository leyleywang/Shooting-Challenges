class UISystem {
    constructor(game) {
        this.game = game;
        
        this.elements = {
            currentLevel: document.getElementById('current-level'),
            currentWeapon: document.getElementById('current-weapon'),
            score: document.getElementById('score'),
            kills: document.getElementById('kills'),
            targetCount: document.getElementById('target-count'),
            time: document.getElementById('time'),
            powerupActive: document.getElementById('powerup-active'),
            
            startScreen: document.getElementById('start-screen'),
            levelCompleteScreen: document.getElementById('level-complete-screen'),
            gameOverScreen: document.getElementById('game-over-screen'),
            pauseScreen: document.getElementById('pause-screen'),
            
            completedLevel: document.getElementById('completed-level'),
            levelScore: document.getElementById('level-score'),
            levelKills: document.getElementById('level-kills'),
            levelTime: document.getElementById('level-time'),
            
            reward: document.getElementById('reward'),
            rewardText: document.getElementById('reward-text'),
            
            finalScore: document.getElementById('final-score'),
            finalKills: document.getElementById('final-kills'),
            finalLevel: document.getElementById('final-level')
        };
    }
    
    updateLevel(level) {
        if (this.elements.currentLevel) {
            this.elements.currentLevel.textContent = level;
        }
    }
    
    updateWeapon(weaponName) {
        if (this.elements.currentWeapon) {
            this.elements.currentWeapon.textContent = weaponName;
        }
    }
    
    updateScore(score) {
        if (this.elements.score) {
            this.elements.score.textContent = Math.floor(score);
        }
    }
    
    updateKills(kills, targetCount) {
        if (this.elements.kills) {
            this.elements.kills.textContent = kills;
        }
        if (this.elements.targetCount) {
            this.elements.targetCount.textContent = targetCount;
        }
    }
    
    updateTargetCount(kills, targetCount) {
        if (this.elements.kills) {
            this.elements.kills.textContent = kills;
        }
        if (this.elements.targetCount) {
            this.elements.targetCount.textContent = targetCount;
        }
    }
    
    updateTime(time) {
        if (this.elements.time) {
            const timeLeft = Math.max(0, Math.ceil(time));
            this.elements.time.textContent = timeLeft;
            
            if (timeLeft <= 10) {
                this.elements.time.style.color = '#ff4444';
            } else {
                this.elements.time.style.color = 'white';
            }
        }
    }
    
    updatePowerup(powerupName) {
        if (this.elements.powerupActive) {
            this.elements.powerupActive.textContent = '道具: ' + powerupName;
        }
    }
    
    hideAllScreens() {
        this.hideScreen('start-screen');
        this.hideScreen('level-complete-screen');
        this.hideScreen('game-over-screen');
        this.hideScreen('pause-screen');
    }
    
    showScreen(screenId) {
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.remove('hidden');
        }
    }
    
    hideScreen(screenId) {
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('hidden');
        }
    }
    
    showLevelComplete(level, score, kills, timeSpent) {
        if (this.elements.completedLevel) {
            this.elements.completedLevel.textContent = level;
        }
        if (this.elements.levelScore) {
            this.elements.levelScore.textContent = Math.floor(score);
        }
        if (this.elements.levelKills) {
            this.elements.levelKills.textContent = kills;
        }
        if (this.elements.levelTime) {
            this.elements.levelTime.textContent = timeSpent;
        }
        
        this.hideScreen('reward');
        this.showScreen('level-complete-screen');
    }
    
    showReward(rewardText) {
        if (this.elements.reward) {
            this.elements.reward.classList.remove('hidden');
        }
        if (this.elements.rewardText) {
            this.elements.rewardText.textContent = rewardText;
        }
    }
    
    showGameOver(score, kills, level) {
        if (this.elements.finalScore) {
            this.elements.finalScore.textContent = Math.floor(score);
        }
        if (this.elements.finalKills) {
            this.elements.finalKills.textContent = kills;
        }
        if (this.elements.finalLevel) {
            this.elements.finalLevel.textContent = level;
        }
        
        this.showScreen('game-over-screen');
    }
    
    showPause() {
        this.showScreen('pause-screen');
    }
    
    hidePause() {
        this.hideScreen('pause-screen');
    }
    
    createFloatingText(text, x, y, color = '#ffffff') {
        const floatingText = document.createElement('div');
        floatingText.className = 'floating-text';
        floatingText.textContent = text;
        floatingText.style.left = x + 'px';
        floatingText.style.top = y + 'px';
        floatingText.style.color = color;
        
        document.getElementById('ui-overlay').appendChild(floatingText);
        
        setTimeout(() => {
            floatingText.style.opacity = '0';
            floatingText.style.transform = 'translateY(-50px)';
            floatingText.style.transition = 'all 0.5s ease-out';
            
            setTimeout(() => {
                floatingText.remove();
            }, 500);
        }, 100);
    }
    
    showHitEffect(screenX, screenY) {
        const hitEffect = document.createElement('div');
        hitEffect.className = 'hit-effect';
        hitEffect.style.left = screenX + 'px';
        hitEffect.style.top = screenY + 'px';
        
        document.getElementById('ui-overlay').appendChild(hitEffect);
        
        setTimeout(() => {
            hitEffect.remove();
        }, 300);
    }
    
    updateCrosshair(screenX, screenY) {
        const crosshair = document.getElementById('crosshair');
        if (crosshair) {
            crosshair.style.left = screenX + 'px';
            crosshair.style.top = screenY + 'px';
        }
    }
    
    flashScreen(color = 'rgba(255, 0, 0, 0.3)') {
        const flash = document.createElement('div');
        flash.style.position = 'absolute';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.width = '100%';
        flash.style.height = '100%';
        flash.style.backgroundColor = color;
        flash.style.pointerEvents = 'none';
        flash.style.zIndex = '99';
        flash.style.opacity = '1';
        flash.style.transition = 'opacity 0.2s ease-out';
        
        document.getElementById('game-container').appendChild(flash);
        
        setTimeout(() => {
            flash.style.opacity = '0';
            setTimeout(() => {
                flash.remove();
            }, 200);
        }, 50);
    }
    
    showMessage(text, duration = 2000) {
        const message = document.createElement('div');
        message.className = 'game-message';
        message.textContent = text;
        message.style.position = 'absolute';
        message.style.top = '50%';
        message.style.left = '50%';
        message.style.transform = 'translate(-50%, -50%)';
        message.style.fontSize = '48px';
        message.style.fontWeight = 'bold';
        message.style.color = '#ffdd00';
        message.style.textShadow = '0 0 20px rgba(255, 221, 0, 0.8)';
        message.style.pointerEvents = 'none';
        message.style.zIndex = '100';
        message.style.opacity = '0';
        message.style.transition = 'opacity 0.3s ease-out';
        
        document.getElementById('game-container').appendChild(message);
        
        setTimeout(() => {
            message.style.opacity = '1';
        }, 10);
        
        setTimeout(() => {
            message.style.opacity = '0';
            setTimeout(() => {
                message.remove();
            }, 300);
        }, duration);
    }
    
    updateHighScore(score) {
        const highScoreElement = document.getElementById('high-score');
        if (highScoreElement) {
            highScoreElement.textContent = '最高分: ' + Math.floor(score);
        }
    }
    
    createProgressBar(current, total, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = '';
        
        const progressContainer = document.createElement('div');
        progressContainer.style.width = '200px';
        progressContainer.style.height = '20px';
        progressContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        progressContainer.style.borderRadius = '10px';
        progressContainer.style.overflow = 'hidden';
        
        const progressBar = document.createElement('div');
        progressBar.style.height = '100%';
        progressBar.style.width = (current / total * 100) + '%';
        progressBar.style.background = 'linear-gradient(90deg, #00a2ff, #00ff88)';
        progressBar.style.transition = 'width 0.3s ease-out';
        
        progressContainer.appendChild(progressBar);
        container.appendChild(progressContainer);
    }
}
