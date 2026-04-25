let game = null;

window.addEventListener('DOMContentLoaded', function() {
    console.log('射击闯关保卫战 - 游戏初始化中...');
    
    try {
        game = new Game();
        console.log('游戏初始化成功！');
        console.log('操作说明:');
        console.log('  - 移动鼠标: 瞄准目标');
        console.log('  - 点击鼠标: 发射武器');
        console.log('  - 数字键 1-4: 切换已解锁的武器');
        console.log('  - ESC键: 暂停/继续游戏');
    } catch (error) {
        console.error('游戏初始化失败:', error);
        showError(error);
    }
});

function showError(error) {
    const errorDiv = document.createElement('div');
    errorDiv.style.position = 'absolute';
    errorDiv.style.top = '50%';
    errorDiv.style.left = '50%';
    errorDiv.style.transform = 'translate(-50%, -50%)';
    errorDiv.style.background = 'rgba(0, 0, 0, 0.9)';
    errorDiv.style.padding = '30px';
    errorDiv.style.borderRadius = '10px';
    errorDiv.style.color = '#ff4444';
    errorDiv.style.fontSize = '18px';
    errorDiv.style.textAlign = 'center';
    errorDiv.style.zIndex = '1000';
    
    errorDiv.innerHTML = `
        <h2 style="margin-bottom: 20px;">游戏初始化失败</h2>
        <p style="margin-bottom: 10px;">错误信息: ${error.message}</p>
        <p style="font-size: 14px; color: #888;">请确保您的浏览器支持 WebGL</p>
    `;
    
    document.body.appendChild(errorDiv);
}

function getGameState() {
    if (!game) return null;
    return {
        state: game.state,
        level: game.currentLevel,
        score: game.score,
        kills: game.kills,
        timeRemaining: game.timeRemaining,
        weapon: game.player.currentWeapon.name
    };
}

function startGame() {
    if (game) {
        game.startGame();
    }
}

function pauseGame() {
    if (game && game.state === 'playing') {
        game.pauseGame();
    }
}

function resumeGame() {
    if (game && game.state === 'paused') {
        game.resumeGame();
    }
}

function restartLevel() {
    if (game) {
        game.restartLevel();
    }
}

function goToMenu() {
    if (game) {
        game.goToMenu();
    }
}

window.addEventListener('resize', function() {
    if (game && game.renderer) {
        game.renderer.resize();
    }
});

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});
