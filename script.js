// ============================================
// Main JavaScript File
// ============================================
// All JavaScript code extracted from index.html
// Organized by functional modules
// ============================================

// ============================================
// Script block 1
// ============================================

// Horizontal Ski Game JavaScript
(function() {
        const canvas = document.getElementById('skiCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const gameContainer = document.getElementById('ski-game-container');
        if (!gameContainer) return;

        // Calculate canvas size
        function calculateCanvasSize() {
            if (!canvas || !gameContainer) return;
            const isDesktop = window.innerWidth >= 1024;
            const containerWidth = gameContainer.offsetWidth;
            canvas.width = containerWidth;
            // Desktop: less tall, Mobile: taller
            if (isDesktop) {
                canvas.height = containerWidth * 0.4;
            } else {
        canvas.height = containerWidth * 1.1;
    }
}

// Game variables
let skier = {
    x: 50,
    y: 0,
    width: 40,
    height: 50,
    velocityY: 0,
    isJumping: false,
    jumpCount: 0,
    maxJumps: 2,
    groundY: 0,
    onObstacle: null
};

let obstacles = [];
let gameState = 0; // 0: start, 1: running, 2: over
let score = 0;
let bestScore = parseInt(localStorage.getItem('skiHi') || '0');
let gameSpeed = 5;
let baseSpeed = 5;
let speedIncrease = 0.003;
let scrollX = 0;
let obstacleTimer = 0;
let obstacleInterval = 10; // Even lower initial interval for MUCH faster start
let meteoriteTimer = 0;
let meteoriteInterval = 80;

// Cache background pattern
let backgroundPattern = null;

// Initialize
function initGame() {
    if (!gameContainer || gameContainer.offsetWidth === 0) {
        setTimeout(initGame, 10);
        return;
    }
    calculateCanvasSize();
    // Initialize game but don't start it - wait for user input
    if (!canvas) return;
    skier.x = 50;
    skier.groundY = canvas.height - 100; // Ground at same level as holes
    skier.y = skier.groundY;
    skier.velocityY = 0;
    skier.isJumping = false;
    skier.jumpCount = 0;
    skier.onObstacle = null;
    obstacles = [];
score = 0;
gameSpeed = baseSpeed;
scrollX = 0;
obstacleTimer = 0;
gameState = 0; // Start in start screen, don't auto-start
setupCanvasEvents(); // Set up click/touch events after initialization
}

// Reset game
function resetGame() {
    if (!canvas) return;
    skier.x = 50;
    skier.groundY = canvas.height - 100; // Ground at same level as holes
    skier.y = skier.groundY;
    skier.velocityY = 0;
    skier.isJumping = false;
    skier.jumpCount = 0;
    skier.onObstacle = null;
    obstacles = [];
score = 0;
gameSpeed = baseSpeed;
scrollX = 0;
obstacleTimer = 0;
meteoriteTimer = 0;
gameState = 1;
// Spawn multiple obstacles at start for immediate challenge
spawnRandomObstacle();
spawnRandomObstacle();
spawnRandomObstacle(); // Third obstacle for extra pressure
if (Math.random() < 0.8) {
    spawnBuilding(); // 80% chance of building at start
}
}

// Spawn building - tall structures that block the path
function spawnBuilding() {
    if (!canvas) return;
    
    const buildingWidth = 50 + Math.random() * 40; // 50-90px wide
    const buildingHeight = 80 + Math.random() * 100; // 80-180px tall
    const buildingY = skier.groundY - buildingHeight; // Buildings sit on ground
    
    // Random x position ahead
    const spawnX = canvas.width + scrollX + 20 + Math.random() * 200;
    
    obstacles.push({
        x: spawnX,
        y: buildingY,
        width: buildingWidth,
        height: buildingHeight,
        type: 'building',
        passed: false
    });
}

// Spawn building obstacle
function spawnRandomObstacle() {
    if (!canvas) return;
    spawnBuilding();
}

// Spawn multiple buildings at once for harder gameplay
function spawnObstacleWave() {
    if (!canvas) return;
    
    const waveSize = 3 + Math.floor(Math.random() * 4); // 3-6 buildings at once
    
    for (let i = 0; i < waveSize; i++) {
        spawnBuilding();
    }
}

// Add meteorite (from the start)
function addMeteorite() {
    if (!canvas) return;
    
    // Calculate spawn position from top of screen
    // Spawn from random x position above screen, aiming at where skier will be
    const spawnX = scrollX + skier.x + (Math.random() - 0.5) * canvas.width * 1.5; // Spawn centered around skier with variation
    const spawnY = -50 - Math.random() * 100; // Spawn above screen
    
    // Calculate angle to target skier (predict skier position)
    const targetX = skier.x + scrollX;
    const targetY = skier.groundY + skier.height / 2;
    const dx = targetX - spawnX;
    const dy = targetY - spawnY;
    const angle = Math.atan2(dy, dx);
    
    // Meteorite speed based on distance (faster if farther)
    const distance = Math.sqrt(dx * dx + dy * dy);
    const speed = 3 + (distance / 200); // Base speed + distance factor
    
    obstacles.push({
        x: spawnX,
        y: spawnY,
        width: 25 + Math.random() * 15, // 25-40px
        height: 25 + Math.random() * 15,
        type: 'meteorite',
        passed: false,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        angle: angle + Math.PI / 2, // Rotation angle for visual
        rotationSpeed: (Math.random() - 0.5) * 0.2 // Random rotation
    });
}

// Create background pattern once
function createBackgroundPattern() {
    if (backgroundPattern) return backgroundPattern;
    const patternCanvas = document.createElement('canvas');
    patternCanvas.width = 200;
    patternCanvas.height = 200;
    const patternCtx = patternCanvas.getContext('2d');
    patternCtx.fillStyle = "#e8f4f8";
    patternCtx.fillRect(0, 0, 200, 200);
    patternCtx.fillStyle = "#ffffff";
    for (let i = 0; i < 200; i += 20) {
        for (let j = 0; j < 200; j += 20) {
                if ((i + j) % 40 === 0) {
                        patternCtx.fillRect(i, j, 8, 8);
                    }
            }
        }
        backgroundPattern = ctx.createPattern(patternCanvas, 'repeat');
        return backgroundPattern;
    }

    // Draw game
    function draw() {
        if (!ctx || !canvas) return;

        // Clear and draw background (pattern is cached, just reuse)
        if (!backgroundPattern) {
            backgroundPattern = createBackgroundPattern();
        }
        ctx.fillStyle = backgroundPattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw ground line
        ctx.strokeStyle = "#24528b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        const groundY = skier.groundY;
        ctx.moveTo(0, groundY);
        ctx.lineTo(canvas.width, groundY);
        ctx.stroke();

        // Draw obstacles (only visible ones) - optimized
        const canvasRight = canvas.width;
        for (let i = 0; i < obstacles.length; i++) {
                const obstacle = obstacles[i];
            // Safety check - skip invalid obstacles
        if (!obstacle || typeof obstacle.x !== 'number' || typeof obstacle.width !== 'number') {
                continue;
        }
            const screenX = obstacle.x - scrollX;
            // Skip obstacles completely off-screen (but allow meteorites to be drawn above screen)
            if (obstacle.type !== 'meteorite') {
                if (screenX + obstacle.width < 0 || screenX > canvasRight) continue;
            } else {
                // For meteorites, allow them if they're anywhere near the screen (even above)
                if (screenX + obstacle.width < -50 || screenX > canvasRight + 50 || obstacle.y > canvas.height + 50) continue;
            }

        if (obstacle.type === 'building') {
    // Building - tall structure with windows
    ctx.fillStyle = "#4a5568";
    ctx.fillRect(screenX, obstacle.y, obstacle.width, obstacle.height);
    
    // Building outline
    ctx.strokeStyle = "#2d3748";
    ctx.lineWidth = 3;
    ctx.strokeRect(screenX, obstacle.y, obstacle.width, obstacle.height);
    
    // Windows (draw a few windows)
    ctx.fillStyle = "#ffd700";
    const windowSize = 8;
    const windowSpacing = 15;
    const numWindowsX = Math.floor((obstacle.width - 10) / windowSpacing);
    const numWindowsY = Math.floor((obstacle.height - 20) / windowSpacing);
    
    for (let wx = 0; wx < numWindowsX; wx++) {
        for (let wy = 0; wy < numWindowsY; wy++) {
            if (Math.random() > 0.3) { // 70% chance of lit window
                ctx.fillRect(
                    screenX + 5 + wx * windowSpacing,
                    obstacle.y + 10 + wy * windowSpacing,
                    windowSize,
                    windowSize
                );
            }
        }
    }
    
    // Building top/roof
    ctx.fillStyle = "#2d3748";
    ctx.fillRect(screenX - 2, obstacle.y, obstacle.width + 4, 8);
} else if (obstacle.type === 'meteorite') {
    // Meteorite - draw as fiery rock
    ctx.save();
    ctx.translate(screenX + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    ctx.rotate(obstacle.angle || 0);
    
    // Meteorite body (dark gray/black)
    ctx.fillStyle = "#2a2a2a";
    ctx.beginPath();
    ctx.ellipse(0, 0, obstacle.width / 2, obstacle.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Fiery trail/orange glow
    ctx.fillStyle = "#ff6b35";
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(0, -obstacle.height / 3, obstacle.width / 2.5, obstacle.height / 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Bright center
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffaa44";
    ctx.beginPath();
    ctx.ellipse(0, 0, obstacle.width / 4, obstacle.height / 4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}
}

// Draw skier
ctx.fillStyle = "#f64b23";
ctx.fillRect(skier.x, skier.y, skier.width, skier.height);
// Skier head
ctx.fillStyle = "#ffdbac";
ctx.beginPath();
ctx.arc(skier.x + skier.width / 2, skier.y, 12, 0, Math.PI * 2);
ctx.fill();
// Skis
ctx.fillStyle = "#ffffff";
ctx.fillRect(skier.x - 5, skier.y + skier.height - 10, 15, 8);
ctx.fillRect(skier.x + skier.width - 10, skier.y + skier.height - 10, 15, 8);

// Draw score and text (optimized - set font once per state)
ctx.textAlign = "center";

if (gameState === 1) {
    ctx.font = "bold 30px 'Joystix Monospace', monospace";
    ctx.fillStyle = "#24528b";
    ctx.fillText(score, canvas.width / 2, 40);
} else if (gameState === 0) {
ctx.font = "bold 24px 'Joystix Monospace', monospace";
ctx.fillStyle = "#24528b";
    const isMobile = window.innerWidth < 1024;
    const startText = isMobile ? "Click to play" : "Press something to play";
ctx.fillText(startText, canvas.width / 2, canvas.height / 2);
} else if (gameState === 2) {
ctx.font = "bold 28px 'Joystix Monospace', monospace";
ctx.fillStyle = "#f64b23";
ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);
ctx.font = "bold 20px 'Joystix Monospace', monospace";
ctx.fillText("Score: " + score, canvas.width / 2, canvas.height / 2);
ctx.fillStyle = "#24528b";
ctx.fillText("Best: " + bestScore, canvas.width / 2, canvas.height / 2 + 30);
    const isMobile = window.innerWidth < 1024;
    const restartText = isMobile ? "Tap to try again" : "Press SPACE to try again";
ctx.fillText(restartText, canvas.width / 2, canvas.height / 2 + 60);
}
}

// Update game
function update() {
    if (gameState !== 1 || !canvas) return;

    // Increase speed: exponential until score 30, then linear progressive
    if (score < 30) {
        // Exponential progression: base * (1.05 ^ score)
        const exponentialMultiplier = Math.pow(1.05, score);
        gameSpeed = Math.min(baseSpeed * exponentialMultiplier, 12);
    } else {
        // Linear progression after score 30
        const linearIncrease = speedIncrease * (score - 29); // Scale based on how far past 30
        gameSpeed = Math.min(baseSpeed * Math.pow(1.05, 30) + linearIncrease, 12);
    }

    // Move scroll
    scrollX += gameSpeed;

    // Skier physics
    if (skier.isJumping || skier.velocityY !== 0) {
        skier.velocityY += 0.8; // Gravity
        skier.y += skier.velocityY;

            // Check if landing on obstacle (only check visible obstacles)
            let landedOnObstacle = false;
            const skierRight = skier.x + skier.width;
            const skierBottom = skier.y + skier.height;

        for (let i = 0; i < obstacles.length; i++) {
                const obstacle = obstacles[i];
            const screenX = obstacle.x - scrollX;
            // Only check obstacles near the skier
            if (screenX > skierRight + 50 || screenX + obstacle.width < skier.x - 50) continue;

            // No landing on obstacles - buildings always kill
        }

            // Land on ground if not on obstacle
        if (!landedOnObstacle && skier.y >= skier.groundY) {
                skier.y = skier.groundY;
                skier.velocityY = 0;
                skier.isJumping = false;
                skier.jumpCount = 0;
                skier.onObstacle = null;
        }
    }

    // Check if still on obstacle (obstacle might have moved)
    if (skier.onObstacle) {
            const screenX = skier.onObstacle.x - scrollX;
        if (skier.x < screenX + skier.onObstacle.width &&
            skier.x + skier.width > screenX &&
            skier.y + skier.height <= skier.onObstacle.y + 5) {
                // Still on obstacle, keep position
                skier.y = skier.onObstacle.y - skier.height;
        } else {
        // No longer on obstacle, start falling
        skier.onObstacle = null;
        skier.isJumping = true;
}
}

    // MUCH MORE AGGRESSIVE obstacle spawning - spawns way more frequently
    obstacleTimer++;
    if (obstacleTimer >= obstacleInterval) {
        // Spawn multiple obstacles or waves frequently
        const spawnChance = Math.random();
        
        if (spawnChance < 0.4) {
            // 40% chance: spawn a wave of 2-4 obstacles
            spawnObstacleWave();
        } else if (spawnChance < 0.7) {
            // 30% chance: spawn 2 obstacles at once
            spawnRandomObstacle();
            spawnRandomObstacle();
        } else {
            // 30% chance: spawn single obstacle
            spawnRandomObstacle();
        }
        
        obstacleTimer = 0;
        
        // Calculate obstacle interval - MUCH more aggressive spawning
        let speedMultiplier;
        if (score < 30) {
            // Exponential progression
            speedMultiplier = Math.pow(1.05, score);
        } else {
            // Linear progression after score 30
            const exponentialBase = Math.pow(1.05, 30);
            const linearIncrease = speedIncrease * (score - 29);
            speedMultiplier = exponentialBase + (linearIncrease / baseSpeed);
        }
        
        // MUCH MORE AGGRESSIVE - spawn way more frequently
        const baseInterval = 16; // Further lowered base for extreme spawning
        const intervalReduction = Math.max(1, speedMultiplier * 8.0); // Keep aggressive multiplier
        const calculatedInterval = baseInterval / intervalReduction;
        
        // Keep minimum interval very low for constant action
        obstacleInterval = Math.max(2, Math.round(calculatedInterval)); // Allow extremely rapid spawns
    }

    // Spawn meteorites MUCH more frequently - spawn rate increases drastically
    meteoriteTimer++;
    // Meteorite spawn interval decreases drastically as score increases
    const meteoriteBaseInterval = 24; // Further lowered base (was 60)
    let meteoriteSpeedMultiplier;
    if (score < 30) {
        meteoriteSpeedMultiplier = Math.pow(1.05, score);
    } else {
        const exponentialBase = Math.pow(1.05, 30);
        const linearIncrease = speedIncrease * (score - 29);
        meteoriteSpeedMultiplier = exponentialBase + (linearIncrease / baseSpeed);
    }
    const meteoriteSpawnRate = Math.max(3, meteoriteBaseInterval / (Math.max(1, meteoriteSpeedMultiplier) * 6.0)); // Much more aggressive (was min 8)
    if (meteoriteTimer >= meteoriteSpawnRate) {
        // Sometimes spawn multiple meteorites
        addMeteorite();
        if (Math.random() < 0.5) { // 50% chance of second meteorite
            addMeteorite();
            if (Math.random() < 0.2) { // 20% chance of third meteorite
                addMeteorite();
            }
        }
        meteoriteTimer = 0;
    }

    // Update meteorites (move them)
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        if (obstacle && obstacle.type === 'meteorite') {
            // Update position
            obstacle.x += obstacle.velocityX;
            obstacle.y += obstacle.velocityY;
            // Update rotation
            if (obstacle.angle !== undefined) {
                obstacle.angle += obstacle.rotationSpeed || 0;
            }
            
            // Remove if off screen (below or too far left/right)
            const screenX = obstacle.x - scrollX;
            if (obstacle.y > canvas.height + 100 || screenX < -200 || screenX > canvas.width + 200) {
                obstacles.splice(i, 1);
            }
    }

    // Limit max obstacles to prevent memory issues (aggressive cleanup)
    // Increased limit since we spawn way more obstacles now
    if (obstacles.length > 50) {
        // Remove all obstacles behind the screen more aggressively
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            if (!obs || typeof obs.x !== 'number' || obs.x - scrollX < -100) {
                obstacles.splice(i, 1);
            }
        }
    }

    // Update obstacles (optimized collision detection)
    const skierRight = skier.x + skier.width;
    const skierBottom = skier.y + skier.height;
    const skierLeft = skier.x;
    const checkLeft = skierLeft - 50;
    const checkRight = skierRight + 50;
    let needsSave = false;

    for (let i = 0; i < obstacles.length; i++) {
        const obstacle = obstacles[i];
        // Safety check - skip invalid obstacles
        if (!obstacle || typeof obstacle.x !== 'number' || typeof obstacle.width !== 'number') {
            continue;
        }
        const screenX = obstacle.x - scrollX;

        // Check if passed for scoring (only once per obstacle) - skip meteorites
        if (!obstacle.passed && obstacle.type !== 'meteorite' && obstacle.x < scrollX + skier.x) {
            score++;
            obstacle.passed = true;
            if (score > bestScore) {
                bestScore = score;
                needsSave = true;
            }
        }

        // Skip obstacles far from skier early (after scoring check)
        if (screenX + obstacle.width < checkLeft || screenX > checkRight) {
            continue;
        }

        // Check collision - only die when hitting from left or bottom
        const isOverlapping = (
            skier.x < screenX + obstacle.width &&
            skierRight > screenX &&
            skier.y < obstacle.y + obstacle.height &&
            skierBottom > obstacle.y
        );

        if (isOverlapping) {
            // Check if landing on top (allow this)
            const landingOnTop = (
                skierBottom <= obstacle.y + 5 &&
                skier.velocityY >= 0 &&
                skier.x + skier.width * 0.3 > screenX &&
                skier.x + skier.width * 0.7 < screenX + obstacle.width
            );

            // Buildings and meteorites always kill on contact
            if (obstacle.type === 'building' || obstacle.type === 'meteorite') {
                gameState = 2;
                break;
            }
        }
    }

    // Remove off-screen obstacles (optimized - iterate backwards for removal)
    // Only do this if we haven't already cleaned up above
    if (obstacles.length <= 30) {
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            if (!obs || typeof obs.x !== 'number' || obs.x - scrollX < -300) {
                obstacles.splice(i, 1);
            }
        }
    }

    // Save high score (throttled for performance)
    if (needsSave) {
        localStorage.setItem('skiHi', bestScore);
    }

    // Update score display
    updateScoreDisplay();
}

// Update score display
function updateScoreDisplay() {
    const scoreEl = document.getElementById('ski-game-score');
    if (scoreEl) {
            let txt = "";
        if (bestScore) txt = "🏔️ Best run: " + bestScore;
        scoreEl.innerText = txt;
    }
}

// Start game function
function startGame() {
    if (gameState === 0) {
        resetGame();
    }
}

// Jump function
function jump() {
    if (gameState === 0) {
        resetGame();
    } else if (gameState === 1) {
    // Allow double jump
if (skier.jumpCount < skier.maxJumps) {
        skier.velocityY = -15;
        skier.isJumping = true;
        skier.jumpCount++;
        skier.onObstacle = null; // Leave obstacle when jumping
}
} else if (gameState === 2) {
gameState = 0;
}
}

// Canvas click/touch to start game - set up after initialization
function setupCanvasEvents() {
    if (canvas) {
        canvas.addEventListener('click', function(e) {
                if (gameState === 0) {
                        startGame();
                        e.preventDefault();
                    }
            });

            canvas.addEventListener('touchstart', function(e) {
                    if (gameState === 0) {
                            startGame();
                            e.preventDefault();
                        }
                });
            }
        }

        // Keyboard controls
        document.addEventListener('keydown', function(e) {
            // Don't trigger game if admin panel is open or user is typing in an input/textarea
            const adminPanel = document.getElementById('admin-panel');
            const isAdminOpen = adminPanel && adminPanel.classList.contains('open');
            const isTyping = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';

            // Start game on any key press if on start screen
            if (gameState === 0 && !isAdminOpen && !isTyping) {
                startGame();
                e.preventDefault();
                return;
            }

            if (e.key === ' ' || e.key === 'Space' || e.keyCode === 32) {
                    // Only allow jump if admin is closed and not typing in a form field
                if (!isAdminOpen && !isTyping) {
                        jump();
                        e.preventDefault();
                }
            }
        });

        // Button controls for jumping
        const jumpBtn = document.getElementById('ski-jump-btn');
        if (jumpBtn) {
            jumpBtn.addEventListener('click', jump);
            jumpBtn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                jump();
            });
        }

        // Game loop
        function gameLoop() {
            update();
            draw();
            requestAnimationFrame(gameLoop);
        }

        // Initialize and start
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                setTimeout(initGame, 10);
                gameLoop();
            });
        } else {
    setTimeout(initGame, 10);
    gameLoop();
}

// Recalculate on resize
window.addEventListener('resize', function() {
    calculateCanvasSize();
    backgroundPattern = null; // Reset pattern on resize
    if (gameState === 1) {
        resetGame();
    }
});
})();


// ============================================
// Script block 2
// ============================================

// Category navigation - smooth scroll to category
document.addEventListener('DOMContentLoaded', function() {
    const categoryLinks = document.querySelectorAll('.category-link');
    const categorySections = document.querySelectorAll('.category-section');
    let isScrolling = false;

    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetCategory = this.getAttribute('data-category');

            // Don't set active class on click - let scroll detection handle it
            // Smooth scroll to the category section
            const targetSection = document.querySelector(`.category-section[data-category="${targetCategory}"]`);
        if (targetSection) {
            isScrolling = true;
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Reset scrolling flag after animation
        setTimeout(() => {
            isScrolling = false;
        }, 1000);
    }
});
});

// Update active state based on scroll position
function updateActiveOnScroll() {
    if (isScrolling) return; // Don't update while programmatically scrolling

    let currentActive = null;
    const viewportMiddle = window.innerHeight / 2;
    const scrollTop = window.scrollY || window.pageYOffset;

    // If we're at the very top of the page (before any category sections), don't set any as active
    if (scrollTop < 100) {
        categoryLinks.forEach(l => l.classList.remove('active'));
        return;
    }

    categorySections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const category = section.getAttribute('data-category');

        // Check if section is significantly in viewport (at least 30% visible)
        const sectionHeight = rect.height;
        const visibleHeight = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
        const visibilityRatio = visibleHeight / sectionHeight;

        // Section is active if it's in the middle of viewport or significantly visible
        if (rect.top <= viewportMiddle && rect.bottom >= viewportMiddle) {
            currentActive = category;
        } else if (rect.top <= 250 && rect.bottom >= 150 && visibilityRatio > 0.3) {
    // Section is near the top and at least 30% visible
    currentActive = category;
}
});

// If no section is clearly in view, find the one closest to the top (but only if scrolled past header)
if (!currentActive && scrollTop > 100) {
    let closestSection = null;
    let closestDistance = Infinity;

    categorySections.forEach(section => {
        const rect = section.getBoundingClientRect();
        // Only consider sections that are at least partially visible or just above viewport
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const distance = Math.abs(rect.top - 150); // Distance from ideal position
            if (distance < closestDistance) {
                closestDistance = distance;
                closestSection = section.getAttribute('data-category');
            }
        }
    });

    if (closestSection) {
        currentActive = closestSection;
    }
}

// Update active link
if (currentActive) {
    categoryLinks.forEach(l => l.classList.remove('active'));
    const matchingLink = document.querySelector(`.category-link[data-category="${currentActive}"]`);
if (matchingLink) {
    matchingLink.classList.add('active');
}
} else if (scrollTop < 100) {
// At top of page, remove all active states
categoryLinks.forEach(l => l.classList.remove('active'));
}
}

// Throttle scroll events for better performance
let scrollTimeout;
window.addEventListener('scroll', function() {
    if (scrollTimeout) {
        clearTimeout(scrollTimeout);
    }
    scrollTimeout = setTimeout(updateActiveOnScroll, 50);
});

// Initial check on load
updateActiveOnScroll();
});


// ============================================
// Script block 3
// ============================================

// Cart functionality - global cart variable
let cart = JSON.parse(localStorage.getItem('cafe2000sCart')) || [];
let currentPromoCode = JSON.parse(localStorage.getItem('cafe2000sPromoCode')) || null;
let cartSidebar, cartToggle, cartClose, cartOverlay, cartItems, cartEmpty, cartCount, cartTotalAmount, cartCheckout, cartClear;

// Make addToCart globally accessible
window.addToCart = function(name, price, image) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
cart.push({ name, price, image, quantity: 1 });
}
saveCart();
updateCartDisplay();
if (typeof window.updateButtonStates === 'function') {
    window.updateButtonStates();
}

// Open cart sidebar
const cartSidebarEl = document.getElementById('cart-sidebar');
const cartOverlayEl = document.getElementById('cart-overlay');
if (cartSidebarEl && cartOverlayEl) {
    cartSidebarEl.classList.add('open');
    cartOverlayEl.classList.add('active');
}
};

document.addEventListener('DOMContentLoaded', function() {
    // Cart UI elements
    cartSidebar = document.getElementById('cart-sidebar');
    cartToggle = document.getElementById('cart-toggle');
    const mobileCartToggleSticky = document.getElementById('mobile-cart-toggle-sticky');
    cartClose = document.getElementById('cart-close');
    cartOverlay = document.getElementById('cart-overlay');
    cartItems = document.getElementById('cart-items');
    cartEmpty = document.getElementById('cart-empty');
    cartCount = document.getElementById('cart-count');
    const mobileCartCountSticky = document.getElementById('mobile-cart-count-sticky');
    cartTotalAmount = document.getElementById('cart-total-amount');
    cartCheckout = document.getElementById('cart-checkout');
    cartClear = document.getElementById('cart-clear');

    // Check if elements exist
    if (!cartSidebar || !cartToggle || !cartClose || !cartOverlay || !cartItems || !cartEmpty || !cartCount || !cartTotalAmount || !cartCheckout || !cartClear) {
        // Only log error if not on admin page (admin page doesn't have cart)
        if (!window.location.pathname.includes('admin.html')) {
            console.error('Cart elements not found!');
        }
        return;
    }

    // Open/close cart - handle both desktop and mobile toggles
    function openCart(e) {
        if (e) e.preventDefault();
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('active');
    }

    if (cartToggle) {
        cartToggle.addEventListener('click', openCart);
    }
    if (mobileCartToggleSticky) {
        mobileCartToggleSticky.addEventListener('click', openCart);
    }

    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Function to update button states based on cart (make it globally accessible)
    window.updateButtonStates = function() {
        // Update regular add-to-cart buttons
        document.querySelectorAll('.add-to-cart').forEach(button => {
            const name = button.getAttribute('data-name');
            const inCart = cart.find(item => item.name === name);

            if (inCart) {
                button.classList.add('in-cart');
                button.textContent = 'In CaRt ✓';
            } else {
        button.classList.remove('in-cart');
        button.textContent = 'AdD tO CaRt';
    }
});

// Update fashion add-to-cart buttons
document.querySelectorAll('.fashion-add-to-cart-btn').forEach(button => {
    const product = button.closest('.fashion-product');
    if (product) {
        const name = product.getAttribute('data-name');
        const inCart = cart.find(item => item.name === name);

        if (inCart) {
            button.classList.add('in-cart');
            button.textContent = 'In CaRt ✓';
        } else {
    button.classList.remove('in-cart');
    button.textContent = '+ CaRt';
}
}
});

// Update coffee add-to-cart buttons
document.querySelectorAll('.coffee-add-to-cart-btn').forEach(button => {
    const name = button.getAttribute('data-name');
    // Check for exact match or any volume variant (card view uses 250g, detail view can use any volume)
    const baseName = name ? name.replace(/ \(\d+g\)$/, '') : '';
    const inCart = cart.find(item => {
        if (item.name === name) return true;
        // Check if it's the same coffee product (any volume)
        if (baseName && item.name.startsWith(baseName + ' (')) return true;
        return false;
    });

    if (inCart) {
        button.classList.add('in-cart');
        button.textContent = 'In CaRt ✓';
    } else {
button.classList.remove('in-cart');
button.textContent = '+ CaRt';
}
});

// Update crafts add-to-cart buttons
document.querySelectorAll('.crafts-add-to-cart-btn').forEach(button => {
    const product = button.closest('.crafts-product');
    if (product) {
        const name = product.getAttribute('data-name');
        const inCart = cart.find(item => item.name === name);

        if (inCart) {
            button.classList.add('in-cart');
            button.textContent = 'In CaRt ✓';
        } else {
    button.classList.remove('in-cart');
    button.textContent = '+ CaRt';
}
}
});

// Update art add-to-cart buttons
document.querySelectorAll('.art-add-to-cart-btn').forEach(button => {
    const frame = button.closest('.art-frame');
    if (frame) {
        const name = frame.getAttribute('data-name');
        const inCart = cart.find(item => item.name === name);

        if (inCart) {
            button.classList.add('in-cart');
            button.textContent = 'In CaRt ✓';
        } else {
    button.classList.remove('in-cart');
    button.textContent = '+ CaRt';
}
}
});
};

// Add to cart - use event delegation for dynamically added products
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
        const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
        const name = button.getAttribute('data-name');
        const price = parseFloat(button.getAttribute('data-price'));
        const image = button.getAttribute('data-image');

        if (!name || isNaN(price) || !image) {
            console.error('Missing product data!', {name, price, image});
        return;
    }

    // Check if item already in cart
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
cart.push({ name, price, image, quantity: 1 });
}

saveCart();
updateCartDisplay();
window.updateButtonStates();

// Open cart sidebar
if (cartSidebar && cartOverlay) {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
}
}
});

// Clear cart
cartClear.addEventListener('click', function() {
    if (confirm('R u SuRe U wAnT 2 ClEaR Ur CaRt? 😢')) {
        cart = [];
        currentPromoCode = null;
        localStorage.removeItem('cafe2000sPromoCode');
        if (promoCodeInput) promoCodeInput.value = '';
        if (promoCodeMessage) {
            promoCodeMessage.textContent = '';
            promoCodeMessage.style.color = '';
        }
    saveCart();
    updateCartDisplay();
    window.updateButtonStates();
}
});

// Promo code functionality
const promoCodeInput = document.getElementById('promo-code-input');
const promoCodeApply = document.getElementById('promo-code-apply');
const promoCodeMessage = document.getElementById('promo-code-message');

// Load saved promo code on page load
if (currentPromoCode && promoCodeInput) {
    promoCodeInput.value = currentPromoCode.code;
}

// Apply promo code
async function applyPromoCode() {
    if (!promoCodeInput || !promoCodeMessage) return;
    
    const code = promoCodeInput.value.trim().toUpperCase();
    if (!code) {
        promoCodeMessage.textContent = 'PlEaSe EnTeR a PrOmO cOdE!';
        promoCodeMessage.style.color = '#f64b23';
        return;
    }
    
    try {
        const response = await fetch('/api/promocodes/validate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code: code })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentPromoCode = data;
            localStorage.setItem('cafe2000sPromoCode', JSON.stringify(currentPromoCode));
            promoCodeMessage.textContent = `✅ PrOmO cOdE "${code}" ApPlIeD!`;
            promoCodeMessage.style.color = '#24528b';
            updatePromoCodeUI();
            updateCartDisplay();
        } else {
            currentPromoCode = null;
            localStorage.removeItem('cafe2000sPromoCode');
            promoCodeMessage.textContent = `❌ ${data.error || 'InVaLiD pRoMo CoDe'}`;
            promoCodeMessage.style.color = '#f64b23';
            updatePromoCodeUI();
            updateCartDisplay();
        }
    } catch (error) {
        console.error('Error validating promo code:', error);
        promoCodeMessage.textContent = '❌ ErRoR vAlIdAtInG cOdE. TrY aGaIn!';
        promoCodeMessage.style.color = '#f64b23';
    }
}

// Make applyPromoCode available globally immediately
window.applyPromoCode = applyPromoCode;

// Remove promo code
function removePromoCode() {
    currentPromoCode = null;
    localStorage.removeItem('cafe2000sPromoCode');
    if (promoCodeInput) promoCodeInput.value = '';
    if (promoCodeMessage) {
        promoCodeMessage.textContent = '';
        promoCodeMessage.style.color = '';
    }
    updatePromoCodeUI();
    updateCartDisplay();
}

// Event listeners for promo code
if (promoCodeApply) {
    promoCodeApply.addEventListener('click', applyPromoCode);
}

// Function to update promo code UI (add/remove remove button)
function updatePromoCodeUI() {
    const promoCodeInputContainer = document.getElementById('promo-code-input-container');
    if (!promoCodeInputContainer) return;
    
    // Remove existing remove button if any
    const existingRemoveBtn = promoCodeInputContainer.querySelector('.promo-code-remove-btn');
    if (existingRemoveBtn) {
        existingRemoveBtn.remove();
    }
    
    // Add remove button if promo code is applied
    if (currentPromoCode) {
        const removeBtn = document.createElement('button');
        removeBtn.className = 'promo-code-remove-btn';
        removeBtn.textContent = '✕';
        removeBtn.style.cssText = 'flex-shrink:0;padding:10px;background:#f64b23;color:yellow;border:2px outset #f9d677;border-radius:6px;cursor:pointer;font-family:inherit;font-weight:bold;font-size:1em;white-space:nowrap;box-sizing:border-box;';
        removeBtn.addEventListener('click', removePromoCode);
        removeBtn.addEventListener('mouseenter', function() {
            this.style.border = '2px inset #7ca0c7';
            this.style.background = '#ff6b4a';
        });
        removeBtn.addEventListener('mouseleave', function() {
            this.style.border = '2px outset #f9d677';
            this.style.background = '#f64b23';
        });
        promoCodeInputContainer.appendChild(removeBtn);
    }
}

if (promoCodeInput) {
    promoCodeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyPromoCode();
        }
    });
    
    // Update UI on load if promo code is already applied
    if (currentPromoCode) {
        updatePromoCodeUI();
    }
}

// Checkout
cartCheckout.addEventListener('click', function() {
    if (cart.length === 0) {
        alert('Ur CaRt iS eMpTy! Add sum stuff 1st! 🛒');
        return;
    }
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;
    if (currentPromoCode && subtotal >= (currentPromoCode.minPurchase || 0)) {
        if (currentPromoCode.discountType === 'percentage') {
            discount = subtotal * (currentPromoCode.discountValue / 100);
            if (currentPromoCode.maxDiscount) {
                discount = Math.min(discount, currentPromoCode.maxDiscount);
            }
        } else if (currentPromoCode.discountType === 'fixed') {
            discount = currentPromoCode.discountValue;
        }
    }
    const total = Math.max(0, subtotal - discount);
    alert(`ThAnK U 4 Ur OrDeR! 🎉\n\nSuBtOtAl: $${subtotal.toFixed(2)}\n${discount > 0 ? `DiScOuNt: -$${discount.toFixed(2)}\n` : ''}ToTaL: $${total.toFixed(2)}\n\nThIs Is A dEmO sHoP, sO nO rEaL cHaRgE! 😊`);
cart = [];
currentPromoCode = null;
localStorage.removeItem('cafe2000sPromoCode');
saveCart();
updateCartDisplay();
closeCart();
});

// Initialize cart display and button states
updateCartDisplay();
window.updateButtonStates();
});

function closeCart() {
    if (cartSidebar && cartOverlay) {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('active');
    }
}

// Remove from cart
function removeFromCart(index) {
    if (index >= 0 && index < cart.length) {
        const removedItem = cart[index];
    cart.splice(index, 1);
    saveCart();
    updateCartDisplay();

    // Update product detail modal if it's open and showing this item
    const productDetailModal = document.getElementById('product-detail-modal');
    if (productDetailModal && productDetailModal.classList.contains('open')) {
        const productDetailName = document.getElementById('product-detail-name');
        if (productDetailName) {
            const productName = productDetailName.textContent;
            // Check if removed item matches the current product
            if (removedItem.name === productName || removedItem.name.startsWith(productName) || (productName && removedItem.name.includes(productName.split(' (')[0]))) {
            // Update quantity display to 1 (default)
            const productDetailQuantity = document.getElementById('product-detail-quantity');
            if (productDetailQuantity) {
                productDetailQuantity.textContent = '1';
            }
            // Update total price
            if (typeof window.updateProductDetailTotal === 'function') {
                window.updateProductDetailTotal();
            }
            // Update add to cart button
            if (typeof window.updateAddToCartButton === 'function') {
                window.updateAddToCartButton(productName);
            }
        }
    }
}

// Update button states when item is removed
if (typeof window.updateButtonStates === 'function') {
    window.updateButtonStates();
}
}
}

// Update quantity
function updateQuantity(index, change) {
    if (index >= 0 && index < cart.length) {
        const cartItem = cart[index];
    cart[index].quantity += change;
if (cart[index].quantity <= 0) {
removeFromCart(index);
} else {
saveCart();
updateCartDisplay();

// Update product detail modal if it's open and showing this item
const productDetailModal = document.getElementById('product-detail-modal');
if (productDetailModal && productDetailModal.classList.contains('open')) {
    const productDetailName = document.getElementById('product-detail-name');
    if (productDetailName) {
        const productName = productDetailName.textContent;
        // Check if this cart item matches the current product (with or without volume suffix)
        if (cartItem.name === productName || cartItem.name.startsWith(productName) || productName && cartItem.name.includes(productName.split(' (')[0])) {
        // Update quantity display
        const productDetailQuantity = document.getElementById('product-detail-quantity');
        if (productDetailQuantity) {
            productDetailQuantity.textContent = cart[index].quantity;
    }
    // Update total price
    if (typeof window.updateProductDetailTotal === 'function') {
        window.updateProductDetailTotal();
    }
    // Update add to cart button
    if (typeof window.updateAddToCartButton === 'function') {
        window.updateAddToCartButton(productName);
    }
}
}
}
}
// Update button states when quantity changes
if (typeof window.updateButtonStates === 'function') {
    window.updateButtonStates();
}
}
}

// Save cart to localStorage
function saveCart() {
    try {
        localStorage.setItem('cafe2000sCart', JSON.stringify(cart));
    } catch (e) {
console.error('Error saving cart:', e);
}
}

// Update cart display - make globally accessible
function updateCartDisplay() {
    if (!cartCount || !cartTotalAmount || !cartItems || !cartEmpty) return;

    // Update count - both desktop and mobile
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    const mobileCartCountSticky = document.getElementById('mobile-cart-count-sticky');
    if (mobileCartCountSticky) {
        mobileCartCountSticky.textContent = totalItems;
    }

    // Calculate subtotal
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartSubtotalAmount = document.getElementById('cart-subtotal-amount');
    if (cartSubtotalAmount) {
        cartSubtotalAmount.textContent = subtotal.toFixed(2);
    }
    
    // Calculate discount if promo code is applied
    let discount = 0;
    if (currentPromoCode && subtotal >= (currentPromoCode.minPurchase || 0)) {
        if (currentPromoCode.discountType === 'percentage') {
            discount = subtotal * (currentPromoCode.discountValue / 100);
            if (currentPromoCode.maxDiscount) {
                discount = Math.min(discount, currentPromoCode.maxDiscount);
            }
        } else if (currentPromoCode.discountType === 'fixed') {
            discount = currentPromoCode.discountValue;
        }
    }
    
    // Calculate total after discount
    const total = Math.max(0, subtotal - discount);
    cartTotalAmount.textContent = total.toFixed(2);
    
    // Update discount display
    const promoDiscountAmount = document.getElementById('promo-discount-amount');
    const promoDiscountDiv = document.getElementById('promo-code-discount');
    if (promoDiscountAmount && promoDiscountDiv) {
        if (discount > 0) {
            promoDiscountAmount.textContent = discount.toFixed(2);
            promoDiscountDiv.style.display = 'block';
        } else {
            promoDiscountDiv.style.display = 'none';
        }
    }

    // Update items display
    if (cart.length === 0) {
        cartItems.innerHTML = '';
        if (cartEmpty) cartEmpty.style.display = 'block';
    } else {
if (cartEmpty) cartEmpty.style.display = 'none';
cartItems.innerHTML = cart.map((item, index) => `
<div class="cart-item">
<img src="${item.image}" alt="${item.name}">
<div class="cart-item-info">
<h4>${item.name}</h4>
<p>$${item.price.toFixed(2)} each</p>
<div class="cart-item-controls">
<button onclick="updateQuantity(${index}, -1)">−</button>
<span>${item.quantity}</span>
<button onclick="updateQuantity(${index}, 1)">+</button>
</div>
<div class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
</div>
<button class="cart-item-remove" onclick="removeFromCart(${index})">✕</button>
</div>
`).join('');
}

// Update detail modal if it's open
const productDetailModal = document.getElementById('product-detail-modal');
const productDetailName = document.getElementById('product-detail-name');
if (productDetailModal && productDetailModal.classList.contains('open') && productDetailName) {
    const productName = productDetailName.textContent;
    if (productName && typeof window.initializeProductDetailQuantity === 'function') {
        window.initializeProductDetailQuantity(productName);
    }
    // Also update the add to cart button
    if (productName && typeof window.updateAddToCartButton === 'function') {
        window.updateAddToCartButton(productName);
    }
}
}

// Make functions global for onclick handlers (applyPromoCode already assigned above)
if (typeof updateCartDisplay !== 'undefined') window.updateCartDisplay = updateCartDisplay;
if (typeof updateQuantity !== 'undefined') window.updateQuantity = updateQuantity;
if (typeof removeFromCart !== 'undefined') window.removeFromCart = removeFromCart;
if (typeof removePromoCode !== 'undefined') window.removePromoCode = removePromoCode;


// ============================================
// Script block 4
// ============================================

// Product Detail Modal functionality
document.addEventListener('DOMContentLoaded', function() {
    const productDetailModal = document.getElementById('product-detail-modal');
    const productDetailOverlay = document.getElementById('product-detail-overlay');
    const productDetailClose = document.getElementById('product-detail-close');
    const productDetailImage = document.getElementById('product-detail-image');
    const productDetailName = document.getElementById('product-detail-name');
    const productDetailDescription = document.getElementById('product-detail-description');
    const productDetailQuantity = document.getElementById('product-detail-quantity');
    const productDetailQuantityMinus = document.getElementById('product-detail-quantity-minus');
    const productDetailQuantityPlus = document.getElementById('product-detail-quantity-plus');
    const productDetailTotalPrice = document.getElementById('product-detail-total-price');
    const productDetailAddCart = document.getElementById('product-detail-add-cart');
    let currentProductPrice = 0;

    if (!productDetailModal || !productDetailOverlay || !productDetailClose) {
        // Only log error if not on admin page (admin page doesn't have product detail modal)
        if (!window.location.pathname.includes('admin.html')) {
            console.error('Product detail modal elements not found!');
        }
        return;
    }

    // Make products clickable (except the button and coffee products)
    document.querySelectorAll('.product:not(.coffee-product)').forEach(product => {
        product.addEventListener('click', function(e) {
            // Don't open if clicking the button
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                return;
            }

            const name = this.getAttribute('data-product-name') || (this.querySelector('h3') ? this.querySelector('h3').textContent : '');
            const price = this.getAttribute('data-product-price') || (this.querySelector('b') ? this.querySelector('b').textContent.replace('$', '') : '0');
            const image = this.getAttribute('data-product-image') || this.querySelector('img').src;
            const short = this.getAttribute('data-product-short') || (this.querySelector('p') ? this.querySelector('p').textContent : '');
            const description = this.getAttribute('data-product-description') || short;

            openProductDetail(name, price, image, short, description);
        });

        // Add cursor pointer style
        product.style.cursor = 'pointer';
    });

    window.openProductDetail = function(name, price, image, short, description) {
        // Hide coffee layout, show envelope for non-coffee products
        const coffeeMainImageSection = document.getElementById('coffee-main-image-section');
        const productDetailEnvelope = document.getElementById('product-detail-envelope');
        if (coffeeMainImageSection) coffeeMainImageSection.style.display = 'none';
        if (productDetailEnvelope) productDetailEnvelope.style.display = 'flex';

        productDetailName.textContent = name;
        currentProductPrice = parseFloat(price) || 0;
        // Use alt image for non-coffee products
        const altImage = document.getElementById('product-detail-image-alt');
        if (altImage) {
            altImage.src = image;
            altImage.alt = name;
            altImage.style.display = 'block';
        }
        productDetailImage.src = image;
        productDetailImage.alt = name;

        // Hide package size and volume selector for non-coffee products
        const packageSizeEl = document.getElementById('product-detail-package-size');
        if (packageSizeEl) {
            packageSizeEl.textContent = '';
        }
        const volumeSelectorContainer = document.getElementById('coffee-volume-selector-container');
        if (volumeSelectorContainer) {
            volumeSelectorContainer.style.display = 'none';
        }
        // Clear current coffee product
        window.currentCoffeeProduct = null;
        if (productDetailDescription) {
            productDetailDescription.innerHTML = description.replace(/\n/g, '<br>');
            productDetailDescription.style.display = 'block';
            // Use setTimeout to trigger transition after display is set
            setTimeout(() => {
                productDetailDescription.classList.add('visible');
            }, 10);
        }

        // Hide coffee-specific sections
        const coffeeDetailsTable = document.getElementById('coffee-details-table');
        const aboutCoffeeSection = document.getElementById('coffee-about-section');
        const aboutFarmerSection = document.getElementById('coffee-farmer-section');
        const aboutRoasterySection = document.getElementById('coffee-roastery-section');
        if (coffeeDetailsTable) coffeeDetailsTable.style.display = 'none';
        if (aboutCoffeeSection) aboutCoffeeSection.style.display = 'none';
        if (aboutFarmerSection) aboutFarmerSection.style.display = 'none';
        if (aboutRoasterySection) aboutRoasterySection.style.display = 'none';
        
        // Hide table section for non-coffee
        const productDetailTableSection = document.getElementById('product-detail-table-section');
        if (productDetailTableSection) productDetailTableSection.style.display = 'none';

        // Initialize quantity from cart
        initializeProductDetailQuantity(name);

        // Show modal
        productDetailModal.classList.add('open');
        productDetailOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Open arts product with smooth zoom-in animation
    window.openArtsProductDetail = function(name, price, image, short, description, clickedElement, additionalImages, aboutArtist) {
        // Parse additionalImages if it's a string
        let images = [];
    if (additionalImages) {
        if (typeof additionalImages === 'string') {
            try {
                images = JSON.parse(additionalImages);
            } catch (e) {
        images = additionalImages.split(',').map(img => img.trim()).filter(Boolean);
    }
} else if (Array.isArray(additionalImages)) {
images = additionalImages;
}
}

// No zoom animation needed - simple fade in

// Create overlay
const overlay = document.createElement('div');
overlay.className = 'art-zoom-overlay';
overlay.style.display = 'flex';
overlay.onclick = function(e) {
    if (e.target === overlay) {
        closeArtsZoom();
    }
};

// Create scrollable content container
const contentContainer = document.createElement('div');
contentContainer.className = 'art-detail-content-container';

// Funky initial state - scaled down, faded, and slightly below
contentContainer.style.opacity = '0';
contentContainer.style.transform = 'scale(0.85) translateY(30px)';
contentContainer.style.transition = 'none';

// Create main image section (fixed at top)
const mainImageSection = document.createElement('div');
mainImageSection.className = 'art-detail-main-image-section';

// Create image wrapper for main image
const imageWrapper = document.createElement('div');
imageWrapper.className = 'art-zoom-image-wrapper';

// Create main image
const zoomImg = document.createElement('img');
zoomImg.src = image;
zoomImg.alt = name;
zoomImg.className = 'art-zoom-image';

// Add close button
const closeBtn = document.createElement('button');
closeBtn.className = 'art-zoom-close-btn';
closeBtn.textContent = '✕';
closeBtn.style.opacity = '0'; // Start hidden
closeBtn.style.transition = 'opacity 0.3s ease'; // Fade in with container
contentContainer.appendChild(closeBtn);

// Position close button based on viewport width minus container width / 2 + spacing
function updateCloseButtonPosition() {
    const containerRect = contentContainer.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const viewportWidth = window.innerWidth;
    
    // Use smaller spacing on mobile
    const isMobile = window.innerWidth <= 768;
    const topSpacing = isMobile ? 15 : 20; // Distance from top of container
    const rightSpacing = isMobile ? 15 : 20; // Distance from right edge
    
    // Calculate right position: (viewport width - container width) / 2 + spacing
    // This positions it relative to the centered container
    const rightPosition = ((viewportWidth - containerWidth) / 2) + rightSpacing;
    
    // Top: container's top position + spacing
    closeBtn.style.top = (containerRect.top + topSpacing) + 'px';
    // Right: calculated based on viewport and container width
    closeBtn.style.right = rightPosition + 'px';
}

// Set up close button click handler
closeBtn.onclick = function(e) {
    e.stopPropagation();
    if (typeof window.closeArtsZoom === 'function') {
        window.closeArtsZoom();
    }
};

// Store handlers for cleanup (in outer scope)
const handlers = {
    resize: null,
    scroll: null
};

// Add price tag and cart button
const priceTag = document.createElement('div');
priceTag.className = 'art-zoom-price-tag';

const cartBtn = document.createElement('button');
cartBtn.className = 'art-zoom-add-to-cart-btn';
cartBtn.textContent = '+ CaRt';
cartBtn.onclick = function(e) {
    e.stopPropagation();
    e.preventDefault();
    if (typeof window.addToCart === 'function') {
        window.addToCart(name, price, image);
    }
    if (typeof window.closeArtsZoom === 'function') {
        window.closeArtsZoom();
    }
};

const priceSpan = document.createElement('span');
priceSpan.textContent = '$' + parseFloat(price).toFixed(2);
priceTag.appendChild(priceSpan);
priceTag.appendChild(cartBtn);
imageWrapper.appendChild(priceTag);

imageWrapper.appendChild(zoomImg);
mainImageSection.appendChild(imageWrapper);

// Create additional images gallery (horizontal scroll)
if (images.length > 0) {
    const gallerySection = document.createElement('div');
    gallerySection.className = 'art-detail-gallery-section';

    const galleryContainer = document.createElement('div');
    galleryContainer.className = 'art-detail-gallery-container';

    images.forEach(imgUrl => {
        const galleryImg = document.createElement('img');
        galleryImg.src = imgUrl;
        galleryImg.alt = name;
        galleryImg.className = 'art-detail-gallery-image';
        galleryImg.onclick = function() {
            // Switch main image when clicking gallery image
            zoomImg.src = imgUrl;
        };
        galleryContainer.appendChild(galleryImg);
    });

    gallerySection.appendChild(galleryContainer);
    mainImageSection.appendChild(gallerySection);
}

contentContainer.appendChild(mainImageSection);

// Create description section
if (description) {
    const descSection = document.createElement('div');
    descSection.className = 'art-detail-description-section';
    const descTitle = document.createElement('h3');
    descTitle.textContent = 'DeScRiPtIoN';
    descTitle.className = 'art-detail-section-title';
    const descContent = document.createElement('div');
    descContent.className = 'art-detail-description-content';
    descContent.innerHTML = description.replace(/\n/g, '<br>');
    descSection.appendChild(descTitle);
    descSection.appendChild(descContent);
    contentContainer.appendChild(descSection);
}

// Create about artist section
if (aboutArtist) {
    const artistSection = document.createElement('div');
    artistSection.className = 'art-detail-artist-section';
    const artistTitle = document.createElement('h3');
    artistTitle.textContent = 'AbOuT ArTiSt';
    artistTitle.className = 'art-detail-section-title';
    const artistContent = document.createElement('div');
    artistContent.className = 'art-detail-artist-content';
    artistContent.innerHTML = aboutArtist.replace(/\n/g, '<br>');
    artistSection.appendChild(artistTitle);
    artistSection.appendChild(artistContent);
    contentContainer.appendChild(artistSection);
}

overlay.appendChild(contentContainer);
document.body.appendChild(overlay);
document.body.style.overflow = 'hidden';

// Funky animation - scale up + fade in + slide up with bounce
requestAnimationFrame(() => {
    // Use a spring-like easing for a bouncy effect
    const easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)'; // Bouncy easing
    const duration = '0.8s'; // Slower transition
    
    contentContainer.style.transition = `opacity ${duration} ${easing}, transform ${duration} ${easing}`;
    overlay.style.transition = `opacity ${duration} ease`;
    
    // Animate to final state
    contentContainer.style.opacity = '1';
    contentContainer.style.transform = 'scale(1) translateY(0)';
    overlay.style.opacity = '1';
    
    // Show button after animation completes
    setTimeout(() => {
        // Force a layout recalculation to ensure container is in final position
        void contentContainer.offsetHeight;
        
        // Set up button positioning first (before showing it)
        updateCloseButtonPosition();
        
        // Small delay to ensure position is set before showing button
        requestAnimationFrame(() => {
            // Then show the button
            closeBtn.style.opacity = '1';
            
            // Set up event handlers for dynamic positioning
            handlers.resize = updateCloseButtonPosition;
            handlers.scroll = updateCloseButtonPosition;
            window.addEventListener('resize', handlers.resize);
            overlay.addEventListener('scroll', handlers.scroll);
        });
    }, 800); // Match the duration (800ms)
});

// Close function with funky fade-out (scale down + fade)
window.closeArtsZoom = function() {
    // Remove event listeners
    if (handlers.resize) {
        window.removeEventListener('resize', handlers.resize);
    }
    if (handlers.scroll) {
        overlay.removeEventListener('scroll', handlers.scroll);
    }

    // Funky fade-out - scale down and fade
    contentContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    overlay.style.transition = 'opacity 0.3s ease';
    contentContainer.style.opacity = '0';
    contentContainer.style.transform = 'scale(0.9) translateY(-20px)';
    overlay.style.opacity = '0';

    setTimeout(() => {
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        document.body.style.overflow = '';
        delete window.closeArtsZoom;
    }, 300);
};
}

// Function to update close button position to stay fixed when scrolling
// Close button is positioned with CSS (fixed in viewport top-right, 20px from edges)

// Open coffee product detail with all information - using same overlay system as arts/fashion
window.openCoffeeProductDetail = function(product) {
    const basePrice = parseFloat(product.price) || 0;
    const basePackageSize = product.packageSize || '250g';
    const baseSize = parseInt(basePackageSize.replace(/[^0-9]/g, '')) || 250;
    const pricePer100g = (basePrice / baseSize) * 100;

    window.currentCoffeeProduct = {
        ...product,
        basePrice: basePrice,
        baseSize: baseSize,
        pricePer100g: pricePer100g
    };

    let currentVolume = 250;
    let currentPrice = (pricePer100g * currentVolume) / 100;
    let currentQuantity = 1;

    // Create overlay (same as arts/fashion)
    const overlay = document.createElement('div');
    overlay.className = 'art-zoom-overlay';
    overlay.style.display = 'flex';
    overlay.onclick = function(e) {
        if (e.target === overlay) {
            closeCoffeeZoom();
        }
    };

    // Create scrollable content container
    const contentContainer = document.createElement('div');
    contentContainer.className = 'art-detail-content-container';
    contentContainer.style.opacity = '0';
    contentContainer.style.transform = 'scale(0.85) translateY(30px)';
    contentContainer.style.transition = 'none';

    // Create main image section
    const mainImageSection = document.createElement('div');
    mainImageSection.className = 'art-detail-main-image-section';

    // Create image wrapper
    const imageWrapper = document.createElement('div');
    imageWrapper.className = 'art-zoom-image-wrapper';

    // Create main image
    const zoomImg = document.createElement('img');
    zoomImg.src = product.image || '';
    zoomImg.alt = product.name || '';
    zoomImg.className = 'art-zoom-image';

    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'art-zoom-close-btn';
    closeBtn.textContent = '✕';
    closeBtn.style.opacity = '0';
    closeBtn.style.transition = 'opacity 0.3s ease';
    contentContainer.appendChild(closeBtn);

    function updateCloseButtonPosition() {
        const containerRect = contentContainer.getBoundingClientRect();
        const containerWidth = containerRect.width;
        const viewportWidth = window.innerWidth;
        const isMobile = window.innerWidth <= 768;
        const topSpacing = isMobile ? 15 : 20;
        const rightSpacing = isMobile ? 15 : 20;
        const rightPosition = ((viewportWidth - containerWidth) / 2) + rightSpacing;
        closeBtn.style.top = (containerRect.top + topSpacing) + 'px';
        closeBtn.style.right = rightPosition + 'px';
    }

    closeBtn.onclick = function(e) {
        e.stopPropagation();
        if (typeof window.closeCoffeeZoom === 'function') {
            window.closeCoffeeZoom();
        }
    };

    const handlers = { resize: null, scroll: null };

    // Add price tag and cart button (positioned on image)
    const priceTag = document.createElement('div');
    priceTag.className = 'art-zoom-price-tag';
    const priceSpan = document.createElement('span');
    priceSpan.textContent = currentPrice.toFixed(0) + ' CZK';
    priceTag.appendChild(priceSpan);
    const cartBtn = document.createElement('button');
    cartBtn.className = 'art-zoom-add-to-cart-btn';
    cartBtn.textContent = '+ CaRt';
    
    function updateCartButton() {
        const volumeSelect = imageWrapper.querySelector('.coffee-volume-select');
        const quantitySpan = imageWrapper.querySelector('.coffee-quantity-counter');
        if (volumeSelect) currentVolume = parseInt(volumeSelect.value) || 250;
        if (quantitySpan) currentQuantity = parseInt(quantitySpan.textContent) || 1;
        currentPrice = (pricePer100g * currentVolume) / 100;
        priceSpan.textContent = currentPrice.toFixed(0) + ' CZK';
        const cartName = `${product.name} (${currentVolume}g)`;
        const cartItem = window.cart ? window.cart.find(item => item.name === cartName) : null;
        if (cartItem && cartItem.quantity > 0) {
            cartBtn.classList.add('in-cart');
            cartBtn.textContent = `In CaRt (${cartItem.quantity}) ✓`;
        } else {
            cartBtn.classList.remove('in-cart');
            cartBtn.textContent = '+ CaRt';
        }
    }
    
    cartBtn.onclick = function(e) {
        e.stopPropagation();
        e.preventDefault();
        const volumeSelect = imageWrapper.querySelector('.coffee-volume-select');
        const quantitySpan = imageWrapper.querySelector('.coffee-quantity-counter');
        if (volumeSelect) currentVolume = parseInt(volumeSelect.value) || 250;
        if (quantitySpan) currentQuantity = parseInt(quantitySpan.textContent) || 1;
        currentPrice = (pricePer100g * currentVolume) / 100;
        const cartName = `${product.name} (${currentVolume}g)`;
        if (typeof window.addToCart === 'function') {
            for (let i = 0; i < currentQuantity; i++) {
                window.addToCart(cartName, currentPrice, product.image);
            }
            updateCartButton();
            if (typeof window.updateButtonStates === 'function') {
                window.updateButtonStates();
            }
        }
    };
    
    priceTag.appendChild(cartBtn);
    imageWrapper.appendChild(priceTag);

    // Add volume selector and quantity controls (positioned on image)
    const volumeControlsWrapper = document.createElement('div');
    volumeControlsWrapper.className = 'coffee-volume-controls-overlay';
    const volumeRow = document.createElement('div');
    volumeRow.className = 'coffee-volume-quantity-row';
    const volumeSection = document.createElement('div');
    volumeSection.className = 'volume-section';
    const volumeLabel = document.createElement('label');
    volumeLabel.className = 'volume-label';
    volumeLabel.textContent = 'VoLuMe:';
    const volumeSelectId = 'coffee-volume-select-' + Date.now();
    volumeLabel.setAttribute('for', volumeSelectId);
    const volumeSelect = document.createElement('select');
    volumeSelect.className = 'coffee-volume-select volume-select';
    volumeSelect.id = volumeSelectId;
    volumeSelect.innerHTML = '<option value="250">250g</option><option value="500">500g</option><option value="1000">1kg</option>';
    volumeSelect.value = '250';
    volumeSelect.onchange = function() {
        currentVolume = parseInt(this.value) || 250;
        currentPrice = (pricePer100g * currentVolume) / 100;
        updateCartButton();
    };
    volumeSection.appendChild(volumeLabel);
    volumeSection.appendChild(volumeSelect);
    const quantityControls = document.createElement('div');
    quantityControls.className = 'product-detail-quantity-controls';
    const qtyMinus = document.createElement('button');
    qtyMinus.className = 'quantity-btn';
    qtyMinus.textContent = '−';
    qtyMinus.onclick = function(e) {
        e.stopPropagation();
        if (currentQuantity > 1) {
            currentQuantity--;
            const quantitySpan = imageWrapper.querySelector('.coffee-quantity-counter');
            if (quantitySpan) quantitySpan.textContent = currentQuantity;
            updateCartButton();
        }
    };
    const quantitySpan = document.createElement('span');
    quantitySpan.className = 'coffee-quantity-counter quantity-counter';
    quantitySpan.textContent = '1';
    currentQuantity = 1;
    const qtyPlus = document.createElement('button');
    qtyPlus.className = 'quantity-btn';
    qtyPlus.textContent = '+';
    qtyPlus.onclick = function(e) {
        e.stopPropagation();
        currentQuantity++;
        quantitySpan.textContent = currentQuantity;
        updateCartButton();
    };
    quantityControls.appendChild(qtyMinus);
    quantityControls.appendChild(quantitySpan);
    quantityControls.appendChild(qtyPlus);
    volumeRow.appendChild(volumeSection);
    volumeRow.appendChild(quantityControls);
    volumeControlsWrapper.appendChild(volumeRow);
    imageWrapper.appendChild(volumeControlsWrapper);

    imageWrapper.appendChild(zoomImg);
    mainImageSection.appendChild(imageWrapper);
    contentContainer.appendChild(mainImageSection);

    // Create coffee details table section
    const detailsSection = document.createElement('div');
    detailsSection.className = 'coffee-detail-table-section';
    const detailsTable = document.createElement('table');
    detailsTable.className = 'coffee-details-table';
    const detailsRows = [
        { label: 'OrIgIn', value: product.origin },
        { label: 'ReGiOn', value: product.region },
        { label: 'FaRmEr', value: product.farmer },
        { label: 'RoAsTeRy', value: product.roastery },
        { label: 'VaRiEtY', value: product.variety },
        { label: 'PrOcEsS', value: product.process },
        { label: 'RoAsT TyPe', value: product.roastType },
        { label: 'RoAsT LeVeL', value: product.roastLevel },
        { label: 'FlAvOuR PrOfIlE', value: product.flavour },
        { label: 'BrEwInG MeThOd', value: product.brewing }
    ];
    detailsRows.forEach(row => {
        const tr = document.createElement('tr');
        const tdLabel = document.createElement('td');
        tdLabel.className = 'coffee-table-label';
        tdLabel.textContent = row.label;
        const tdValue = document.createElement('td');
        tdValue.className = 'coffee-table-value';
        tdValue.textContent = row.value || '-';
        tr.appendChild(tdLabel);
        tr.appendChild(tdValue);
        detailsTable.appendChild(tr);
    });
    detailsSection.appendChild(detailsTable);
    contentContainer.appendChild(detailsSection);

    // Create About sections
    if (product.aboutCoffee) {
        const aboutCoffeeSection = document.createElement('div');
        aboutCoffeeSection.className = 'coffee-detail-about-section';
        const title = document.createElement('h3');
        title.className = 'art-detail-section-title';
        title.textContent = 'AbOuT CoFfEe';
        const content = document.createElement('div');
        content.className = 'art-detail-description-content';
        content.innerHTML = product.aboutCoffee.replace(/\n/g, '<br>');
        aboutCoffeeSection.appendChild(title);
        aboutCoffeeSection.appendChild(content);
        contentContainer.appendChild(aboutCoffeeSection);
    }
    if (product.aboutFarmer) {
        const aboutFarmerSection = document.createElement('div');
        aboutFarmerSection.className = 'coffee-detail-about-section';
        const title = document.createElement('h3');
        title.className = 'art-detail-section-title';
        title.textContent = 'AbOuT FaRmEr';
        const content = document.createElement('div');
        content.className = 'art-detail-description-content';
        content.innerHTML = product.aboutFarmer.replace(/\n/g, '<br>');
        aboutFarmerSection.appendChild(title);
        aboutFarmerSection.appendChild(content);
        contentContainer.appendChild(aboutFarmerSection);
    }
    if (product.aboutRoastery) {
        const aboutRoasterySection = document.createElement('div');
        aboutRoasterySection.className = 'coffee-detail-about-section';
        const title = document.createElement('h3');
        title.className = 'art-detail-section-title';
        title.textContent = 'AbOuT RoAsTeRy';
        const content = document.createElement('div');
        content.className = 'art-detail-description-content';
        content.innerHTML = product.aboutRoastery.replace(/\n/g, '<br>');
        aboutRoasterySection.appendChild(title);
        aboutRoasterySection.appendChild(content);
        contentContainer.appendChild(aboutRoasterySection);
    }

    overlay.appendChild(contentContainer);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    updateCartButton();

    // Animation
    requestAnimationFrame(() => {
        const easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
        const duration = '0.8s';
        contentContainer.style.transition = `opacity ${duration} ${easing}, transform ${duration} ${easing}`;
        overlay.style.transition = `opacity ${duration} ease`;
        contentContainer.style.opacity = '1';
        contentContainer.style.transform = 'scale(1) translateY(0)';
        overlay.style.opacity = '1';
        setTimeout(() => {
            void contentContainer.offsetHeight;
            updateCloseButtonPosition();
            requestAnimationFrame(() => {
                closeBtn.style.opacity = '1';
                handlers.resize = updateCloseButtonPosition;
                handlers.scroll = updateCloseButtonPosition;
                window.addEventListener('resize', handlers.resize);
                overlay.addEventListener('scroll', handlers.scroll);
            });
        }, 800);
    });

    // Close function
    window.closeCoffeeZoom = function() {
        if (handlers.resize) window.removeEventListener('resize', handlers.resize);
        if (handlers.scroll) overlay.removeEventListener('scroll', handlers.scroll);
        contentContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        overlay.style.transition = 'opacity 0.3s ease';
        contentContainer.style.opacity = '0';
        contentContainer.style.transform = 'scale(0.9) translateY(-20px)';
        overlay.style.opacity = '0';
        setTimeout(() => {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            document.body.style.overflow = '';
            delete window.closeCoffeeZoom;
            window.currentCoffeeProduct = null;
        }, 300);
    };
}

window.closeProductDetail = function() {
    productDetailModal.classList.remove('open');
    productDetailModal.classList.remove('arts-product-detail');
    productDetailOverlay.classList.remove('active');
    document.body.style.overflow = '';

    // Hide coffee layout, show envelope for next use
    const coffeeMainImageSection = document.getElementById('coffee-main-image-section');
    const productDetailEnvelope = document.getElementById('product-detail-envelope');
    if (coffeeMainImageSection) coffeeMainImageSection.style.display = 'none';
    if (productDetailEnvelope) productDetailEnvelope.style.display = 'flex';

    // Clean up arts detail controls
    const productDetailImageContainer = document.getElementById('product-detail-image-container');
    if (productDetailImageContainer) {
        const existingClose = productDetailImageContainer.querySelector('.art-detail-close-btn');
        const existingPriceTag = productDetailImageContainer.querySelector('.art-detail-price-tag');
        if (existingClose) existingClose.remove();
        if (existingPriceTag) existingPriceTag.remove();
    }

    // Reset display of all fields for next use
    if (productDetailDescription) {
        productDetailDescription.classList.remove('visible');
        setTimeout(() => {
            productDetailDescription.style.display = 'none';
        }, 400); // Wait for transition to complete
    }
    const quantityTag = document.getElementById('product-detail-quantity-tag');
    if (quantityTag) quantityTag.style.display = 'flex';
    const coffeeDetailsTable = document.getElementById('coffee-details-table');
    if (coffeeDetailsTable) coffeeDetailsTable.style.display = 'none';
    
    // Hide table section
    const productDetailTableSection = document.getElementById('product-detail-table-section');
    if (productDetailTableSection) productDetailTableSection.style.display = 'none';

    // Hide volume selector
    const volumeSelectorContainer = document.getElementById('coffee-volume-selector-container');
    if (volumeSelectorContainer) {
        volumeSelectorContainer.style.display = 'none';
    }

    // Clear current coffee product
    window.currentCoffeeProduct = null;
}

// Close handlers
productDetailClose.addEventListener('click', window.closeProductDetail);
productDetailOverlay.addEventListener('click', window.closeProductDetail);

// Function to update total price based on quantity
function updateProductDetailTotal() {
    if (!productDetailQuantity || !productDetailTotalPrice) return;
    const quantity = parseInt(productDetailQuantity.textContent) || 1;
    const total = currentProductPrice * quantity;
    productDetailTotalPrice.textContent = `${total.toFixed(2)} CZK`;
    
    // Update coffee price display if it exists (shows unit price)
    const coffeePriceDisplay = document.getElementById('coffee-price-display');
    if (coffeePriceDisplay && window.currentCoffeeProduct) {
        coffeePriceDisplay.textContent = `${currentProductPrice.toFixed(0)} CZK`;
    }
}

// Quantity controls
if (productDetailQuantityMinus) {
    productDetailQuantityMinus.addEventListener('click', function() {
        const currentQty = parseInt(productDetailQuantity.textContent) || 1;
        if (currentQty > 1) {
            productDetailQuantity.textContent = currentQty - 1;
            updateProductDetailTotal();
        }
    });
}

if (productDetailQuantityPlus) {
    productDetailQuantityPlus.addEventListener('click', function() {
        const currentQty = parseInt(productDetailQuantity.textContent) || 1;
        productDetailQuantity.textContent = currentQty + 1;
        updateProductDetailTotal();
    });
}

// Function to initialize quantity from cart
function initializeProductDetailQuantity(productName) {
    if (!productDetailQuantity) return;
    const cartItem = cart.find(item => item.name === productName);
    const initialQuantity = cartItem ? cartItem.quantity : 1;
    productDetailQuantity.textContent = initialQuantity;
    updateProductDetailTotal();
    updateAddToCartButton(productName);
}

// Make function available globally for updateCartDisplay
window.initializeProductDetailQuantity = initializeProductDetailQuantity;
window.updateAddToCartButton = updateAddToCartButton;
window.updateProductDetailTotal = updateProductDetailTotal;

// Function to update coffee price based on selected volume
function updateCoffeePriceByVolume() {
    if (!window.currentCoffeeProduct) return;

    const volumeSelect = document.getElementById('coffee-volume-select');
    if (!volumeSelect) return;

    const selectedVolume = parseInt(volumeSelect.value) || 250;
    const pricePer100g = window.currentCoffeeProduct.pricePer100g;
    const newPrice = (pricePer100g * selectedVolume) / 100;

    currentProductPrice = newPrice;

    // Update price display in coffee price tag
    const coffeePriceDisplay = document.getElementById('coffee-price-display');
    if (coffeePriceDisplay) {
        coffeePriceDisplay.textContent = `${newPrice.toFixed(0)} CZK`;
    }

    // Update total price
    updateProductDetailTotal();
}

// Add event listener for volume selector
const volumeSelect = document.getElementById('coffee-volume-select');
if (volumeSelect) {
    volumeSelect.addEventListener('change', function() {
        updateCoffeePriceByVolume();
    });
}

// Function to update Add to Cart button
function updateAddToCartButton(productName) {
    if (!productDetailAddCart) return;
    // For coffee products, check with volume in name
    let searchName = productName;
    if (window.currentCoffeeProduct) {
        const volumeSelect = document.getElementById('coffee-volume-select');
        if (volumeSelect) {
            const selectedVolume = parseInt(volumeSelect.value) || 250;
            searchName = `${productName} (${selectedVolume}g)`;
    }
}
const cartItem = cart.find(item => item.name === searchName || item.name.startsWith(productName));
if (cartItem && cartItem.quantity > 0) {
    productDetailAddCart.classList.add('in-cart');
    productDetailAddCart.textContent = `In CaRt (${cartItem.quantity}) ✓`;
} else {
productDetailAddCart.classList.remove('in-cart');
productDetailAddCart.textContent = '+ CaRt';
}
}

// Add to cart from detail modal with selected quantity
if (productDetailAddCart) {
    productDetailAddCart.addEventListener('click', function(e) {
        e.stopPropagation();
        let name = productDetailName.textContent;
        const price = currentProductPrice;
        const image = productDetailImage.src;
        const quantity = parseInt(productDetailQuantity.textContent) || 1;

        if (!name || isNaN(price) || !image) {
            console.error('Missing product data!');
            return;
        }

        // For coffee products, include volume in the name
        if (window.currentCoffeeProduct) {
            const volumeSelect = document.getElementById('coffee-volume-select');
            if (volumeSelect) {
                const selectedVolume = parseInt(volumeSelect.value) || 250;
                name = `${name} (${selectedVolume}g)`;
        }
    }

    // Check if item already in cart
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity = quantity; // Set to selected quantity
    } else {
cart.push({ name, price, image, quantity });
}

saveCart();
updateCartDisplay();

// Update button states
if (typeof window.updateButtonStates === 'function') {
    window.updateButtonStates();
}

// Update add to cart button
updateAddToCartButton(name);

// Close product detail modal first
closeProductDetail();

// Open cart sidebar
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
if (cartSidebar && cartOverlay) {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
}
});
}

// Close on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && productDetailModal.classList.contains('open')) {
        closeProductDetail();
    }
});
});


// ============================================
// Script block 5
// ============================================

// Snowing effect with bigger rectangular snowflakes
document.addEventListener('DOMContentLoaded', function() {
    const snowContainer = document.createElement('div');
    snowContainer.id = 'snow-container';
    snowContainer.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; overflow: hidden;';
    document.body.appendChild(snowContainer);

    const snowflakes = [];
const snowflakeCount = 30;

function createSnowflake() {
    const snowflake = document.createElement('div');
    const size = Math.random() * 8 + 6; // 6-14px size for bigger flakes
    const startX = Math.random() * window.innerWidth;
    const fallSpeed = Math.random() * 2 + 1; // 1-3px per frame
    const sway = Math.random() * 2 - 1; // -1 to 1 for horizontal movement

    snowflake.style.cssText = `
    position: absolute;
    width: ${size}px;
height: ${size * 1.5}px;
background: rgba(255, 255, 255, 0.8);
border: 1px solid rgba(255, 255, 255, 0.9);
top: -20px;
left: ${startX}px;
pointer-events: none;
box-shadow: 0 0 2px rgba(255, 255, 255, 0.5);
`;

snowContainer.appendChild(snowflake);

return {
    element: snowflake,
    x: startX,
    y: -20,
    speed: fallSpeed,
    sway: sway,
    size: size
};
}

// Create initial snowflakes
for (let i = 0; i < snowflakeCount; i++) {
    const flake = createSnowflake();
    flake.y = Math.random() * window.innerHeight; // Start at random heights
    flake.element.style.top = flake.y + 'px';
    snowflakes.push(flake);
}

function animateSnow() {
    snowflakes.forEach(flake => {
        // Move down
        flake.y += flake.speed;

        // Add slight horizontal sway
        flake.x += Math.sin(flake.y * 0.01) * flake.sway;

        // Reset if off screen
        if (flake.y > window.innerHeight) {
            flake.y = -20;
            flake.x = Math.random() * window.innerWidth;
        }

        // Keep within horizontal bounds
        if (flake.x < 0) flake.x = window.innerWidth;
        if (flake.x > window.innerWidth) flake.x = 0;

        // Update position
        flake.element.style.top = flake.y + 'px';
        flake.element.style.left = flake.x + 'px';
    });

    requestAnimationFrame(animateSnow);
}

// Handle window resize
window.addEventListener('resize', function() {
    snowflakes.forEach(flake => {
        if (flake.x > window.innerWidth) {
            flake.x = window.innerWidth;
        }
    });
});

animateSnow();
});


// ============================================
// Script block 6
// ============================================

// Parallax effect for background
document.addEventListener('DOMContentLoaded', function() {
    let ticking = false;

    function updateParallax() {
        const scrolled = window.pageYOffset || document.documentElement.scrollTop;
        // Move background at 9% of scroll speed for slower parallax effect
        const parallaxSpeed = 0.09;
        const yPos = -(scrolled * parallaxSpeed);

        // Apply transform directly via style element
        let style = document.getElementById('parallax-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'parallax-style';
            document.head.appendChild(style);
        }
        style.textContent = `body::before { transform: translateY(${yPos}px); }`;

    ticking = false;
}

function requestTick() {
    if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
    }
}

window.addEventListener('scroll', requestTick, { passive: true });
updateParallax(); // Initial call
});


// ============================================
// Script block 7
// ============================================

// Arts Gallery - Chaotic positioning
document.addEventListener('DOMContentLoaded', function() {
    const artFrames = document.querySelectorAll('.art-frame');
    if (artFrames.length === 0) return;

    // More chaotic rotations and positions for disorganized gallery
    artFrames.forEach((frame, index) => {
        // Random rotation between -10.5 and +10.5 degrees (30% less than -15 to +15)
        const rotation = (Math.random() * 21) - 10.5;

        // Random slight position offset for more chaos (also 30% less)
        const offsetX = (Math.random() * 28) - 14; // -14px to +14px (30% less)
        const offsetY = (Math.random() * 28) - 14; // -14px to +14px (30% less)

        // Apply random rotation and position
        frame.style.transform = `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY}px)`;
    frame.style.margin = '0';
});

// Make art frames clickable for product detail
artFrames.forEach(frame => {
    frame.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            return;
        }

        const name = this.getAttribute('data-name');
        const price = this.getAttribute('data-price');
        const image = this.getAttribute('data-image');
        const short = this.getAttribute('data-short');
        const description = this.getAttribute('data-description');

        if (name && price && image) {
            // Find the openProductDetail function from the product detail modal script
            const productDetailScript = document.querySelector('script');
            // Try to call it if it exists in global scope
            if (window.openProductDetail) {
                window.openProductDetail(name, price, image, short, description);
            } else {
        // Fallback: trigger click on the button to add to cart
        const button = this.querySelector('.add-to-cart');
        if (button) button.click();
    }
}
});
});
});


// ============================================
// Script block 8
// ============================================

// Coffee Products Management System
(function() {
        // Default coffee products (used on first load) - simplified for backward compatibility
        const defaultCoffeeProducts = [
            {
                name: "BeBeRrY CoFfEe #1",
                description: "Premium specialty coffee",
                price: 480,
                image: "product_media/coffee_beans/beberry_1.png",
                roastery: "BeBerry Coffee",
                origin: "Honduras",
                region: "El Paraiso",
                variety: "Yellow Catuai",
                roastType: "Espresso Roast",
                process: "Natural",
                flavour: "Milk chocolate, Cashews",
                roastLevel: "Light to Medium",
                brewing: "Espresso",
                packageSize: "250g",
                aboutCoffee: "To find the origin of this festive lot, we travel to the Colombian region of Risaralda, where the Finca Milan farm is located. The local farming team is dedicated to growing the Caturra variety at an altitude of around 1,400 meters above sea level, where coffee trees thrive in an ideal climate. Finca Milan is known for its emphasis on innovative processing and deep respect for nature and the soil, which produces beans with a unique character. The processing method for this festive coffee is truly special. Panettone is the result of a precise co-fermentation process, in which freshly harvested coffee cherries were fermented together with orange and cardamom. This approach allows the beans to absorb delicate fruity and spicy tones, which later blossom in the cup. The coffee was then processed using the honey method – that is, hulled, but with part of the pulp left on during drying. This helped to emphasize its natural sweetness and smoothness. The result is a richly layered flavor profile that combines joy, warmth, and elegance – exactly what you expect from a festive coffee. Altitude: 1,400 meters above sea level Processing station: Finca Milan",
                aboutRoastery: "BeBerry Coffee is Czech roastery founded by Thomas Laca, known in the coffee world as Q Grader, a course lecturer, barista and coffee taster. Thomas became interested in specialty coffee while studying at the University of Economics in Prague. He gained most of his experience in the Polish roastery, where he worked under the guidance of international jurors and Q Grader, and after returning to Prague as a QC manager of green and roasted coffee in the roastery. Now he has decided to use all his experience and knowledge and establish his own roastery. Thomas and the team select only the best coffee beans for you and their goal is to introduce you to the coffee as it really is - pleasantly fruity. In BeBerry Coffee, Tom's girlfriend Karin is also the biggest support, who has just become the recent Slovak Champion in Cup Tasting 2021.",
                altitude: "1,400 meters above sea level",
                processingStation: "Finca Milan"
            },
            {
                name: "BeBeRrY CoFfEe #2",
                description: "Premium specialty coffee",
                price: 480,
                image: "product_media/coffee_beans/beberry_2.png",
                roastery: "BeBerry Coffee",
                origin: "Honduras",
                region: "El Paraiso",
                variety: "Yellow Catuai",
                roastType: "Espresso Roast",
                process: "Natural",
                flavour: "Milk chocolate, Cashews",
                roastLevel: "Light to Medium",
                brewing: "Espresso",
                packageSize: "250g",
                aboutCoffee: "To find the origin of this festive lot, we travel to the Colombian region of Risaralda, where the Finca Milan farm is located. The local farming team is dedicated to growing the Caturra variety at an altitude of around 1,400 meters above sea level, where coffee trees thrive in an ideal climate. Finca Milan is known for its emphasis on innovative processing and deep respect for nature and the soil, which produces beans with a unique character. The processing method for this festive coffee is truly special. Panettone is the result of a precise co-fermentation process, in which freshly harvested coffee cherries were fermented together with orange and cardamom. This approach allows the beans to absorb delicate fruity and spicy tones, which later blossom in the cup. The coffee was then processed using the honey method – that is, hulled, but with part of the pulp left on during drying. This helped to emphasize its natural sweetness and smoothness. The result is a richly layered flavor profile that combines joy, warmth, and elegance – exactly what you expect from a festive coffee. Altitude: 1,400 meters above sea level Processing station: Finca Milan",
                aboutRoastery: "BeBerry Coffee is Czech roastery founded by Thomas Laca, known in the coffee world as Q Grader, a course lecturer, barista and coffee taster. Thomas became interested in specialty coffee while studying at the University of Economics in Prague. He gained most of his experience in the Polish roastery, where he worked under the guidance of international jurors and Q Grader, and after returning to Prague as a QC manager of green and roasted coffee in the roastery. Now he has decided to use all his experience and knowledge and establish his own roastery. Thomas and the team select only the best coffee beans for you and their goal is to introduce you to the coffee as it really is - pleasantly fruity. In BeBerry Coffee, Tom's girlfriend Karin is also the biggest support, who has just become the recent Slovak Champion in Cup Tasting 2021.",
                altitude: "1,400 meters above sea level",
                processingStation: "Finca Milan"
            },
            {
                name: "BeBeRrY CoFfEe #3",
                description: "Premium specialty coffee",
                price: 480,
                image: "product_media/coffee_beans/beberry_3.jpg",
                roastery: "BeBerry Coffee",
                origin: "Honduras",
                region: "El Paraiso",
                variety: "Yellow Catuai",
                roastType: "Espresso Roast",
                process: "Natural",
                flavour: "Milk chocolate, Cashews",
                roastLevel: "Light to Medium",
                brewing: "Espresso",
                packageSize: "250g",
                aboutCoffee: "To find the origin of this festive lot, we travel to the Colombian region of Risaralda, where the Finca Milan farm is located. The local farming team is dedicated to growing the Caturra variety at an altitude of around 1,400 meters above sea level, where coffee trees thrive in an ideal climate. Finca Milan is known for its emphasis on innovative processing and deep respect for nature and the soil, which produces beans with a unique character. The processing method for this festive coffee is truly special. Panettone is the result of a precise co-fermentation process, in which freshly harvested coffee cherries were fermented together with orange and cardamom. This approach allows the beans to absorb delicate fruity and spicy tones, which later blossom in the cup. The coffee was then processed using the honey method – that is, hulled, but with part of the pulp left on during drying. This helped to emphasize its natural sweetness and smoothness. The result is a richly layered flavor profile that combines joy, warmth, and elegance – exactly what you expect from a festive coffee. Altitude: 1,400 meters above sea level Processing station: Finca Milan",
                aboutRoastery: "BeBerry Coffee is Czech roastery founded by Thomas Laca, known in the coffee world as Q Grader, a course lecturer, barista and coffee taster. Thomas became interested in specialty coffee while studying at the University of Economics in Prague. He gained most of his experience in the Polish roastery, where he worked under the guidance of international jurors and Q Grader, and after returning to Prague as a QC manager of green and roasted coffee in the roastery. Now he has decided to use all his experience and knowledge and establish his own roastery. Thomas and the team select only the best coffee beans for you and their goal is to introduce you to the coffee as it really is - pleasantly fruity. In BeBerry Coffee, Tom's girlfriend Karin is also the biggest support, who has just become the recent Slovak Champion in Cup Tasting 2021.",
                altitude: "1,400 meters above sea level",
                processingStation: "Finca Milan"
            },
            {
                name: "BeBeRrY SpEcIaL",
                description: "Premium specialty coffee",
                price: 520,
                image: "product_media/coffee_beans/beberry_special.png",
                roastery: "BeBerry Coffee",
                origin: "Honduras",
                region: "El Paraiso",
                variety: "Yellow Catuai",
                roastType: "Espresso Roast",
                process: "Natural",
                flavour: "Milk chocolate, Cashews",
                roastLevel: "Light to Medium",
                brewing: "Espresso",
                packageSize: "250g",
                aboutCoffee: "To find the origin of this festive lot, we travel to the Colombian region of Risaralda, where the Finca Milan farm is located. The local farming team is dedicated to growing the Caturra variety at an altitude of around 1,400 meters above sea level, where coffee trees thrive in an ideal climate. Finca Milan is known for its emphasis on innovative processing and deep respect for nature and the soil, which produces beans with a unique character. The processing method for this festive coffee is truly special. Panettone is the result of a precise co-fermentation process, in which freshly harvested coffee cherries were fermented together with orange and cardamom. This approach allows the beans to absorb delicate fruity and spicy tones, which later blossom in the cup. The coffee was then processed using the honey method – that is, hulled, but with part of the pulp left on during drying. This helped to emphasize its natural sweetness and smoothness. The result is a richly layered flavor profile that combines joy, warmth, and elegance – exactly what you expect from a festive coffee. Altitude: 1,400 meters above sea level Processing station: Finca Milan",
                aboutRoastery: "BeBerry Coffee is Czech roastery founded by Thomas Laca, known in the coffee world as Q Grader, a course lecturer, barista and coffee taster. Thomas became interested in specialty coffee while studying at the University of Economics in Prague. He gained most of his experience in the Polish roastery, where he worked under the guidance of international jurors and Q Grader, and after returning to Prague as a QC manager of green and roasted coffee in the roastery. Now he has decided to use all his experience and knowledge and establish his own roastery. Thomas and the team select only the best coffee beans for you and their goal is to introduce you to the coffee as it really is - pleasantly fruity. In BeBerry Coffee, Tom's girlfriend Karin is also the biggest support, who has just become the recent Slovak Champion in Cup Tasting 2021.",
                altitude: "1,400 meters above sea level",
                processingStation: "Finca Milan"
            },
            {
                name: "BeBeRrY CoFfEe #4",
                description: "Premium specialty coffee",
                price: 480,
                image: "product_media/coffee_beans/beberry_1.png",
                roastery: "BeBerry Coffee",
                origin: "Honduras",
                region: "El Paraiso",
                variety: "Yellow Catuai",
                roastType: "Espresso Roast",
                process: "Natural",
                flavour: "Milk chocolate, Cashews",
                roastLevel: "Light to Medium",
                brewing: "Espresso",
                packageSize: "250g",
                aboutCoffee: "To find the origin of this festive lot, we travel to the Colombian region of Risaralda, where the Finca Milan farm is located. The local farming team is dedicated to growing the Caturra variety at an altitude of around 1,400 meters above sea level, where coffee trees thrive in an ideal climate. Finca Milan is known for its emphasis on innovative processing and deep respect for nature and the soil, which produces beans with a unique character. The processing method for this festive coffee is truly special. Panettone is the result of a precise co-fermentation process, in which freshly harvested coffee cherries were fermented together with orange and cardamom. This approach allows the beans to absorb delicate fruity and spicy tones, which later blossom in the cup. The coffee was then processed using the honey method – that is, hulled, but with part of the pulp left on during drying. This helped to emphasize its natural sweetness and smoothness. The result is a richly layered flavor profile that combines joy, warmth, and elegance – exactly what you expect from a festive coffee. Altitude: 1,400 meters above sea level Processing station: Finca Milan",
                aboutRoastery: "BeBerry Coffee is Czech roastery founded by Thomas Laca, known in the coffee world as Q Grader, a course lecturer, barista and coffee taster. Thomas became interested in specialty coffee while studying at the University of Economics in Prague. He gained most of his experience in the Polish roastery, where he worked under the guidance of international jurors and Q Grader, and after returning to Prague as a QC manager of green and roasted coffee in the roastery. Now he has decided to use all his experience and knowledge and establish his own roastery. Thomas and the team select only the best coffee beans for you and their goal is to introduce you to the coffee as it really is - pleasantly fruity. In BeBerry Coffee, Tom's girlfriend Karin is also the biggest support, who has just become the recent Slovak Champion in Cup Tasting 2021.",
                altitude: "1,400 meters above sea level",
                processingStation: "Finca Milan"
            }
        ];

        // Load products from localStorage or use defaults
        function loadCoffeeProducts() {
            // Use the same key as the admin panel for consistency
            const stored = localStorage.getItem('tutuProducts_coffee');
            if (stored) {
                return JSON.parse(stored);
            }
            // Initialize with defaults if no products exist
            saveCoffeeProducts(defaultCoffeeProducts);
            return defaultCoffeeProducts;
        }

        // Save products to localStorage
        function saveCoffeeProducts(products) {
            // Use the same key as the admin panel for consistency
            localStorage.setItem('tutuProducts_coffee', JSON.stringify(products));
        }

        // Render coffee products to the page
        async function renderCoffeeProducts() {
            const container = document.getElementById('coffee-products-container');
            if (!container) return;

            try {
                    const products = await loadProducts('coffee');
                container.innerHTML = products.map(product => {
                        // Build card info: Origin + Region (main heading), Roastery, Process, Volume, Price
                        const origin = product.origin || '';
                        const region = product.region || '';
                        const originRegion = [origin, region].filter(Boolean).join(' ') || '';
                    const roastery = product.roastery || '';
                    const process = product.process || '';
                    const volume = product.packageSize || '';
                    const price = product.price || 0;

                    // Calculate price for smallest package size (250g) - default
                    const basePackageSize = product.packageSize || '250g';
                    const baseSize = parseInt(basePackageSize.replace(/[^0-9]/g, '')) || 250;
                const pricePer100g = (price / baseSize) * 100;
                const smallestSize = 250; // Always use 250g as default
                const smallestPrice = (pricePer100g * smallestSize) / 100;

                // Create name with volume suffix (matching detail view format)
                const cartName = `${product.name} (${smallestSize}g)`;

            // Price only (no volume in price tag)
            const priceDisplay = `${price} CZK`;

        // Store all product data in data attributes for modal
        const productData = JSON.stringify(product).replace(/"/g, '&quot;');

    return `
    <div class="product coffee-product"
         data-product-data="${productData}">
    <img src="${product.image ? (product.image.startsWith('http') ? product.image : (product.image.startsWith('/') ? `http://localhost:3000${product.image}` : product.image)) : ''}" alt="${product.name}">
    <div class="coffee-card-info">
        ${originRegion ? `<div class="coffee-main-heading">${originRegion}</div>` : ''}
        ${roastery ? `<div class="coffee-brand">${roastery}</div>` : ''}
        ${process ? `<div class="coffee-process">${process}</div>` : ''}
        ${volume ? `<div class="coffee-package-size">${volume}</div>` : ''}
        <button class="coffee-add-to-cart-btn"
                data-name="${cartName}"
                data-price="${smallestPrice}"
                data-image="${product.image}"
                onclick="event.stopPropagation(); if(typeof window.addToCart === 'function') { window.addToCart('${cartName}', ${smallestPrice}, '${product.image}'); if(typeof window.updateButtonStates === 'function') window.updateButtonStates(); }">+ CaRt</button>
    </div>
</div>
`;
}).join('');

// Re-initialize cart buttons after rendering
if (typeof window.updateButtonStates === 'function') {
    window.updateButtonStates();
}

// Re-initialize product click handlers for coffee products using event delegation
const coffeeContainer = document.getElementById('coffee-products-container');
if (coffeeContainer) {
        // Remove any existing listener and add a fresh one
        const newHandler = function(e) {
            // Find the closest coffee product
            const coffeeProduct = e.target.closest('.coffee-product');
            if (!coffeeProduct) return;

            // Don't open if clicking the add to cart button
            if (e.target.closest('.coffee-add-to-cart-btn')) {
                    return;
                }

                const productDataStr = coffeeProduct.getAttribute('data-product-data');

                if (productDataStr) {
                    try {
                        const productData = JSON.parse(productDataStr.replace(/&quot;/g, '"'));
                        if (window.openCoffeeProductDetail) {
                            window.openCoffeeProductDetail(productData);
                        } else {
                            // Try again after a short delay
                            setTimeout(function() {
                                if (window.openCoffeeProductDetail) {
                                    window.openCoffeeProductDetail(productData);
                                }
                            }, 100);
                        }
                    } catch (err) {
                        console.error('Error parsing product data:', err);
                    }
                }
            };

            // Remove old listener if it exists
            if (coffeeContainer._coffeeClickHandler) {
                coffeeContainer.removeEventListener('click', coffeeContainer._coffeeClickHandler);
            }
            coffeeContainer._coffeeClickHandler = newHandler;
            coffeeContainer.addEventListener('click', newHandler, true);
                } else {
            console.error('Coffee container not found!');
        }

        // Set cursor pointer on all coffee products
        document.querySelectorAll('#coffee-products-container .coffee-product').forEach(product => {
            product.style.cursor = 'pointer';
        });
    } catch (error) {
console.error('Error rendering coffee products:', error);
container.innerHTML = '<p style="text-align:center;color:red;">ErRoR LoAdInG CoFfEe PrOdUcTs. ChEcK CoNsOlE.</p>';
}
}

// Authentication Functionality
const ADMIN_EMAIL = 'barista.ondrej@gmail.com';
let currentUser = null;

// Check if user is authenticated
function isAuthenticated() {
    const authData = localStorage.getItem('adminAuth');
    if (!authData) return false;
    
    try {
        const auth = JSON.parse(authData);
        // Check if auth is still valid (not expired)
        if (auth.expiresAt && new Date() > new Date(auth.expiresAt)) {
            localStorage.removeItem('adminAuth');
            return false;
        }
        return auth.email === ADMIN_EMAIL;
    } catch (e) {
        return false;
    }
}

// Get current user
function getCurrentUser() {
    const authData = localStorage.getItem('adminAuth');
    if (!authData) return null;
    
    try {
        return JSON.parse(authData);
    } catch (e) {
        return null;
    }
}

// Sign in modal elements (initialize after DOM loads)
let signinModal, signinOverlay, signinClose, googleSigninBtn, appleSigninBtn, signinError;

function initSignInElements() {
    signinModal = document.getElementById('signin-modal');
    signinOverlay = document.getElementById('signin-overlay');
    signinClose = document.getElementById('signin-close');
    googleSigninBtn = document.getElementById('google-signin-btn');
    appleSigninBtn = document.getElementById('apple-signin-btn');
    signinError = document.getElementById('signin-error');
    
}

// Open sign-in modal - always works, initializes elements if needed
// Make it globally accessible
window.openSignInModal = function openSignInModal() {
    // Always re-initialize elements to ensure they exist
    let modal = document.getElementById('signin-modal');
    let overlay = document.getElementById('signin-overlay');
    const error = document.getElementById('signin-error');
    
    // If elements don't exist, wait a bit and try again (in case DOM isn't fully loaded)
    if (!modal || !overlay) {
        console.error('Sign-in modal elements not found!');
        return;
    }
    
    // Show modal and overlay
    modal.classList.add('open');
    overlay.classList.add('active');
    
    // Force display in case CSS isn't working
    modal.style.display = 'block';
    modal.style.zIndex = '10001';
    overlay.style.display = 'block';
    overlay.style.zIndex = '10000';
    
    // Clear any previous errors
    if (error) {
        error.style.display = 'none';
        error.textContent = '';
    }
    
    // Ensure buttons are initialized
    initSignInButtons();
};

// Close sign-in modal - always works, make it global
window.closeSignInModal = function closeSignInModal() {
    const modal = document.getElementById('signin-modal');
    const overlay = document.getElementById('signin-overlay');
    
    if (modal) {
        modal.classList.remove('open');
        modal.style.display = 'none';
    }
    if (overlay) {
        overlay.classList.remove('active');
        overlay.style.display = 'none';
    }
    hideEmailForm();
};

// Show error message - always works
function showSignInError(message) {
    const error = document.getElementById('signin-error');
    if (error) {
        error.textContent = message;
        error.style.display = 'block';
    } else {
        console.error('Sign-in error element not found:', message);
        alert(message);
    }
}

// Save authentication
function saveAuth(email, name, picture, sessionToken, expiresAt) {
    const authData = {
        email: email,
        name: name,
        picture: picture,
        sessionToken: sessionToken || null,
        expiresAt: expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    };
    localStorage.setItem('adminAuth', JSON.stringify(authData));
    currentUser = authData;
    
    // Update button visibility after saving auth
    updateAuthButtons();
}

// Sign out
function signOut() {
    localStorage.removeItem('adminAuth');
    currentUser = null;
}

// Google Sign-In
function handleGoogleSignIn() {
    // Initialize Google Sign-In
    if (typeof google === 'undefined' || !google.accounts) {
        showSignInError('Google Sign-In is loading. Please wait a moment and try again.');
        return;
    }

    google.accounts.id.initialize({
        client_id: '', // You'll need to add your Google OAuth client ID here
        callback: handleGoogleCredentialResponse
    });

    google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            // Fallback: show one-tap sign-in button
            google.accounts.id.renderButton(
                document.getElementById('google-signin-btn'),
                { theme: 'outline', size: 'large', width: '100%' }
            );
        }
    });

    // Alternative: Use popup flow
    google.accounts.oauth2.initTokenClient({
        client_id: '', // You'll need to add your Google OAuth client ID here
        scope: 'email profile',
        callback: (response) => {
            if (response.access_token) {
                // Get user info
                fetch('https://www.googleapis.com/oauth2/v2/userinfo?access_token=' + response.access_token)
                    .then(res => res.json())
                    .then(data => {
                        if (data.email === ADMIN_EMAIL) {
                            saveAuth(data.email, data.name, data.picture);
                            closeSignInModal();
                            openAdminPanel();
                        } else {
                            showSignInError('Access denied. Only authorized email can access admin panel.');
                        }
                    })
                    .catch(err => {
                        showSignInError('Error signing in. Please try again.');
                        console.error(err);
                    });
            }
        }
    }).requestAccessToken();
}

function handleGoogleCredentialResponse(response) {
    // Decode JWT token
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const data = JSON.parse(jsonPayload);
    
    if (data.email === ADMIN_EMAIL) {
        saveAuth(data.email, data.name, data.picture);
        closeSignInModal();
        openAdminPanel();
    } else {
        showSignInError('Access denied. Only authorized email can access admin panel.');
    }
}

// Apple Sign-In
function handleAppleSignIn() {
    if (typeof AppleID === 'undefined') {
        showSignInError('Apple Sign-In is not available. Please use Google Sign-In instead.');
        return;
    }

    AppleID.auth.init({
        clientId: '', // You'll need to add your Apple Service ID here
        scope: 'name email',
        redirectURI: window.location.origin,
        usePopup: true
    });

    AppleID.auth.signIn({
        requestedScopes: ['email', 'name']
    }).then((response) => {
        if (response.user && response.user.email === ADMIN_EMAIL) {
            saveAuth(response.user.email, response.user.name || 'Apple User', '');
            closeSignInModal();
            openAdminPanel();
        } else {
            showSignInError('Access denied. Only authorized email can access admin panel.');
        }
    }).catch((error) => {
        showSignInError('Error signing in with Apple. Please try again.');
        console.error(error);
    });
}

// Initialize Google Sign-In - simple, always works
function initGoogleSignIn() {
    const googleBtn = document.getElementById('google-signin-btn');
    if (!googleBtn) return;
    
    // Always use email form for simplicity - no external dependencies
    googleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        showEmailForm('Google');
    });
}

// Handle Google credential response
function handleGoogleCredentialResponse(response) {
    // Send credential to server for verification
    fetch('/api/auth/verify-google', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ credential: response.credential })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            saveAuth(data.email, data.name, data.picture, data.sessionToken, data.expiresAt);
            closeSignInModal();
            openAdminPanel();
        } else {
            showSignInError(data.error || 'Access denied. Only authorized email can access admin panel.');
        }
    })
    .catch(error => {
        console.error('Error verifying Google sign-in:', error);
        showSignInError('Error signing in. Please try again.');
    });
}

// Initialize Apple Sign-In - simple, always works
function initAppleSignIn() {
    const appleBtn = document.getElementById('apple-signin-btn');
    if (!appleBtn) return;
    
    // Always use email form for simplicity - no external dependencies
    appleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        showEmailForm('Apple');
    });
}

// Show email input form - always works
function showEmailForm(provider) {
    const emailForm = document.getElementById('email-signin-form');
    const signinButtons = document.getElementById('signin-buttons');
    const signinBody = document.getElementById('signin-body');
    
    if (!emailForm || !signinButtons || !signinBody) {
        console.error('Email form elements not found');
        return;
    }
    
    // Hide buttons and OR divider
    signinButtons.style.display = 'none';
    const orDiv = signinBody.querySelector('div[style*="text-align:center"]');
    if (orDiv) orDiv.style.display = 'none';
    
    // Show email form
    emailForm.style.display = 'block';
    
    const emailInput = document.getElementById('email-input');
    if (emailInput) {
        setTimeout(() => emailInput.focus(), 100);
        emailInput.value = '';
    }
}

// Hide email form and show buttons - always works
function hideEmailForm() {
    const emailForm = document.getElementById('email-signin-form');
    const signinButtons = document.getElementById('signin-buttons');
    const signinBody = document.getElementById('signin-body');
    
    if (!emailForm || !signinButtons || !signinBody) return;
    
    emailForm.style.display = 'none';
    signinButtons.style.display = 'flex';
    const orDiv = signinBody.querySelector('div[style*="text-align:center"]');
    if (orDiv) orDiv.style.display = 'block';
}

// Handle email sign-in submit - always works, prevents duplicate listeners
function initEmailSignIn() {
    const emailSubmit = document.getElementById('email-signin-submit');
    const emailInput = document.getElementById('email-input');
    
    if (emailSubmit && !emailSubmit.hasAttribute('data-listener-added')) {
        emailSubmit.setAttribute('data-listener-added', 'true');
        emailSubmit.addEventListener('click', function(e) {
            e.preventDefault();
            handleEmailSignIn();
        });
    }
    
    if (emailInput && !emailInput.hasAttribute('data-listener-added')) {
        emailInput.setAttribute('data-listener-added', 'true');
        emailInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleEmailSignIn();
            }
        });
    }
}

// Handle email sign-in (fallback method)
function handleEmailSignIn() {
    const emailInput = document.getElementById('email-input');
    if (!emailInput) return;
    
    const email = emailInput.value.trim().toLowerCase();
    
    if (!email) {
        showSignInError('Please enter your email address.');
        return;
    }
    
    // Verify with server
    fetch('/api/auth/verify-apple', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: email, name: 'Admin User' })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            saveAuth(data.email, data.name, data.picture, data.sessionToken, data.expiresAt);
            closeSignInModal();
            hideEmailForm();
            openAdminPanel();
        } else {
            showSignInError(data.error || 'Access denied. Only authorized email can access admin panel.');
        }
    })
    .catch(error => {
        console.error('Error verifying email sign-in:', error);
        // Fallback: check locally if server is not available
        if (email === ADMIN_EMAIL.toLowerCase()) {
            saveAuth(email, 'Admin User', '', null, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString());
            closeSignInModal();
            hideEmailForm();
            openAdminPanel();
        } else {
            showSignInError('Access denied. Only authorized email can access admin panel.');
        }
    });
}

// Initialize sign-in buttons (called when needed, not dependent on DOM ready)
function initSignInButtons() {
    // Initialize close button
    const closeBtn = document.getElementById('signin-close');
    if (closeBtn && !closeBtn.hasAttribute('data-listener-added')) {
        closeBtn.setAttribute('data-listener-added', 'true');
        closeBtn.addEventListener('click', closeSignInModal);
    }

    // Initialize overlay click
    const overlay = document.getElementById('signin-overlay');
    if (overlay && !overlay.hasAttribute('data-listener-added')) {
        overlay.setAttribute('data-listener-added', 'true');
        overlay.addEventListener('click', closeSignInModal);
    }

    // Initialize sign-in buttons (only once)
    const googleBtn = document.getElementById('google-signin-btn');
    const appleBtn = document.getElementById('apple-signin-btn');
    
    if (googleBtn && !googleBtn.hasAttribute('data-listener-added')) {
        googleBtn.setAttribute('data-listener-added', 'true');
        initGoogleSignIn();
    }
    
    if (appleBtn && !appleBtn.hasAttribute('data-listener-added')) {
        appleBtn.setAttribute('data-listener-added', 'true');
        initAppleSignIn();
    }
    
    initEmailSignIn();
}

// Initialize sign-in modal and buttons when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        initSignInElements();
        initSignInButtons();
    });
} else {
    initSignInElements();
    initSignInButtons();
}

// Initialize authentication state on page load
document.addEventListener('DOMContentLoaded', function() {
    currentUser = getCurrentUser();
    if (currentUser && !isAuthenticated()) {
        // Auth expired, clear it
        signOut();
    }
});

// Admin Panel Functionality
const adminPanel = document.getElementById('admin-panel');
const adminOverlay = document.getElementById('admin-overlay');
const adminToggle = document.getElementById('admin-toggle');
const adminClose = document.getElementById('admin-close');
const adminForm = document.getElementById('admin-product-form');
const adminProductsContainer = document.getElementById('admin-products-container');
const adminCancelEdit = document.getElementById('admin-cancel-edit');
const adminFormTitle = document.getElementById('admin-form-title');
const adminProductsTitle = document.getElementById('admin-products-title');

// Current category and editing state
let currentCategory = 'coffee';
let editingIndex = null;

// Category selector functionality - only attach if buttons exist and not already attached
function initCategoryButtons() {
    const buttons = document.querySelectorAll('.admin-category-btn');
    
    if (buttons.length === 0) {
        return;
    }
    
    buttons.forEach((btn) => {
        // Get category before cloning
        const category = btn.getAttribute('data-category');
        
        // Remove existing listeners by cloning (preserve all attributes)
        const newBtn = btn.cloneNode(true);
        
        // Ensure the button has the category attribute
        if (!newBtn.getAttribute('data-category')) {
            newBtn.setAttribute('data-category', category);
        }
        
        // Replace the old button
        btn.parentNode.replaceChild(newBtn, btn);
        
        // Add click listener
        const clickHandler = function(e) {
            e.preventDefault();
            e.stopPropagation();
            const btnCategory = this.getAttribute('data-category');
            
            if (typeof window.switchCategory === 'function') {
                window.switchCategory(btnCategory);
            } else {
                alert('switchCategory function not loaded. Please refresh the page.');
            }
            return false;
        };
        
        // Add event listener
        newBtn.addEventListener('click', clickHandler, true);
        newBtn.addEventListener('click', clickHandler, false);
        
        // Also set onclick as backup
        newBtn.onclick = clickHandler;
        
        // Add pointer cursor
        newBtn.style.cursor = 'pointer';
    });
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCategoryButtons);
} else {
    initCategoryButtons();
}

// Also make it available globally for admin.html to call
window.initCategoryButtons = initCategoryButtons;

// Switch category - make it global
window.switchCategory = function switchCategory(category) {
    currentCategory = category;

    // Update active button
    const buttons = document.querySelectorAll('.admin-category-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === category) {
            btn.classList.add('active');
        }
    });

    // Show/hide category-specific fields and disable/enable inputs
    const categoryFields = document.querySelectorAll('.admin-category-fields');
    categoryFields.forEach(field => {
        const fieldCategory = field.getAttribute('data-category');
        const isActive = fieldCategory === category;
        field.classList.remove('active');
        if (isActive) {
            field.classList.add('active');
            // Enable all inputs in active category
            const inputs = field.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.disabled = false;
                input.removeAttribute('required');
                // Re-add required to artist-name if music category
                if (category === 'music' && input.id === 'admin-artist-name') {
                    input.setAttribute('required', 'required');
                }
            });
        } else {
            // Disable all inputs in inactive categories to prevent validation
            field.querySelectorAll('input, textarea, select').forEach(input => {
                input.disabled = true;
                input.removeAttribute('required');
            });
        }
    });

    // Update titles
    const adminFormTitle = document.getElementById('admin-form-title');
    if (adminFormTitle) {
        adminFormTitle.textContent = `➕ AdD nEw ${category.toUpperCase()} PrOdUcT`;
    }
    const adminProductsTitle = document.getElementById('admin-products-title');
    if (adminProductsTitle) {
        adminProductsTitle.textContent = `📋 ExIsTiNg ${category.toUpperCase()} PrOdUcTs`;
    }

// Reset form
if (adminForm) adminForm.reset();
editingIndex = null;
window._editingProduct = null; // Clear stored product reference
const submitBtn = document.getElementById('admin-submit');
if (submitBtn) submitBtn.textContent = 'AdD PrOdUcT';
if (adminCancelEdit) adminCancelEdit.style.display = 'none';
const imagePreview = document.getElementById('admin-image-preview');
if (imagePreview) imagePreview.style.display = 'none';

// Render products for this category
renderAdminProductsList();
};

// Open admin panel
function openAdminPanel() {
    console.log('openAdminPanel called');
    const panel = document.getElementById('admin-panel');
    const overlay = document.getElementById('admin-overlay');
    
    if (!panel || !overlay) {
        console.error('Admin panel elements not found');
        return;
    }
    
    // Remove all forced hiding styles
    panel.style.removeProperty('display');
    panel.style.removeProperty('visibility');
    panel.style.removeProperty('opacity');
    overlay.style.removeProperty('display');
    overlay.style.removeProperty('visibility');
    overlay.style.removeProperty('opacity');
    overlay.style.removeProperty('pointer-events');
    
    // Show panel and overlay
    panel.classList.add('open');
    overlay.classList.add('active');
    
    // Initialize category
    if (typeof switchCategory === 'function') {
        switchCategory('coffee');
    }
    
    console.log('Admin panel opened');
}

// Open admin panel for testing (bypasses authentication) - make it global
window.openAdminPanelTest = function() {
    console.log('Opening admin panel (test mode - no auth required)');
    const panel = document.getElementById('admin-panel');
    const overlay = document.getElementById('admin-overlay');
    
    if (!panel || !overlay) {
        alert('Admin panel elements not found!');
        return;
    }
    
    // Show admin panel
    panel.classList.add('open');
    overlay.classList.add('active');
    panel.style.display = 'block';
    panel.style.zIndex = '10001';
    overlay.style.display = 'block';
    overlay.style.zIndex = '10000';
    
    // Initialize category if function exists
    if (typeof switchCategory === 'function') {
        switchCategory('coffee');
    }
    
    console.log('Admin panel opened in test mode');
};

// Close admin panel - make it global and ensure it works
window.closeAdminPanel = function closeAdminPanel() {
    console.log('closeAdminPanel called from script.js');
    const panel = document.getElementById('admin-panel');
    const overlay = document.getElementById('admin-overlay');
    
    if (panel) {
        panel.classList.remove('open');
        // Don't use !important, just remove the class and let CSS handle it
        panel.style.display = 'none';
    }
    if (overlay) {
        overlay.classList.remove('active');
        // Don't use !important, just remove the class and let CSS handle it
        overlay.style.display = 'none';
    }
    
    // Reset form state
    editingIndex = null;
    window._editingProduct = null; // Clear stored product reference
    if (adminForm) adminForm.reset();
    const submitBtn = document.getElementById('admin-submit');
    if (submitBtn) submitBtn.textContent = 'AdD PrOdUcT';
    const cancelEdit = document.getElementById('admin-cancel-edit');
    if (cancelEdit) cancelEdit.style.display = 'none';
    const imagePreview = document.getElementById('admin-image-preview');
    if (imagePreview) imagePreview.style.display = 'none';
    
    console.log('Admin panel closed successfully', {
        panelHidden: panel ? panel.style.display : 'no panel',
        overlayHidden: overlay ? overlay.style.display : 'no overlay'
    });
};

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Generic product management functions - Now using Backend API
async function loadProducts(category) {
    try {
            const response = await fetch(`${API_BASE_URL}/products/${category}`);
    if (!response.ok) {
            // If 404, return empty array (no products yet)
            if (response.status === 404) {
                return [];
        }
        throw new Error(`HTTP error! status: ${response.status}`);
}
    const products = await response.json();
return products || [];
} catch (error) {
    // Network errors or other issues - try localStorage fallback
console.warn(`API request failed for ${category}, trying localStorage fallback:`, error.message);
    const stored = localStorage.getItem(`tutuProducts_${category}`);
if (stored) {
        console.warn('Using localStorage fallback');
        return JSON.parse(stored);
}
return [];
}
}

async function saveProducts(category, products) {
    // This function is kept for compatibility but won't be used directly
    // Products are saved via create/update API endpoints
    console.warn('saveProducts called directly - use create/update endpoints instead');
    return products;
}

async function createProduct(category, productData) {
    try {
            const response = await fetch(`${API_BASE_URL}/products/${category}`, {
        method: 'POST',
        headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
    });

    if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            let errorData;
            try {
                    errorData = JSON.parse(errorText);
                } catch (e) {
                errorData = { error: errorText || 'Failed to create product' };
        }
        throw new Error(errorData.error || 'Failed to create product');
}
    const result = await response.json();
console.log('Product created successfully:', result);
return result;
} catch (error) {
console.error('Error creating product:', error);
throw error;
}
}

async function updateProduct(category, productId, productData) {
    try {
            const response = await fetch(`${API_BASE_URL}/products/${category}/${productId}`, {
        method: 'PUT',
        headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
    });
    if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update product');
    }
    return await response.json();
} catch (error) {
console.error('Error updating product:', error);
throw error;
}
}

async function deleteProduct(category, productId) {
    try {
            const response = await fetch(`${API_BASE_URL}/products/${category}/${productId}`, {
        method: 'DELETE'
});
if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete product');
}
return await response.json();
} catch (error) {
console.error('Error deleting product:', error);
throw error;
}
}

async function uploadFile(file, type) {
    try {
            const formData = new FormData();
        formData.append(type === 'audio' ? 'audio' : 'image', file);

            const response = await fetch(`${API_BASE_URL}/upload/${type}`, {
        method: 'POST',
        body: formData
});

if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload file');
}

    const result = await response.json();
    // Convert relative URL to absolute if needed
if (result.url && !result.url.startsWith('http')) {
        result.url = `http://localhost:3000${result.url}`;
}
return result;
} catch (error) {
console.error('Error uploading file:', error);
throw error;
}
}

// Render admin products list
async function renderAdminProductsList() {
    if (!adminProductsContainer) return;

    try {
            const products = await loadProducts(currentCategory);
        if (products.length === 0) {
                adminProductsContainer.innerHTML = '<p style="color:#666;font-style:italic;">No products yet. Add your first product!</p>';
                return;
        }

        adminProductsContainer.innerHTML = products.map((product, index) => `
        <div class="admin-product-item">
                ${product.image ? `<img src="${product.image.startsWith('http') ? product.image : `http://localhost:3000${product.image}`}" alt="${product.name || product.trackTitle}">` : ''}
        <div class="admin-product-info">
                <h4>${product.trackTitle || product.name}</h4>
            ${currentCategory === 'music' && product.artistName ? `<p style="font-weight:bold;margin-top:3px;">${product.artistName}${product.featuredArtists ? ' feat. ' + product.featuredArtists : ''}</p>` : ''}
            <p>${product.description || product.trackDescription || ''}</p>
            <b>${product.price || '0'} CZK</b>
            ${currentCategory === 'coffee' && product.roastery ? `<p style="font-size:0.8em;color:#666;">${product.roastery}</p>` : ''}
            ${currentCategory === 'music' && product.genre ? `<p style="font-size:0.8em;color:#666;">${product.genre}${product.subgenre ? ' / ' + product.subgenre : ''}</p>` : ''}
            ${currentCategory === 'music' && product.youtubeId ? `<p style="font-size:0.8em;color:#666;">YouTube: ${product.youtubeId}</p>` : ''}
            ${currentCategory === 'music' && product.audioFile ? `<p style="font-size:0.8em;color:#666;">📁 Uploaded Audio</p>` : ''}
    </div>
    <div class="admin-product-actions">
            <button class="admin-edit-btn" onclick="editProduct(${product.id || index})">EdIt</button>
            <button class="admin-delete-btn" onclick="deleteProductById(${product.id || index})">DeLeTe</button>
    </div>
</div>
`).join('');
} catch (error) {
console.error('Error rendering admin products:', error);
adminProductsContainer.innerHTML = '<p style="color:red;">ErRoR LoAdInG PrOdUcTs. ChEcK CoNsOlE.</p>';
}
}

// ============================================
// Promo Code Management
// ============================================

const adminPromocodeFormContainer = document.getElementById('admin-promocode-form-container');
const adminPromocodeForm = document.getElementById('admin-promocode-form');
const adminPromocodeAddBtn = document.getElementById('admin-promocode-add-btn');
const adminPromocodeCancel = document.getElementById('admin-promocode-cancel');
const adminPromocodesContainer = document.getElementById('admin-promocodes-container');
let editingPromoCodeId = null;

// Load promo codes
async function loadPromoCodes() {
    try {
        const response = await fetch(`${API_BASE_URL}/promocodes`);
        if (!response.ok) {
            if (response.status === 404) {
                return [];
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error loading promo codes:', error);
        return [];
    }
}

// Render promo codes list
async function renderAdminPromoCodesList() {
    if (!adminPromocodesContainer) return;
    
    try {
        const promoCodes = await loadPromoCodes();
        
        if (promoCodes.length === 0) {
            adminPromocodesContainer.innerHTML = '<p style="color:#666;font-style:italic;">No promo codes yet. Add your first promo code!</p>';
            return;
        }
        
        adminPromocodesContainer.innerHTML = promoCodes.map(promoCode => {
            const discountText = promoCode.discountType === 'percentage' 
                ? `${promoCode.discountValue}%` 
                : `$${promoCode.discountValue}`;
            
            const statusText = promoCode.active ? '✅ AcTiVe' : '❌ InAcTiVe';
            const now = new Date();
            const startDate = promoCode.startDate ? new Date(promoCode.startDate) : null;
            const endDate = promoCode.endDate ? new Date(promoCode.endDate) : null;
            let dateStatus = '';
            if (startDate && now < startDate) {
                dateStatus = '⏳ NoT yEt AcTiVe';
            } else if (endDate && now > endDate) {
                dateStatus = '⏰ ExPiReD';
            }
            
            return `
                <div class="admin-product-item" style="margin-bottom:15px;">
                    <div class="admin-product-info">
                        <h4>${promoCode.code}</h4>
                        <p><b>DiScOuNt:</b> ${discountText}</p>
                        ${promoCode.minPurchase > 0 ? `<p><b>MiN PuRcHaSe:</b> $${promoCode.minPurchase}</p>` : ''}
                        ${promoCode.maxDiscount ? `<p><b>MaX DiScOuNt:</b> $${promoCode.maxDiscount}</p>` : ''}
                        ${promoCode.description ? `<p>${promoCode.description}</p>` : ''}
                        <p><b>StAtUs:</b> ${statusText} ${dateStatus}</p>
                        ${promoCode.usageLimit ? `<p><b>UsAgE:</b> ${promoCode.usageCount || 0} / ${promoCode.usageLimit}</p>` : `<p><b>UsAgE:</b> ${promoCode.usageCount || 0} (UnLiMiTeD)</p>`}
                        ${promoCode.startDate ? `<p><b>StArT:</b> ${new Date(promoCode.startDate).toLocaleString()}</p>` : ''}
                        ${promoCode.endDate ? `<p><b>EnD:</b> ${new Date(promoCode.endDate).toLocaleString()}</p>` : ''}
                    </div>
                    <div class="admin-product-actions">
                        <button class="admin-edit-btn" onclick="editPromoCode(${promoCode.id})">EdIt</button>
                        <button class="admin-delete-btn" onclick="deletePromoCodeById(${promoCode.id})">DeLeTe</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error rendering promo codes:', error);
        adminPromocodesContainer.innerHTML = '<p style="color:red;">ErRoR LoAdInG PrOmO CoDeS. ChEcK CoNsOlE.</p>';
    }
}

// Show promo code form - make it global
window.showPromoCodeForm = function showPromoCodeForm() {
    const formContainer = document.getElementById('admin-promocode-form-container');
    if (formContainer) {
        formContainer.style.display = 'block';
    } else {
        console.error('Promo code form container not found!');
    }
    
    editingPromoCodeId = null;
    const form = document.getElementById('admin-promocode-form');
    if (form) {
        form.reset();
        const activeCheckbox = document.getElementById('admin-promocode-active');
        if (activeCheckbox) activeCheckbox.checked = true;
    }
    const formTitle = document.getElementById('admin-promocode-form-title');
    if (formTitle) {
        formTitle.textContent = '➕ AdD nEw PrOmO CoDe';
    }
    const submitBtn = document.getElementById('admin-promocode-submit');
    if (submitBtn) {
        submitBtn.textContent = 'SaVe PrOmO CoDe';
    }
};

// Hide promo code form
function hidePromoCodeForm() {
    if (adminPromocodeFormContainer) {
        adminPromocodeFormContainer.style.display = 'none';
    }
    editingPromoCodeId = null;
    if (adminPromocodeForm) {
        adminPromocodeForm.reset();
    }
}

// Edit promo code
async function editPromoCode(id) {
    try {
        const promoCodes = await loadPromoCodes();
        const promoCode = promoCodes.find(p => p.id === id);
        
        if (!promoCode) {
            alert('PrOmO CoDe NoT fOuNd!');
            return;
        }
        
        editingPromoCodeId = id;
        showPromoCodeForm();
        
        // Fill form
        document.getElementById('admin-promocode-code').value = promoCode.code;
        document.getElementById('admin-promocode-discount-type').value = promoCode.discountType;
        document.getElementById('admin-promocode-discount-value').value = promoCode.discountValue;
        document.getElementById('admin-promocode-min-purchase').value = promoCode.minPurchase || '';
        document.getElementById('admin-promocode-max-discount').value = promoCode.maxDiscount || '';
        document.getElementById('admin-promocode-start-date').value = promoCode.startDate ? new Date(promoCode.startDate).toISOString().slice(0, 16) : '';
        document.getElementById('admin-promocode-end-date').value = promoCode.endDate ? new Date(promoCode.endDate).toISOString().slice(0, 16) : '';
        document.getElementById('admin-promocode-usage-limit').value = promoCode.usageLimit || '';
        document.getElementById('admin-promocode-description').value = promoCode.description || '';
        document.getElementById('admin-promocode-active').checked = promoCode.active !== false;
        
        const formTitle = document.getElementById('admin-promocode-form-title');
        if (formTitle) {
            formTitle.textContent = `✏️ EdIt PrOmO CoDe: ${promoCode.code}`;
        }
        const submitBtn = document.getElementById('admin-promocode-submit');
        if (submitBtn) {
            submitBtn.textContent = 'UpDaTe PrOmO CoDe';
        }
    } catch (error) {
        console.error('Error loading promo code for edit:', error);
        alert('ErRoR LoAdInG PrOmO CoDe!');
    }
}

// Delete promo code
async function deletePromoCodeById(id) {
    if (!confirm('R u SuRe U wAnT 2 DeLeTe ThIs PrOmO CoDe?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/promocodes/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete promo code');
        }
        
        await renderAdminPromoCodesList();
    } catch (error) {
        console.error('Error deleting promo code:', error);
        alert('ErRoR DeLeTiNg PrOmO CoDe: ' + error.message);
    }
}

// Event listeners for promo code management
if (adminPromocodeAddBtn) {
    adminPromocodeAddBtn.addEventListener('click', showPromoCodeForm);
}

if (adminPromocodeCancel) {
    adminPromocodeCancel.addEventListener('click', hidePromoCodeForm);
}

if (adminPromocodeForm) {
    adminPromocodeForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const code = document.getElementById('admin-promocode-code').value.trim().toUpperCase();
        const discountType = document.getElementById('admin-promocode-discount-type').value;
        const discountValue = parseFloat(document.getElementById('admin-promocode-discount-value').value);
        const minPurchase = parseFloat(document.getElementById('admin-promocode-min-purchase').value) || 0;
        const maxDiscount = parseFloat(document.getElementById('admin-promocode-max-discount').value) || null;
        const startDate = document.getElementById('admin-promocode-start-date').value || null;
        const endDate = document.getElementById('admin-promocode-end-date').value || null;
        const usageLimit = parseInt(document.getElementById('admin-promocode-usage-limit').value) || null;
        const description = document.getElementById('admin-promocode-description').value.trim();
        const active = document.getElementById('admin-promocode-active').checked;
        
        // Convert datetime-local to ISO string
        const startDateISO = startDate ? new Date(startDate).toISOString() : null;
        const endDateISO = endDate ? new Date(endDate).toISOString() : null;
        
        try {
            if (editingPromoCodeId) {
                // Update existing
                const response = await fetch(`${API_BASE_URL}/promocodes/${editingPromoCodeId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        code,
                        discountType,
                        discountValue,
                        minPurchase,
                        maxDiscount,
                        startDate: startDateISO,
                        endDate: endDateISO,
                        usageLimit,
                        description,
                        active
                    })
                });
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to update promo code');
                }
            } else {
                // Create new
                const response = await fetch(`${API_BASE_URL}/promocodes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        code,
                        discountType,
                        discountValue,
                        minPurchase,
                        maxDiscount,
                        startDate: startDateISO,
                        endDate: endDateISO,
                        usageLimit,
                        description,
                        active
                    })
                });
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to create promo code');
                }
            }
            
            hidePromoCodeForm();
            await renderAdminPromoCodesList();
        } catch (error) {
            console.error('Error saving promo code:', error);
            alert('ErRoR SaViNg PrOmO CoDe: ' + error.message);
        }
    });
}

// Make functions globally accessible
window.editPromoCode = editPromoCode;
window.deletePromoCodeById = deletePromoCodeById;

// Render promo codes when admin panel opens (moved to main event listener below)

// Convert image file to base64
function convertImageToBase64(file, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        callback(e.target.result);
    };
    reader.onerror = function() {
        alert('ErRoR rEaDiNg ImAgE fILe!');
        callback(null);
    };
    reader.readAsDataURL(file);
}

// Convert audio file to base64
function convertAudioToBase64(file, callback) {
    // Check file size (warn if > 2MB, localStorage limit is ~5-10MB total)
    const maxSize = 2 * 1024 * 1024; // 2MB in bytes
    if (file.size > maxSize) {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        if (!confirm(`WaRnInG: AuDiO FiLe Is ${sizeMB}MB (LaRgE)!\n\n` +
                `StOrInG In LoCaL StOrAgE MaY ExCeEd ThE LiMiT.\n\n` +
                `CoNtInUe AnYwAy?\n(ReCoMmEnDeD: UsE YoUtUbE InStEaD)`)) {
            callback(null);
            return;
    }
}

const reader = new FileReader();
reader.onload = function(e) {
    callback(e.target.result);
};
reader.onerror = function() {
    alert('ErRoR rEaDiNg AuDiO fILe!');
    callback(null);
};
reader.readAsDataURL(file);
}

// Handle image file upload preview
const adminImageFile = document.getElementById('admin-image-file');
if (adminImageFile) {
    adminImageFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
    if (file) {
            const preview = document.getElementById('admin-image-preview');
            const previewImg = document.getElementById('admin-preview-img');
            if (preview && previewImg) {
                    convertImageToBase64(file, function(base64) {
                            if (base64) {
                                    previewImg.src = base64;
                                    preview.style.display = 'block';
                                }
                            });
                        }
                }
            });
        }

        // Add or update product
        async function handleProductSubmit(e) {
            e.preventDefault();

            console.log('Form submitted, currentCategory:', currentCategory);

            let name = document.getElementById('admin-name').value.trim();

            // For music, use track title if provided, otherwise use name field
            if (currentCategory === 'music') {
                    const trackTitle = document.getElementById('admin-track-title').value.trim();
                name = trackTitle || name;
            }

            const description = document.getElementById('admin-description').value.trim();
            const price = parseFloat(document.getElementById('admin-price').value);

            if (!name || isNaN(price)) {
                alert('PlEaSe FiLl ReQuIrEd FiElDs (TrAcK TiTlE / NaMe & PrIcE)!');
                return;
            }

            console.log('Validation passed, name:', name, 'price:', price);

            // Get image - either from file upload or URL (optional for some categories)
            const imageFile = document.getElementById('admin-image-file').files[0];
        const imageUrl = document.getElementById('admin-image-url').value.trim();

        // For coffee products, require image unless editing (existing image will be preserved)
        if (currentCategory !== 'music' && !imageFile && !imageUrl) {
                // If editing, check if product already has an image
            if (editingIndex !== null) {
                    try {
                        const products = await loadProducts(currentCategory);
                        const productToCheck = typeof editingIndex === 'number'
                                ? products[editingIndex]
                            : products.find(p => p.id === editingIndex);

                    // If editing and product has existing image, allow submission
                        if (productToCheck && productToCheck.image) {
                            } else {
                alert('PlEaSe UpLoAd An ImAgE oR pRoViDe An ImAgE uRl!');
                return;
                        }
                    } catch (error) {
                    console.error('Error checking existing product:', error);
                    alert('PlEaSe UpLoAd An ImAgE oR pRoViDe An ImAgE uRl!');
                    return;
                }
        } else {
        // Creating new product - image is required
        alert('PlEaSe UpLoAd An ImAgE oR pRoViDe An ImAgE uRl!');
        return;
}
}

// Process files and create product using API
const processProduct = async (finalImageUrl, finalAudioUrl = null) => {
    console.log('processProduct called for category:', currentCategory, 'imageUrl:', !!finalImageUrl, 'audioUrl:', !!finalAudioUrl);

        const productData = {
            name: name,
            description: description || '',
            price: price,
            category: currentCategory
    };

        // Add image if provided (required for coffee)
    if (finalImageUrl) {
            productData.image = finalImageUrl;
    } else if (currentCategory === 'coffee') {
    // Coffee products must have an image - validation should have caught this, but double-check
    console.error('Coffee product missing image! finalImageUrl:', finalImageUrl);
    alert('PlEaSe UpLoAd An ImAgE oR pRoViDe An ImAgE uRl!');
    throw new Error('Image required for coffee products');
}

    // Category-specific fields
if (currentCategory === 'coffee') {
        productData.roastery = document.getElementById('admin-roastery').value.trim() || '';
        productData.origin = document.getElementById('admin-origin').value.trim() || '';
        productData.region = document.getElementById('admin-region').value.trim() || '';
        productData.variety = document.getElementById('admin-variety').value.trim() || '';
        productData.roastType = document.getElementById('admin-roast-type').value.trim() || '';
        productData.process = document.getElementById('admin-process').value.trim() || '';
        productData.flavour = document.getElementById('admin-flavour').value.trim() || '';
        productData.roastLevel = document.getElementById('admin-roast-level').value.trim() || '';
        productData.brewing = document.getElementById('admin-brewing').value.trim() || '';
        productData.packageSize = document.getElementById('admin-package-size').value.trim() || '';
        productData.aboutCoffee = document.getElementById('admin-about-coffee').value.trim() || '';
        productData.aboutRoastery = document.getElementById('admin-about-roastery').value.trim() || '';
        productData.altitude = document.getElementById('admin-altitude').value.trim() || '';
        productData.processingStation = document.getElementById('admin-processing-station').value.trim() || '';
} else if (currentCategory === 'music') {
    const musicSourceRadio = document.querySelector('input[name="music-source"]:checked');
    const musicSource = musicSourceRadio ? musicSourceRadio.value : 'youtube';
    productData.trackTitle = document.getElementById('admin-track-title').value.trim() || name;
    productData.artistName = document.getElementById('admin-artist-name').value.trim() || '';
    productData.featuredArtists = document.getElementById('admin-featured-artists').value.trim() || '';
    productData.releaseDate = document.getElementById('admin-release-date').value || '';
    productData.recordLabel = document.getElementById('admin-record-label').value.trim() || '';
    productData.genre = document.getElementById('admin-genre').value.trim() || '';
    productData.subgenre = document.getElementById('admin-subgenre').value.trim() || '';
    productData.trackDescription = document.getElementById('admin-track-description').value.trim() || '';
    productData.keywords = document.getElementById('admin-keywords').value.trim() || '';
    productData.musicSource = musicSource;

    if (musicSource === 'youtube') {
        const youtubeId = document.getElementById('admin-youtube-id').value.trim();
            productData.youtubeId = youtubeId || null;
            productData.audioFile = null;
            productData.soundcloudUrl = null;
        } else if (musicSource === 'soundcloud') {
    const soundcloudUrl = document.getElementById('admin-soundcloud-url').value.trim();
        productData.soundcloudUrl = soundcloudUrl || null;
        productData.youtubeId = null;
        productData.audioFile = null;
    } else {
    // Set audio file URL
        productData.youtubeId = null;
        productData.soundcloudUrl = null;
        productData.audioFile = finalAudioUrl || null;
    }
}


try {
        let savedProduct;
    if (editingIndex !== null) {
            // Update existing product - need to get product ID
            const products = await loadProducts(currentCategory);

            // Try to find product by ID first, then by index
            let productToUpdate = null;

            // First, try to find by ID (string or number match)
                productToUpdate = products.find(p => {
                        if (!p.id) return false;
                        return p.id === editingIndex ||
                               p.id === String(editingIndex) ||
                               String(p.id) === String(editingIndex);
                    });

                // If not found by ID and editingIndex is a number, try as array index
                    if (!productToUpdate && typeof editingIndex === 'number' && editingIndex < products.length) {
                            productToUpdate = products[editingIndex];
                    }

                // Last resort: use stored product reference if available
                    if (!productToUpdate && window._editingProduct) {
                            productToUpdate = window._editingProduct;
                        }

                        if (!productToUpdate) {
                                console.error('Product not found. editingIndex:', editingIndex, 'Products count:', products.length, 'Products:', products);
                                throw new Error('Product not found for update. The product list may have changed. Please try editing again.');
                            }

                            if (!productToUpdate.id) {
                                    console.error('Product found but has no ID. Product:', productToUpdate);
                                    throw new Error('Product ID not found for update. The product may need to be recreated. Product name: ' + (productToUpdate.name || productToUpdate.trackTitle || 'Unknown'));
                                }


                                savedProduct = await updateProduct(currentCategory, productToUpdate.id, productData);
                            alert('PrOdUcT UpDaTeD!');
                    } else {
                    // Create new product
                        savedProduct = await createProduct(currentCategory, productData);
                    alert('PrOdUcT AdDeD!');
            }

                console.log('Product saved successfully:', savedProduct);

                // Refresh category display on frontend
                if (currentCategory === 'coffee') {
                        await renderCoffeeProducts();
                    } else if (currentCategory === 'music') {
                    await renderMusicProducts();
                } else if (currentCategory === 'arts') {
                await renderArtsProducts();
            } else if (currentCategory === 'fashion') {
            await renderFashionProducts();
        } else if (currentCategory === 'crafts') {
        await renderCraftsProducts();
    }

    await renderAdminProductsList();
adminForm.reset();
document.getElementById('admin-image-preview').style.display = 'none';
    document.getElementById('admin-music-preview').style.display = 'none';
    const musicSourceRadios = document.querySelectorAll('input[name="music-source"]');
    if (musicSourceRadios.length > 0) {
            musicSourceRadios[0].checked = true;
        document.getElementById('music-youtube-section').style.display = 'block';
        document.getElementById('music-upload-section').style.display = 'none';
    }
editingIndex = null;
window._editingProduct = null; // Clear stored product reference
document.getElementById('admin-submit').textContent = 'AdD PrOdUcT';
adminCancelEdit.style.display = 'none';
} catch (error) {
    console.error('Error saving product:', error);
    alert('ErRoR SaViNg PrOdUcT: ' + error.message);
}
};

// Handle file uploads via API
try {
        let imageUrlToUse = null;
        let audioUrlToUse = null;

    console.log('Image handling - imageFile:', !!imageFile, 'imageUrl:', imageUrl);

        // If editing and no new image provided, preserve existing image
    if (editingIndex !== null && currentCategory !== 'music' && !imageFile && !imageUrl) {
            const products = await loadProducts(currentCategory);
            const productToCheck = typeof editingIndex === 'number'
                ? products[editingIndex]
            : products.find(p => p.id === editingIndex);

        if (productToCheck && productToCheck.image) {
                imageUrlToUse = productToCheck.image;
                console.log('Preserving existing image:', imageUrlToUse);
            }
    } else {
    // Upload image if file provided
    if (imageFile) {
            console.log('Uploading image file...');
        const imageUploadResult = await uploadFile(imageFile, 'image');
            imageUrlToUse = imageUploadResult.url;
            console.log('Image uploaded:', imageUrlToUse);
        } else if (imageUrl && imageUrl.trim()) {
    // Use provided image URL
        imageUrlToUse = imageUrl.trim();
        console.log('Using image URL:', imageUrlToUse);
    }
}

console.log('Final imageUrlToUse:', imageUrlToUse);

    // Handle music audio file upload if needed
if (currentCategory === 'music') {
        const musicSourceRadio = document.querySelector('input[name="music-source"]:checked');
    if (!musicSourceRadio) {
            alert('PlEaSe SeLeCt A MuSiC SoUrCe (YoUtUbE oR UpLoAd)!');
            return;
        }
        const musicSource = musicSourceRadio.value;
        const musicFile = document.getElementById('admin-music-file').files[0];

    // Check if we're editing and already have an audio file
    if (editingIndex !== null) {
        const products = await loadProducts(currentCategory);
        const productToCheck = typeof editingIndex === 'number'
                ? products[editingIndex]
            : products.find(p => p.id === editingIndex);

        if (productToCheck && productToCheck.audioFile) {
                audioUrlToUse = productToCheck.audioFile;
            }
        }

        if (musicSource === 'upload') {
                if (musicFile) {
                        console.log('Uploading audio file...');
                const audioUploadResult = await uploadFile(musicFile, 'audio');
                        audioUrlToUse = audioUploadResult.url;
                        console.log('Audio uploaded:', audioUrlToUse);
                    } else if (!audioUrlToUse) {
                    console.log('No audio file provided, will save with null');
                }
            }
    }

        // Process product with uploaded URLs
    await processProduct(imageUrlToUse, audioUrlToUse);

} catch (error) {
console.error('Error uploading files:', error);
alert('ErRoR UpLoAdInG FiLeS: ' + error.message);
}
}

// Edit product
window.editProduct = async function(productIdOrIndex) {
    const products = await loadProducts(currentCategory);
    const product = typeof productIdOrIndex === 'number' && productIdOrIndex < products.length
    ? products[productIdOrIndex]
: products.find(p => p.id === productIdOrIndex) || products[productIdOrIndex];

if (!product) {
    alert('PrOdUcT nOt FoUnD!');
    return;
}

// Fill common form fields
// For music, use trackTitle for name field if available
if (currentCategory === 'music' && product.trackTitle) {
    document.getElementById('admin-name').value = product.trackTitle || '';
} else {
document.getElementById('admin-name').value = product.name || '';
}
document.getElementById('admin-description').value = product.description || product.trackDescription || '';
document.getElementById('admin-price').value = product.price || '';

// Handle image - if it's base64, show preview; otherwise use URL field
const preview = document.getElementById('admin-image-preview');
const previewImg = document.getElementById('admin-preview-img');
if (product.image) {
    if (product.image.startsWith('data:image')) {
            // Base64 image
        if (previewImg) previewImg.src = product.image;
        if (preview) preview.style.display = 'block';
        document.getElementById('admin-image-url').value = '';
    } else {
    // URL image
document.getElementById('admin-image-url').value = product.image || '';
    if (preview) preview.style.display = 'none';
}
} else {
document.getElementById('admin-image-url').value = '';
if (preview) preview.style.display = 'none';
}
document.getElementById('admin-image-file').value = ''; // Clear file input

// Fill category-specific fields
if (currentCategory === 'coffee') {
    document.getElementById('admin-roastery').value = product.roastery || '';
    document.getElementById('admin-origin').value = product.origin || '';
    document.getElementById('admin-region').value = product.region || '';
    document.getElementById('admin-variety').value = product.variety || '';
    document.getElementById('admin-roast-type').value = product.roastType || '';
    document.getElementById('admin-process').value = product.process || '';
    document.getElementById('admin-flavour').value = product.flavour || '';
    document.getElementById('admin-roast-level').value = product.roastLevel || '';
    document.getElementById('admin-brewing').value = product.brewing || '';
    document.getElementById('admin-package-size').value = product.packageSize || '';
    document.getElementById('admin-about-coffee').value = product.aboutCoffee || '';
    document.getElementById('admin-about-roastery').value = product.aboutRoastery || '';
    document.getElementById('admin-altitude').value = product.altitude || '';
    document.getElementById('admin-processing-station').value = product.processingStation || '';
} else if (currentCategory === 'music') {
document.getElementById('admin-track-title').value = product.trackTitle || product.name || '';
document.getElementById('admin-artist-name').value = product.artistName || '';
document.getElementById('admin-featured-artists').value = product.featuredArtists || '';
document.getElementById('admin-release-date').value = product.releaseDate || '';
document.getElementById('admin-record-label').value = product.recordLabel || '';
document.getElementById('admin-genre').value = product.genre || '';
document.getElementById('admin-subgenre').value = product.subgenre || '';
document.getElementById('admin-track-description').value = product.trackDescription || '';
document.getElementById('admin-keywords').value = product.keywords || '';

    const musicSource = product.musicSource || 'youtube';
    const musicSourceRadio = document.querySelector(`input[name="music-source"][value="${musicSource}"]`);
if (musicSourceRadio) {
        musicSourceRadio.checked = true;
}

if (musicSource === 'youtube') {
        document.getElementById('admin-youtube-id').value = product.youtubeId || '';
        document.getElementById('music-youtube-section').style.display = 'block';
        document.getElementById('music-soundcloud-section').style.display = 'none';
        document.getElementById('music-upload-section').style.display = 'none';
} else if (musicSource === 'soundcloud') {
    document.getElementById('admin-soundcloud-url').value = product.soundcloudUrl || '';
    document.getElementById('music-youtube-section').style.display = 'none';
    document.getElementById('music-soundcloud-section').style.display = 'block';
    document.getElementById('music-upload-section').style.display = 'none';
} else {
    document.getElementById('admin-youtube-id').value = '';
    document.getElementById('admin-soundcloud-url').value = '';
    document.getElementById('music-youtube-section').style.display = 'none';
    document.getElementById('music-soundcloud-section').style.display = 'none';
    document.getElementById('music-upload-section').style.display = 'block';
    if (product.audioFile) {
        const preview = document.getElementById('admin-music-preview');
        const previewAudio = document.getElementById('admin-preview-audio');
            if (preview && previewAudio) {
                    previewAudio.src = product.audioFile;
                    preview.style.display = 'block';
                }
            }
    }
}

// Store product ID for editing - prefer ID over index
if (product.id) {
    editingIndex = product.id;
} else if (typeof productIdOrIndex === 'number') {
    // If no ID, store the index but also store the product reference
editingIndex = productIdOrIndex;
    // Store product reference as fallback
window._editingProduct = product;
} else {
editingIndex = productIdOrIndex;
}


document.getElementById('admin-submit').textContent = 'UpDaTe PrOdUcT';
adminCancelEdit.style.display = 'inline-block';

// Scroll to form
document.getElementById('admin-form-section').scrollIntoView({ behavior: 'smooth' });
};

// Delete product by ID
window.deleteProductById = async function(productId) {
    if (!confirm('R u SuRe U wAnT 2 DeLeTe ThIs PrOdUcT? 😢')) {
        return;
    }

    try {
        await deleteProduct(currentCategory, productId);

            // Refresh category display on frontend
        if (currentCategory === 'coffee') {
                await renderCoffeeProducts();
        } else if (currentCategory === 'music') {
        await renderMusicProducts();
} else if (currentCategory === 'arts') {
    await renderArtsProducts();
} else if (currentCategory === 'fashion') {
    await renderFashionProducts();
} else if (currentCategory === 'crafts') {
    await renderCraftsProducts();
}

await renderAdminProductsList();
alert('PrOdUcT DeLeTeD!');
} catch (error) {
console.error('Error deleting product:', error);
alert('ErRoR DeLeTiNg PrOdUcT: ' + error.message);
}
};

// Legacy deleteProduct function (for backward compatibility)
window.deleteProduct = async function(index) {
    const products = await loadProducts(currentCategory);
    const product = products[index];
if (product && product.id) {
    await window.deleteProductById(product.id);
} else {
alert('PrOdUcT nOt FoUnD!');
}
};

// Sign-in toggle button - SIMPLE AND DIRECT
// Make it work no matter what
window.addEventListener('load', function() {
    const signinBtn = document.getElementById('signin-toggle');
    
    if (signinBtn) {
        // Remove any existing listeners by cloning
        const newBtn = signinBtn.cloneNode(true);
        signinBtn.parentNode.replaceChild(newBtn, signinBtn);
        
        // Add fresh listener
        newBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('SIGN-IN BUTTON CLICKED!!!');
            alert('Sign-in button clicked! Opening modal...');
            openSignInModal();
            return false;
        };
        
        // Also add event listener as backup
        newBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('SIGN-IN BUTTON CLICKED (addEventListener)!!!');
            openSignInModal();
            return false;
        }, true); // Use capture phase
        
    } else {
        // Only log error if not on admin page (admin page doesn't have sign-in button)
        if (!window.location.pathname.includes('admin.html')) {
            console.error('SIGN-IN BUTTON NOT FOUND IN DOM!');
            alert('Sign-in button not found! Check HTML.');
        }
    }
});

// Also try immediately if DOM is already ready
if (document.readyState !== 'loading') {
    const signinBtn = document.getElementById('signin-toggle');
    if (signinBtn) {
        signinBtn.onclick = function(e) {
            e.preventDefault();
            openSignInModal();
            return false;
        };
    }
}

// Admin toggle button (only visible when authenticated)
// Now it just navigates to admin.html - no need for event handler
// The href="/admin.html" will handle navigation
// But we can add a check to redirect to sign-in if not authenticated
if (adminToggle) {
    adminToggle.addEventListener('click', function(e) {
        // Check if user is authenticated
        if (!isAuthenticated() && !window.location.search.includes('test=true')) {
            e.preventDefault();
            // Show sign-in modal if not authenticated
            openSignInModal();
        }
        // If authenticated, let the link work normally (navigate to admin.html)
    });
}

// Update button visibility based on authentication status
function updateAuthButtons() {
    const signinBtn = document.getElementById('signin-toggle');
    const adminBtn = document.getElementById('admin-toggle');
    
    if (isAuthenticated()) {
        // Hide sign-in button, show admin button
        if (signinBtn) signinBtn.style.display = 'none';
        if (adminBtn) adminBtn.style.display = 'flex';
    } else {
        // Show sign-in button, hide admin button
        if (signinBtn) signinBtn.style.display = 'flex';
        if (adminBtn) adminBtn.style.display = 'none';
    }
}

// Update buttons on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        updateAuthButtons();
    });
} else {
    updateAuthButtons();
}

// updateAuthButtons is called inside saveAuth function now

if (adminClose) {
    adminClose.addEventListener('click', closeAdminPanel);
}

if (adminOverlay) {
    adminOverlay.addEventListener('click', function(e) {
        // Only close if clicking directly on overlay, not on panel
        if (e.target === adminOverlay) {
            closeAdminPanel();
        }
    });
}

if (adminForm) {
    adminForm.addEventListener('submit', handleProductSubmit);
}

if (adminCancelEdit) {
    adminCancelEdit.addEventListener('click', function() {
        editingIndex = null;
        adminForm.reset();
        document.getElementById('admin-image-preview').style.display = 'none';
        document.getElementById('admin-submit').textContent = 'AdD PrOdUcT';
        adminCancelEdit.style.display = 'none';
    });
}

// Clear preview when URL is entered
const adminImageUrl = document.getElementById('admin-image-url');
if (adminImageUrl) {
    adminImageUrl.addEventListener('input', function() {
        if (this.value.trim()) {
                document.getElementById('admin-image-preview').style.display = 'none';
                document.getElementById('admin-image-file').value = '';
        }
    });
}

// Handle music source toggle (YouTube vs Upload)
const musicSourceRadios = document.querySelectorAll('input[name="music-source"]');
const musicYoutubeSection = document.getElementById('music-youtube-section');
const musicSoundcloudSection = document.getElementById('music-soundcloud-section');
const musicUploadSection = document.getElementById('music-upload-section');

musicSourceRadios.forEach(radio => {
    radio.addEventListener('change', function() {
        if (this.value === 'youtube') {
                if (musicYoutubeSection) musicYoutubeSection.style.display = 'block';
                if (musicSoundcloudSection) musicSoundcloudSection.style.display = 'none';
                if (musicUploadSection) musicUploadSection.style.display = 'none';
                document.getElementById('admin-music-file').value = '';
                document.getElementById('admin-music-preview').style.display = 'none';
        } else if (this.value === 'soundcloud') {
        if (musicYoutubeSection) musicYoutubeSection.style.display = 'none';
        if (musicSoundcloudSection) musicSoundcloudSection.style.display = 'block';
        if (musicUploadSection) musicUploadSection.style.display = 'none';
        document.getElementById('admin-music-file').value = '';
        document.getElementById('admin-music-preview').style.display = 'none';
} else {
    if (musicYoutubeSection) musicYoutubeSection.style.display = 'none';
    if (musicSoundcloudSection) musicSoundcloudSection.style.display = 'none';
    if (musicUploadSection) musicUploadSection.style.display = 'block';
    document.getElementById('admin-youtube-id').value = '';
}
});
});

// Handle music file upload preview
const adminMusicFile = document.getElementById('admin-music-file');
if (adminMusicFile) {
    adminMusicFile.addEventListener('change', function(e) {
            const file = e.target.files[0];
    if (file) {
            const preview = document.getElementById('admin-music-preview');
            const previewAudio = document.getElementById('admin-preview-audio');
            if (preview && previewAudio) {
                const url = URL.createObjectURL(file);
                    previewAudio.src = url;
                    preview.style.display = 'block';
                }
        } else {
        document.getElementById('admin-music-preview').style.display = 'none';
}
});
}

// Render music products - make it globally accessible
window.renderMusicProducts = async function() {
    const container = document.getElementById('music-products-container');
    if (!container) {
        // Only log error if not on admin page
        if (!window.location.pathname.includes('admin.html')) {
            console.error('Music products container not found!');
        }
        return;
    }

    try {
            let products = await loadProducts('music');

            // Add 4 test music tracks for testing purposes
            const testMusicTracks = [
                {
                        trackTitle: 'TeSt TrAcK 1 - YoUtUbE',
                        artistName: 'TeSt ArTiSt',
                        price: 15.00,
                        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&h=400&q=80',
                        musicSource: 'youtube',
                        youtubeId: 'dQw4w9WgXcQ',
                        genre: 'TeSt GeNrE',
                        trackDescription: 'TeSt TrAcK WiTh YoUtUbE SoUrCe'
                    },
                    {
                            trackTitle: 'TeSt TrAcK 2 - SoUnDcLoUd',
                            artistName: 'TeSt BaNd',
                            price: 20.00,
                            image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=400&h=400&q=80',
                            musicSource: 'soundcloud',
                            soundcloudUrl: 'https://soundcloud.com/chillhopdotcom/chillhop-essentials-fall-2023',
                            genre: 'Lo-Fi',
                            trackDescription: 'TeSt TrAcK WiTh SoUnDcLoUd SoUrCe'
                        },
                        {
                                trackTitle: 'TeSt TrAcK 3 - UpLoAd',
                                artistName: 'TeSt MuSiCiAn',
                                price: 18.00,
                                image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=400&h=400&q=80',
                                musicSource: 'upload',
                                audioFile: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                                genre: 'ElEcTrOnIc',
                                trackDescription: 'TeSt TrAcK WiTh UpLoAdEd AuDiO'
                            },
                            {
                                    trackTitle: 'TeSt TrAcK 4 - SoUnDcLoUd 2',
                                    artistName: 'TeSt CoLlEcTiVe',
                                    price: 22.00,
                                    image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=400&h=400&q=80',
                                    musicSource: 'soundcloud',
                                    soundcloudUrl: 'https://soundcloud.com/chillhopdotcom/chillhop-essentials-spring-2023',
                                    genre: 'ChIlL HoP',
                                    trackDescription: 'AnOtHeR TeSt TrAcK WiTh SoUnDcLoUd'
                                }
                        ];

                            // Combine backend products with test tracks
                        products = [...products, ...testMusicTracks];

                    if (products.length === 0) {
                            container.innerHTML = '<p style="text-align:center;color:#666;font-style:italic;">No music products yet. Add your first product in admin!</p>';
                            return;
                    }

                    container.innerHTML = products.map(product => {
                            const youtubeId = product.youtubeId || '';
                            const audioFile = product.audioFile || '';
                            const soundcloudUrl = product.soundcloudUrl || '';
                            const musicSource = product.musicSource || 'youtube';
                            const trackTitle = product.trackTitle || product.name || 'Unnamed Track';
                            const artistName = product.artistName || '';
                            const featuredArtists = product.featuredArtists || '';
                            const releaseDate = product.releaseDate || '';
                            const recordLabel = product.recordLabel || '';
                            const genre = product.genre || '';
                            const subgenre = product.subgenre || '';
                            const trackDescription = product.trackDescription || product.description || '';
                            const keywords = product.keywords || '';
                            const name = product.name || trackTitle;
                            const price = product.price || 0;
                            const image = product.image || '';

                            // Format release date for display
                            let formattedDate = '';
                        if (releaseDate) {
                                const date = new Date(releaseDate);
                                if (!isNaN(date.getTime())) {
                                        formattedDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                                }
                        }

                            // Build artist display
                            let artistDisplay = artistName;
                        if (featuredArtists) {
                                artistDisplay += featuredArtists ? ` feat. ${featuredArtists}` : '';
                    }

                        // Build genre display
                        let genreDisplay = genre;
                    if (subgenre) {
                            genreDisplay += subgenre ? ` / ${subgenre}` : '';
                }

                return `
                <div class="music-product record-player-card"
                     data-youtube-id="${youtubeId}"
                 data-audio-file="${audioFile ? 'yes' : ''}"
             data-soundcloud-url="${soundcloudUrl}"
         data-music-source="${musicSource}">
    <div class="record-player-base">
        <div class="record-disc">
            ${image ? `<img class="record-album-art" src="${image}" alt="${trackTitle}">` : ''}
            <div class="record-center"></div>
            <div class="record-lines"></div>
        </div>
        <div class="record-arm">
            <div class="arm-base"></div>
            <div class="arm-rod"></div>
            <div class="arm-head"></div>
        </div>
        <div class="play-button-wrapper">
            <button class="skip-button" data-action="skip-backward">⏮</button>
            <button class="play-button">▶</button>
            <button class="skip-button" data-action="skip-forward">⏭</button>
        </div>
    </div>
    <div class="music-info">
        <h3>${trackTitle}</h3>
        ${artistDisplay ? `<p style="font-weight:bold;margin-top:5px;">${artistDisplay}</p>` : ''}
        ${formattedDate ? `<p style="font-size:0.9em;color:#666;margin-top:3px;">${formattedDate}</p>` : ''}
        ${recordLabel ? `<p style="font-size:0.85em;color:#666;margin-top:3px;">${recordLabel}</p>` : ''}
        ${genreDisplay ? `<p style="font-size:0.85em;color:#888;margin-top:3px;">${genreDisplay}</p>` : ''}
        ${trackDescription ? `<p style="font-size:0.9em;margin-top:8px;line-height:1.4;">${trackDescription}</p>` : ''}
        ${keywords ? `<p style="font-size:0.8em;color:#999;margin-top:5px;font-style:italic;">${keywords}</p>` : ''}
        <b style="margin-top:10px;display:block;">${price} CZK</b>
    </div>
    <div class="youtube-player-container" style="display: none;"></div>
    ${audioFile ? `<audio class="audio-player" style="display:none;" preload="metadata"></audio>` : ''}
    ${soundcloudUrl ? `<div class="soundcloud-player-container" style="display: none;"></div>` : ''}
</div>
`;
}).join('');

    // Re-initialize music player handlers after rendering
initializeMusicPlayers();
} catch (error) {
console.error('Error rendering music products:', error);
container.innerHTML = '<p style="text-align:center;color:red;">Error displaying music products. Check console for details.</p>';
}
};

// Render crafts products from backend
window.renderCraftsProducts = async function() {
    const container = document.getElementById('crafts-products-container');
    if (!container) {
        // Only log error if not on admin page
        if (!window.location.pathname.includes('admin.html')) {
            console.error('Crafts products container not found!');
        }
        return;
    }

    try {
            let products = await loadProducts('crafts');

            // Add test products if none exist (for testing)
        if (products.length === 0) {
                products = [
                        {
                                name: 'HaNdMaDe MuG',
                                price: 12.00,
                                image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?auto=format&fit=crop&w=400&h=400&q=80',
                                description: 'Custom ceramic mug'
                            },
                            {
                                    name: 'KnItTeD sCaRf',
                                    price: 20.00,
                                    image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?auto=format&fit=crop&w=400&h=400&q=80',
                                    description: 'Cozy handmade scarf'
                                },
                                {
                                        name: 'CrOcHeT bAg',
                                        price: 28.00,
                                        image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?auto=format&fit=crop&w=400&h=400&q=80',
                                        description: 'Vintage crochet style'
                                    },
                                    {
                                            name: 'PoTtErY vAsE',
                                            price: 35.00,
                                            image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?auto=format&fit=crop&w=400&h=400&q=80',
                                            description: 'Handcrafted ceramic vase'
                                        },
                                        {
                                                name: 'WoVeN bAsKeT',
                                                price: 22.00,
                                                image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?auto=format&fit=crop&w=400&h=400&q=80',
                                                description: 'Natural fiber basket'
                                            }
                                        ];
                                }

                                container.innerHTML = products.map((product, index) => {
                                        const name = product.name || 'Unnamed Craft';
                                        const price = product.price || 0;
                                        const image = product.image || '';
                                        const description = product.description || '';
                                        const imageUrl = image && image.startsWith('http')
                                            ? image
                                            : (image && image.startsWith('/') ? `http://localhost:3000${image}` : image);

                                    const additionalImages = product.additionalImages ? (Array.isArray(product.additionalImages) ? JSON.stringify(product.additionalImages) : product.additionalImages) : '';
                                    const aboutArtist = product.aboutArtist || '';

                                    return `
                                <div class="product crafts-product"
                                     data-name="${name}"
                                 data-price="${price}"
                             data-image="${imageUrl}"
                         data-short="${description}"
                     data-description="${description}"
                 data-additional-images="${additionalImages.replace(/"/g, '&quot;')}"
             data-about-artist="${(aboutArtist || '').replace(/"/g, '&quot;')}">
        <img src="${imageUrl}" alt="${name}" onload="this.style.display='block'" onerror="this.style.display='none'">
    <div class="crafts-price-tag">
        <span>$${price.toFixed(2)}</span>
        <button class="crafts-add-to-cart-btn" data-name="${name}" onclick="event.stopPropagation(); if(typeof window.addToCart === 'function') { window.addToCart('${name}', ${price}, '${imageUrl}'); if(typeof window.updateButtonStates === 'function') window.updateButtonStates(); }">+ CaRt</button>
    </div>
</div>
`;
}).join('');

    // Re-initialize crafts frame positioning after rendering
initializeCraftsFrames();

    // Re-initialize category headings parallax
if (typeof initializeCategoryHeadingsParallax === 'function') {
        setTimeout(() => initializeCategoryHeadingsParallax(), 50);
}

    // Re-initialize crafts click handlers
    const craftsContainer = document.getElementById('crafts-products-container');
if (craftsContainer) {
        // Remove old listener if exists
        if (craftsContainer._craftsClickHandler) {
                craftsContainer.removeEventListener('click', craftsContainer._craftsClickHandler);
            }

            // Create new click handler for crafts
            craftsContainer._craftsClickHandler = function(e) {
                const craftsProduct = e.target.closest('.crafts-product');
                    if (!craftsProduct) return;

                // Don't open if clicking the add to cart button
                    if (e.target.closest('.crafts-add-to-cart-btn')) {
                            return;
                        }

                    const name = craftsProduct.getAttribute('data-name');
                    const price = craftsProduct.getAttribute('data-price');
                    const image = craftsProduct.getAttribute('data-image');
                    const short = craftsProduct.getAttribute('data-short');
                    const description = craftsProduct.getAttribute('data-description');
                    const additionalImages = craftsProduct.getAttribute('data-additional-images') || '';
                    const aboutArtist = craftsProduct.getAttribute('data-about-artist') || '';

                        if (name && price && image) {
                                if (typeof window.openArtsProductDetail === 'function') {
                                        window.openArtsProductDetail(name, price, image, short || description, description, craftsProduct, additionalImages, aboutArtist);
                                    } else if (typeof window.openProductDetail === 'function') {
                                    window.openProductDetail(name, price, image, short || description, description);
                                }
                            }
                        };

                        craftsContainer.addEventListener('click', craftsContainer._craftsClickHandler);
                }
            } catch (error) {
        console.error('Error rendering crafts products:', error);
        container.innerHTML = '<p style="text-align:center;color:red;">Error displaying crafts products. Check console for details.</p>';
    }
};

// Render arts products from backend
window.renderArtsProducts = async function() {
    const container = document.getElementById('arts-products-container');
    if (!container) {
        // Only log error if not on admin page
        if (!window.location.pathname.includes('admin.html')) {
            console.error('Arts products container not found!');
        }
        return;
    }

    try {
            const products = await loadProducts('arts');

        if (products.length === 0) {
                container.innerHTML = '<p style="text-align:center;color:#666;font-style:italic;">No arts products yet. Add your first product in admin!</p>';
                return;
        }

        container.innerHTML = products.map((product, index) => {
                const name = product.name || 'Unnamed Art';
                const price = product.price || 0;
                const image = product.image || '';
                const description = product.description || '';
                const imageUrl = image && image.startsWith('http')
                    ? image
                    : (image && image.startsWith('/') ? `http://localhost:3000${image}` : image);

            // Assign data-art based on index for frame variations
            const artIndex = (index % 9) + 1;

            const additionalImages = product.additionalImages ? (Array.isArray(product.additionalImages) ? JSON.stringify(product.additionalImages) : product.additionalImages) : '';
            const aboutArtist = product.aboutArtist || '';

            return `
        <div class="art-frame"
             data-art="${artIndex}"
         data-name="${name}"
     data-price="${price}"
     data-image="${imageUrl}"
     data-short="${description}"
     data-description="${description}"
     data-additional-images="${additionalImages.replace(/"/g, '&quot;')}"
     data-about-artist="${(aboutArtist || '').replace(/"/g, '&quot;')}">
    <div class="frame-inner">
        <img src="${imageUrl}" alt="${name}" onload="this.style.display='block'" onerror="this.style.display='none'">
        <div class="art-price-tag">
            <span>$${price.toFixed(2)}</span>
            <button class="art-add-to-cart-btn" data-name="${name}" onclick="event.stopPropagation(); if(typeof window.addToCart === 'function') { window.addToCart('${name}', ${price}, '${imageUrl}'); if(typeof window.updateButtonStates === 'function') window.updateButtonStates(); }">+ CaRt</button>
        </div>
    </div>
</div>
`;
}).join('');

    // Re-initialize art frame positioning after rendering
initializeArtsFrames();

    // Re-initialize art frame click handlers
    const artsContainer = document.getElementById('arts-products-container');
if (artsContainer) {
        // Remove old listener if exists
        if (artsContainer._artsClickHandler) {
                artsContainer.removeEventListener('click', artsContainer._artsClickHandler);
            }

            // Create new click handler for arts
            artsContainer._artsClickHandler = function(e) {
                const artFrame = e.target.closest('.art-frame');
                    if (!artFrame) return;

                // Don't open if clicking the add to cart button
                    if (e.target.closest('.art-add-to-cart-btn')) {
                            return;
                        }

                    const name = artFrame.getAttribute('data-name');
                    const price = artFrame.getAttribute('data-price');
                    const image = artFrame.getAttribute('data-image');
                    const short = artFrame.getAttribute('data-short');
                    const description = artFrame.getAttribute('data-description');
                    const additionalImages = artFrame.getAttribute('data-additional-images') || '';
                    const aboutArtist = artFrame.getAttribute('data-about-artist') || '';

                        if (name && price && image) {
                                if (typeof window.openArtsProductDetail === 'function') {
                                        window.openArtsProductDetail(name, price, image, short || description, description, artFrame, additionalImages, aboutArtist);
                                    } else if (typeof window.openProductDetail === 'function') {
                                    window.openProductDetail(name, price, image, short || description, description);
                                }
                            }
                        };

                        artsContainer.addEventListener('click', artsContainer._artsClickHandler);
                }

                    // Re-initialize category headings parallax
                if (typeof initializeCategoryHeadingsParallax === 'function') {
                        setTimeout(() => initializeCategoryHeadingsParallax(), 50);
                }
            } catch (error) {
        console.error('Error rendering arts products:', error);
        container.innerHTML = '<p style="text-align:center;color:red;">Error displaying arts products. Check console for details.</p>';
    }
};

// Initialize art frames positioning (chaotic layout)
function initializeArtsFrames() {
    const artFrames = document.querySelectorAll('.art-frame');
    if (artFrames.length === 0) return;

    // More chaotic rotations and positions for disorganized gallery
    artFrames.forEach((frame, index) => {
            // Random rotation between -10.5 and +10.5 degrees (30% less than -15 to +15)
            const rotation = (Math.random() * 21) - 10.5;

            // Random slight position offset for more chaos (also 30% less)
            const offsetX = (Math.random() * 28) - 14; // -14px to +14px (30% less)
            const offsetY = (Math.random() * 28) - 14; // -14px to +14px (30% less)

            // Store original transform for hover
            const baseTransform = `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY}px)`;
    frame._originalTransform = baseTransform;

        // Apply random rotation and position
    frame.style.transform = baseTransform;
    frame.style.margin = '0';

        // Add hover effect that preserves rotation and adds scale
    frame.addEventListener('mouseenter', function() {
            if (this._originalTransform) {
                    this.style.transform = this._originalTransform + ' scale(1.05)';
                }
        });

        frame.addEventListener('mouseleave', function() {
                if (this._originalTransform) {
                        this.style.transform = this._originalTransform;
                    }
            });
        });
    }

    // Render fashion products from backend
    window.renderFashionProducts = async function() {
        const container = document.getElementById('fashion-products-container');
        if (!container) {
            // Only log error if not on admin page
            if (!window.location.pathname.includes('admin.html')) {
                console.error('Fashion products container not found!');
            }
            return;
        }

        try {
                let products = await loadProducts('fashion');

                // Add 6 test products for testing purposes
                const testProducts = [
                    {
                            name: 'TeSt BaG 1',
                            price: 45.00,
                            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&h=400&q=80',
                            description: 'CoOl TeSt BaG FoR TeStInG'
                        },
                        {
                                name: 'TeSt ToTe 2',
                                price: 35.00,
                                image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=400&h=400&q=80',
                                description: 'StYlIsH ToTe BaG'
                            },
                            {
                                    name: 'TeSt ShIrT 3',
                                    price: 55.00,
                                    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&h=400&q=80',
                                    description: 'CoOl TeSt ShIrT'
                                },
                                {
                                        name: 'TeSt HaT 4',
                                        price: 25.00,
                                        image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=400&h=400&q=80',
                                        description: 'StYlIsH TeSt HaT'
                                    },
                                    {
                                            name: 'TeSt ScArF 5',
                                            price: 30.00,
                                            image: 'https://images.unsplash.com/photo-1601925260368-ae2f83d49e5a?auto=format&fit=crop&w=400&h=400&q=80',
                                            description: 'WaRm TeSt ScArF'
                                        },
                                        {
                                                name: 'TeSt JeAnS 6',
                                                price: 75.00,
                                                image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&h=400&q=80',
                                                description: 'ClAsSiC TeSt JeAnS'
                                            }
                                    ];

                                        // Combine backend products with test products
                                    products = [...products, ...testProducts];

                                if (products.length === 0) {
                                        container.innerHTML = '<p style="text-align:center;color:#666;font-style:italic;">No fashion products yet. Add your first product in admin!</p>';
                                        return;
                                }

                                container.innerHTML = products.map((product, index) => {
                                        const name = product.name || 'Unnamed Fashion';
                                        const price = product.price || 0;
                                        const image = product.image || '';
                                        const description = product.description || '';
                                        const imageUrl = image && image.startsWith('http')
                                            ? image
                                            : (image && image.startsWith('/') ? `http://localhost:3000${image}` : image);

                                    const additionalImages = product.additionalImages ? (Array.isArray(product.additionalImages) ? JSON.stringify(product.additionalImages) : product.additionalImages) : '';
                                    const aboutArtist = product.aboutArtist || '';

                                    return `
                                <div class="product fashion-product"
                                     data-name="${name}"
                                 data-price="${price}"
                             data-image="${imageUrl}"
                         data-short="${description}"
                     data-description="${description}"
                 data-additional-images="${additionalImages.replace(/"/g, '&quot;')}"
             data-about-artist="${(aboutArtist || '').replace(/"/g, '&quot;')}">
        <img src="${imageUrl}" alt="${name}" onload="this.style.display='block'" onerror="this.style.display='none'">
    <div class="fashion-price-tag">
        <span>$${price.toFixed(2)}</span>
        <button class="fashion-add-to-cart-btn" data-name="${name}" onclick="event.stopPropagation(); if(typeof window.addToCart === 'function') { window.addToCart('${name}', ${price}, '${imageUrl}'); if(typeof window.updateButtonStates === 'function') window.updateButtonStates(); }">+ CaRt</button>
    </div>
</div>
`;
}).join('');

    // Re-initialize fashion frame positioning after rendering
initializeFashionFrames();

    // Re-initialize category headings parallax
if (typeof initializeCategoryHeadingsParallax === 'function') {
        setTimeout(() => initializeCategoryHeadingsParallax(), 50);
}

    // Re-initialize fashion click handlers
    const fashionContainer = document.getElementById('fashion-products-container');
if (fashionContainer) {
        // Remove old listener if exists
        if (fashionContainer._fashionClickHandler) {
                fashionContainer.removeEventListener('click', fashionContainer._fashionClickHandler);
            }

            // Create new click handler for fashion
            fashionContainer._fashionClickHandler = function(e) {
                const fashionProduct = e.target.closest('.fashion-product');
                    if (!fashionProduct) return;

                // Don't open if clicking the add to cart button
                    if (e.target.closest('.fashion-add-to-cart-btn')) {
                            return;
                        }

                    const name = fashionProduct.getAttribute('data-name');
                    const price = fashionProduct.getAttribute('data-price');
                    const image = fashionProduct.getAttribute('data-image');
                    const short = fashionProduct.getAttribute('data-short');
                    const description = fashionProduct.getAttribute('data-description');
                    const additionalImages = fashionProduct.getAttribute('data-additional-images') || '';
                    const aboutArtist = fashionProduct.getAttribute('data-about-artist') || '';

                        if (name && price && image) {
                                if (typeof window.openArtsProductDetail === 'function') {
                                        window.openArtsProductDetail(name, price, image, short || description, description, fashionProduct, additionalImages, aboutArtist);
                                    } else if (typeof window.openProductDetail === 'function') {
                                    window.openProductDetail(name, price, image, short || description, description);
                                }
                            }
                        };

                        fashionContainer.addEventListener('click', fashionContainer._fashionClickHandler);
                }
            } catch (error) {
        console.error('Error rendering fashion products:', error);
        container.innerHTML = '<p style="text-align:center;color:red;">Error displaying fashion products. Check console for details.</p>';
    }
};

// Initialize crafts frames positioning (same as fashion)
function initializeCraftsFrames() {
    const craftsProducts = document.querySelectorAll('.category-section[data-category="crafts"] .crafts-product');
if (craftsProducts.length === 0) return;

// Remove old scroll listener if it exists
if (window._craftsParallaxHandler) {
    window.removeEventListener('scroll', window._craftsParallaxHandler, { passive: true });
}

// Parallax scroll handler
let ticking = false;
function handleParallaxScroll() {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            const windowHeight = window.innerHeight;

            craftsProducts.forEach((product, index) => {
                const rect = product.getBoundingClientRect();
                const elementTop = rect.top + scrollY;
                const elementCenter = elementTop + (rect.height / 2);

                // Calculate distance from viewport center
                const viewportCenter = scrollY + (windowHeight / 2);
                const distanceFromCenter = elementCenter - viewportCenter;

                // Parallax speed multiplier (same for all items for uniform movement)
                const speedMultiplier = 0.08; // 3x less than 0.24 (0.24 / 3 = 0.08)

                // Calculate parallax offset
                const parallaxOffset = distanceFromCenter * speedMultiplier;

                // Get original transform
                const rotation = product._rotation || 0;
                const offsetX = product._offsetX || 0;
                const offsetY = product._offsetY || 0;

                // Apply parallax transform (moves faster than scroll)
                const parallaxTransform = `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY + parallaxOffset}px)`;
                product.style.transform = parallaxTransform;
            });

            ticking = false;
    });
}

// Use same minimal rotation for all items
const uniformRotation = (Math.random() * 6) - 3; // Minimal rotation: -3 to +3 degrees

craftsProducts.forEach((product, index) => {
        // Minimal random position offset (reduced chaos)
        const offsetX = (Math.random() * 10) - 5; // -5px to +5px (reduced from 14px)
        const offsetY = (Math.random() * 10) - 5; // -5px to +5px (reduced from 14px)

        // Store values for parallax calculation (same rotation for all)
    product._rotation = uniformRotation;
    product._offsetX = offsetX;
    product._offsetY = offsetY;

        // Store original transform for hover (only rotation and position, no scale)
        const baseTransform = `rotate(${uniformRotation}deg) translate(${offsetX}px, ${offsetY}px)`;
product._originalTransform = baseTransform;

    // Apply uniform rotation and minimal position offset
product.style.transform = baseTransform;
product.style.margin = '0';

    // Get the image element
    const productImg = product.querySelector('img');

    // Add hover effect - only scale the image, not the product container
product.addEventListener('mouseenter', function() {
        if (productImg) {
                productImg.style.transform = 'scale(1.15)';
            }
    });

    product.addEventListener('mouseleave', function() {
            if (productImg) {
                    productImg.style.transform = '';
                }
        });
    });

    // Store handler reference for cleanup
    window._craftsParallaxHandler = handleParallaxScroll;

    // Add scroll event listener for parallax effect
    window.addEventListener('scroll', handleParallaxScroll, { passive: true });

// Initial call to set positions
handleParallaxScroll();
}

// Initialize fashion frames positioning (chaotic layout with grid)
function initializeFashionFrames() {
    const fashionProducts = document.querySelectorAll('.category-section[data-category="fashion"] .fashion-product');
if (fashionProducts.length === 0) return;

// Remove old scroll listener if it exists
if (window._fashionParallaxHandler) {
    window.removeEventListener('scroll', window._fashionParallaxHandler, { passive: true });
}

// Parallax scroll handler
let ticking = false;
function handleParallaxScroll() {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            const windowHeight = window.innerHeight;

            fashionProducts.forEach((product, index) => {
                const rect = product.getBoundingClientRect();
                const elementTop = rect.top + scrollY;
                const elementCenter = elementTop + (rect.height / 2);

                // Calculate distance from viewport center
                const viewportCenter = scrollY + (windowHeight / 2);
                const distanceFromCenter = elementCenter - viewportCenter;

                // Parallax speed multiplier (same for all items for uniform movement)
                const speedMultiplier = 0.08; // 3x less than 0.24 (0.24 / 3 = 0.08)

                // Calculate parallax offset
                const parallaxOffset = distanceFromCenter * speedMultiplier;

                // Get original transform
                const rotation = product._rotation || 0;
                const offsetX = product._offsetX || 0;
                const offsetY = product._offsetY || 0;

                // Apply parallax transform (moves faster than scroll)
                const parallaxTransform = `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY + parallaxOffset}px)`;
                product.style.transform = parallaxTransform;
            });

            ticking = false;
    });
}

// Use same minimal rotation for all items
const uniformRotation = (Math.random() * 6) - 3; // Minimal rotation: -3 to +3 degrees

fashionProducts.forEach((product, index) => {
        // Minimal random position offset (reduced chaos)
        const offsetX = (Math.random() * 10) - 5; // -5px to +5px (reduced from 14px)
        const offsetY = (Math.random() * 10) - 5; // -5px to +5px (reduced from 14px)

        // Store values for parallax calculation (same rotation for all)
    product._rotation = uniformRotation;
    product._offsetX = offsetX;
    product._offsetY = offsetY;

        // Store original transform for hover (only rotation and position, no scale)
        const baseTransform = `rotate(${uniformRotation}deg) translate(${offsetX}px, ${offsetY}px)`;
product._originalTransform = baseTransform;

    // Apply uniform rotation and minimal position offset
product.style.transform = baseTransform;
product.style.margin = '0';

    // Get the image element
    const productImg = product.querySelector('img');

    // Add hover effect - only scale the image, not the product container
product.addEventListener('mouseenter', function() {
        if (productImg) {
                productImg.style.transform = 'scale(1.15)';
            }
    });

    product.addEventListener('mouseleave', function() {
            if (productImg) {
                    productImg.style.transform = '';
                }
        });
    });

    // Store handler reference for cleanup
    window._fashionParallaxHandler = handleParallaxScroll;

    // Add scroll event listener for parallax effect
    window.addEventListener('scroll', handleParallaxScroll, { passive: true });

// Initial call to set positions
handleParallaxScroll();
}

// Initialize music player functionality
let currentlyPlayingMusic = null;
let currentPlaybackSpeed = 1.0; // Store current playback speed
let speedTransitionInterval = null; // For smooth speed transitions
let isSpeedChanging = false; // Track if speed is currently changing
let buttonPressStartTime = null; // Track when button was pressed

function initializeMusicPlayers() {
    // Use event delegation on the container instead of individual buttons
    const musicContainer = document.getElementById('music-products-container');
    if (!musicContainer) return;

    // Remove old listener if exists
    if (musicContainer._musicClickHandler) {
        musicContainer.removeEventListener('click', musicContainer._musicClickHandler);
    }

    // Helper function to stop current playback
    function stopCurrentPlayback() {
        if (currentlyPlayingMusic) {
                const prevContainer = currentlyPlayingMusic.querySelector('.youtube-player-container');
                const prevSoundcloudContainer = currentlyPlayingMusic.querySelector('.soundcloud-player-container');
                const prevAudio = currentlyPlayingMusic.querySelector('.audio-player');
                const prevButton = currentlyPlayingMusic.querySelector('.play-button');
                const prevDisc = currentlyPlayingMusic.querySelector('.record-disc');
                currentlyPlayingMusic.classList.remove('playing');
                if (prevButton) {
                        prevButton.classList.remove('playing');
                        prevButton.textContent = '▶';
                    }
                    if (prevContainer) {
                        const iframeId = prevContainer.getAttribute('data-iframe-id');
                            if (iframeId) {
                            const iframe = document.getElementById(iframeId);
                                    if (iframe) iframe.remove();
                                }
                                prevContainer.innerHTML = '';
                                prevContainer.removeAttribute('data-iframe-id');
                            }
                            if (prevSoundcloudContainer) {
                                const iframeId = prevSoundcloudContainer.getAttribute('data-iframe-id');
                                    if (iframeId) {
                                    const iframe = document.getElementById(iframeId);
                                            if (iframe) iframe.remove();
                                        }
                                        prevSoundcloudContainer.innerHTML = '';
                                        prevSoundcloudContainer.removeAttribute('data-iframe-id');
                                    }
                                    if (prevAudio) {
                                            prevAudio.pause();
                                            prevAudio.currentTime = 0;
                                            prevAudio.playbackRate = 1.0;
                                        // Clear reverse interval if exists
                                            if (prevAudio._reverseInterval) {
                                                    clearInterval(prevAudio._reverseInterval);
                                                    prevAudio._reverseInterval = null;
                                                }
                                            }
                                            // Stop vinyl spinning when playback stops
                                            if (prevDisc) {
                                                    prevDisc.style.animation = 'none';
                                                    prevDisc.style.transform = 'rotate(0deg)'; // Reset to initial position
                                                }
                                                // Reset playback speed
                                                currentPlaybackSpeed = 1.0;
                                                currentlyPlayingMusic = null;
                                        }
                                    }

                                    // Helper function to play a card
                                    async function playCard(card) {
                                            const musicSource = card.getAttribute('data-music-source') || 'youtube';
                                            const youtubeId = card.getAttribute('data-youtube-id');
                                            const playButton = card.querySelector('.play-button');

                                            // Reset playback speed when starting a new track
                                        currentPlaybackSpeed = 1.0;

                                        card.classList.add('playing');
                                        if (playButton) {
                                                playButton.classList.add('playing');
                                                playButton.textContent = '⏸';
                                        }

                                            // Reset vinyl animation to default
                                            const disc = card.querySelector('.record-disc');
                                        if (disc) {
                                                disc.style.animation = 'spin 3s linear infinite';
                                                disc.style.transform = 'rotate(0deg)'; // Reset rotation
                                        }

                                            // Hide speed indicator when starting new track
                                            const speedIndicator = card.querySelector('.speed-indicator');
                                        if (speedIndicator) {
                                                speedIndicator.style.display = 'none';
                                        }

                                        if (musicSource === 'youtube') {
                                                if (!youtubeId) {
                                                        alert('No YouTube ID set for this track. Please add a YouTube video ID in the admin panel.');
                                                        return false;
                                                    }

                                                    const playerContainer = card.querySelector('.youtube-player-container');

                                                    // Create YouTube iframe for audio only (hidden but large enough for autoplay)
                                                    const iframe = document.createElement('iframe');
                                                    iframe.id = `youtube-player-${youtubeId}`;
                                                iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&enablejsapi=1&controls=0&modestbranding=1&rel=0&loop=0`;
                                            iframe.allow = 'autoplay; encrypted-media';
                                            iframe.allowFullscreen = true;
                                            iframe.style.position = 'fixed';
                                            iframe.style.width = '200px';
                                            iframe.style.height = '200px';
                                            iframe.style.opacity = '0';
                                            iframe.style.pointerEvents = 'none';
                                            iframe.style.left = '-9999px';
                                            iframe.style.top = '-9999px';
                                            iframe.style.zIndex = '-1';
                                            iframe.style.border = 'none';

                                            // Remove any existing iframe for this card
                                            if (playerContainer) {
                                                    playerContainer.innerHTML = '';
                                                }

                                                // Append to body for better autoplay support
                                                document.body.appendChild(iframe);

                                                // Store reference in container for cleanup
                                                if (playerContainer) {
                                                        playerContainer.setAttribute('data-iframe-id', iframe.id);
                                                    }
                                            } else if (musicSource === 'soundcloud') {
                                            const soundcloudUrl = card.getAttribute('data-soundcloud-url');
                                            if (!soundcloudUrl) {
                                                    alert('No SoundCloud URL set for this track. Please add a SoundCloud URL in the admin panel.');
                                                    return false;
                                                }

                                                const playerContainer = card.querySelector('.soundcloud-player-container');

                                                // Load SoundCloud Widget API script if not already loaded
                                                if (!window.SC) {
                                                    const script = document.createElement('script');
                                                        script.src = 'https://w.soundcloud.com/player/api.js';
                                                        script.onload = function() {
                                                                initializeSoundCloudPlayer(card, soundcloudUrl);
                                                            };
                                                            document.head.appendChild(script);
                                                        } else {
                                                        initializeSoundCloudPlayer(card, soundcloudUrl);
                                                    }

                                                    function initializeSoundCloudPlayer(card, url) {
                                                        const playerContainer = card.querySelector('.soundcloud-player-container');

                                                        // SoundCloud embed format with proper parameters
                                                        const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&visual=false&buying=false&sharing=false&download=false`;

                                                    // Create SoundCloud iframe
                                                    const iframe = document.createElement('iframe');
                                                        iframe.id = `soundcloud-player-${Date.now()}`;
                                                    iframe.src = embedUrl;
                                                    iframe.allow = 'autoplay';
                                                    iframe.style.position = 'fixed';
                                                    iframe.style.width = '1px';
                                                    iframe.style.height = '1px';
                                                    iframe.style.opacity = '0';
                                                    iframe.style.pointerEvents = 'none';
                                                    iframe.style.left = '-9999px';
                                                    iframe.style.top = '-9999px';
                                                    iframe.style.zIndex = '-1';
                                                    iframe.style.border = 'none';
                                                    iframe.style.overflow = 'hidden';

                                                // Remove any existing iframe for this card
                                                    if (playerContainer) {
                                                            playerContainer.innerHTML = '';
                                                        }

                                                    // Append to body for better autoplay support
                                                        document.body.appendChild(iframe);

                                                    // Store reference in container for cleanup
                                                        if (playerContainer) {
                                                                playerContainer.setAttribute('data-iframe-id', iframe.id);
                                                            }

                                                        // Try to use SoundCloud Widget API if available
                                                            if (window.SC && window.SC.Widget) {
                                                                    try {
                                                                const widget = window.SC.Widget(iframe);
                                                                            widget.bind(window.SC.Widget.Events.READY, function() {
                                                                                    widget.play();
                                                                                });
                                                                            } catch (e) {
                                                                            console.log('SoundCloud Widget API not available, using iframe autoplay');
                                                                        }
                                                                    }
                                                                }
                                                        } else {
                                                        // Uploaded audio file - find product by track title or name
                                                        const products = await loadProducts('music');
                                                        const trackTitle = card.querySelector('.music-info h3')?.textContent || '';
                                                        const product = products.find(p => (p.trackTitle || p.name) === trackTitle);

                                                        if (!product || !product.audioFile) {
                                                                alert('No audio file found for this track. Please upload an audio file in the admin panel.');
                                                                return false;
                                                            }

                                                            let audioPlayer = card.querySelector('.audio-player');
                                                            if (!audioPlayer) {
                                                                    audioPlayer = document.createElement('audio');
                                                                    audioPlayer.className = 'audio-player';
                                                                    audioPlayer.style.display = 'none';
                                                                    audioPlayer.preload = 'metadata';
                                                                    card.appendChild(audioPlayer);
                                                                }

                                                                // Handle both URL and base64 audio
                                                                let audioSrc = product.audioFile;
                                                                if (audioSrc && !audioSrc.startsWith('http') && !audioSrc.startsWith('data:')) {
                                                                    // Relative URL - make it absolute
                                                                        audioSrc = `http://localhost:3000${audioSrc}`;
                                                                }
                                                                audioPlayer.src = audioSrc;
                                                                audioPlayer.playbackRate = 1.0; // Reset to normal speed
                                                                audioPlayer.play().catch(err => {
                                                                        alert('ErRoR pLaYiNg AuDiO: ' + err.message);
                                                                        stopCurrentPlayback();
                                                                        return false;
                                                                    });
                                                            }

                                                            currentlyPlayingMusic = card;
                                                            return true;
                                                        }

                                                        // Helper function to apply playback speed (called during transition)
                                                        function applyPlaybackSpeed(speed) {
                                                            if (!currentlyPlayingMusic) return;

                                                                const card = currentlyPlayingMusic;
                                                                const disc = card.querySelector('.record-disc');

                                                                // Apply speed to audio element
                                                                const audioPlayer = card.querySelector('.audio-player');
                                                            if (audioPlayer) {
                                                                    // HTML5 audio supports playbackRate (0.25 to 4.0 in most browsers)
                                                                    const clampedSpeed = Math.max(0.25, Math.min(Math.abs(speed), 4.0));
                                                                    audioPlayer.playbackRate = clampedSpeed;

                                                                    // For reverse: seek backward instead of negative playbackRate
                                                                    if (speed < 0 && !audioPlayer.paused) {
                                                                        // Clear any existing reverse interval
                                                                            if (audioPlayer._reverseInterval) {
                                                                                    clearInterval(audioPlayer._reverseInterval);
                                                                                }
                                                                            // Reverse mode: smoothly seek backward
                                                                                audioPlayer._isReversing = true;
                                                                            const reverseSpeed = Math.abs(speed);
                                                                            // Seek backward more frequently for smoother reverse playback
                                                                                audioPlayer._reverseInterval = setInterval(() => {
                                                                                        if (audioPlayer.paused || !audioPlayer._isReversing) {
                                                                                                clearInterval(audioPlayer._reverseInterval);
                                                                                                audioPlayer._reverseInterval = null;
                                                                                                return;
                                                                                            }
                                                                                            if (audioPlayer.currentTime > 0) {
                                                                                        // Seek backward based on reverse speed
                                                                                        const seekAmount = 0.05 * reverseSpeed; // Adjust for smoothness
                                                                                                    audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - seekAmount);
                                                                                                } else {
                                                                                    // Reached beginning, stop reverse
                                                                                                clearInterval(audioPlayer._reverseInterval);
                                                                                                audioPlayer._reverseInterval = null;
                                                                                                audioPlayer._isReversing = false;
                                                                                            }
                                                                                        }, 50); // Update every 50ms for smooth reverse
                                                                                    } else {
                                                                                    audioPlayer._isReversing = false;
                                                                                    if (audioPlayer._reverseInterval) {
                                                                                            clearInterval(audioPlayer._reverseInterval);
                                                                                            audioPlayer._reverseInterval = null;
                                                                                        }
                                                                                    }
                                                                            }

                                                                                // Update vinyl spin speed and direction - linear and smooth
                                                                            if (disc) {
                                                                                    // Only update if card is playing
                                                                                    if (card.classList.contains('playing')) {
                                                                                        const baseAnimationDuration = 3; // 3 seconds for 1x speed
                                                                                        // Linear relationship: animation duration = base / speed
                                                                                        // Higher speed = shorter duration = faster spin
                                                                                        // This creates a perfect linear correlation between music speed and vinyl speed
                                                                                        const animationDuration = baseAnimationDuration / Math.abs(speed);
                                                                                        const isReversing = speed < 0;

                                                                                        // Use a simpler approach: just update the animation duration
                                                                                        // CSS animations handle the smooth transition automatically
                                                                                        // No need to preserve rotation - the animation continues naturally

                                                                                        // Store the current animation if it exists to maintain continuity
                                                                                        const currentAnimation = disc.style.animation;
                                                                                        const isCurrentlySpinning = currentAnimation && currentAnimation.includes('spin');

                                                                                            if (isCurrentlySpinning) {
                                                                                            // If already spinning, just update the duration smoothly
                                                                                            // CSS will handle the transition naturally
                                                                                                    disc.style.animationPlayState = 'running';
                                                                                            // Extract current animation name and timing
                                                                                            const animationMatch = currentAnimation.match(/(spin\w*)\s+([\d.]+)s/);
                                                                                                if (animationMatch) {
                                                                                            const currentName = animationMatch[1];
                                                                                        const newName = isReversing ? 'spinReverse' : 'spin';
                                                                                        // Only update if direction changed or duration needs update
                                                                                                    if (currentName !== newName || Math.abs(parseFloat(animationMatch[2]) - animationDuration) > 0.01) {
                                                                                                        disc.style.animation = `${newName} ${animationDuration}s linear infinite`;
                                                                                                }
                                                                                            } else {
                                                                                // Fallback: set new animation
                                                                                            disc.style.animation = `spin${isReversing ? 'Reverse' : ''} ${animationDuration}s linear infinite`;
                                                                                    }
                                                                                } else {
                                                                        // Start new animation
                                                                                disc.style.animation = `spin${isReversing ? 'Reverse' : ''} ${animationDuration}s linear infinite`;
                                                                        }
                                                                    }
                                                            }

                                                                // Don't show speed indicator - user doesn't want to see it
                                                        }

                                                        // Easing function for smooth DJ-style speed transition (exponential ease-out)
                                                        function easeOutExpo(t) {
                                                                // Exponential ease-out: starts fast, slows down smoothly
                                                            return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
                                                        }

                                                        // Easing function for smooth DJ-style speed transition (cubic ease-in-out)
                                                        function easeInOutCubic(t) {
                                                                // Smooth start and end, faster in the middle
                                                            return t < 0.5
                                                                ? 4 * t * t * t
                                                                : 1 - Math.pow(-2 * t + 2, 3) / 2;
                                                        }

                                                        // Start smooth speed transition (called on button hold)
                                                        function startSpeedTransition(direction) {
                                                            if (!currentlyPlayingMusic || isSpeedChanging) return;

                                                                // Record when button was pressed
                                                            buttonPressStartTime = Date.now();

                                                            isSpeedChanging = true;
                                                                const startSpeed = currentPlaybackSpeed;
                                                                const targetSpeed = direction === 'forward' ? 15.0 : -3.0;
                                                                const transitionDuration = 2000; // 2 seconds
                                                                const startTime = Date.now();

                                                                // Clear any existing transition
                                                            if (speedTransitionInterval) {
                                                                    clearInterval(speedTransitionInterval);
                                                            }

                                                                // Update speed smoothly over 2 seconds with LINEAR interpolation
                                                                // This ensures vinyl animation increases in speed linearly, matching music
                                                                // Linear means: constant rate of change, no acceleration/deceleration
                                                            speedTransitionInterval = setInterval(() => {
                                                                    const elapsed = Date.now() - startTime;
                                                                    const linearProgress = Math.min(elapsed / transitionDuration, 1); // 0 to 1, pure linear

                                                                    // Pure linear interpolation - smooth, constant rate speed increase
                                                                    // Vinyl animation speed will increase linearly at the same rate as music
                                                                    // Formula: speed(t) = startSpeed + (targetSpeed - startSpeed) * t
                                                                    // This creates a perfect linear relationship between time and speed
                                                                    const newSpeed = startSpeed + (targetSpeed - startSpeed) * linearProgress;
                                                                    currentPlaybackSpeed = newSpeed;

                                                                    // Apply the new speed immediately - this updates both music and vinyl linearly
                                                                    applyPlaybackSpeed(newSpeed);

                                                                    // Stop when target is reached
                                                                    if (linearProgress >= 1) {
                                                                            clearInterval(speedTransitionInterval);
                                                                            speedTransitionInterval = null;
                                                                            isSpeedChanging = false;
                                                                        }
                                                                }, 16); // ~60fps updates for ultra-smooth linear animation
                                                            }

                                                            // Stop speed transition and return to 1x (called on button release)
                                                            function stopSpeedTransition() {
                                                                if (!currentlyPlayingMusic) return;

                                                                    // Check how long button was held
                                                                    const buttonHoldDuration = buttonPressStartTime ? Date.now() - buttonPressStartTime : 0;
                                                                buttonPressStartTime = null;

                                                                    // Clear any existing transition
                                                                if (speedTransitionInterval) {
                                                                        clearInterval(speedTransitionInterval);
                                                                        speedTransitionInterval = null;
                                                                }

                                                                    // Always return to 1x instantly (0 seconds)
                                                                currentPlaybackSpeed = 1.0;
                                                                applyPlaybackSpeed(1.0);
                                                                isSpeedChanging = false;

                                                                    // Fade out speed indicator after reaching 1x
                                                                if (currentlyPlayingMusic) {
                                                                        const speedIndicator = currentlyPlayingMusic.querySelector('.speed-indicator');
                                                                        if (speedIndicator) {
                                                                                setTimeout(() => {
                                                                                        if (speedIndicator) {
                                                                                                speedIndicator.style.opacity = '0';
                                                                                                setTimeout(() => {
                                                                                                        if (speedIndicator) speedIndicator.style.display = 'none';
                                                                                                    }, 1000);
                                                                                                }
                                                                                            }, 1000);
                                                                                        }
                                                                                }
                                                                            }

                                                                            // Create new handler for play/pause
                                                                            musicContainer._musicClickHandler = function(e) {
                                                                                    const skipButton = e.target.closest('.skip-button');
                                                                                    const playButton = e.target.closest('.play-button');

                                                                                    // Skip buttons are handled separately with mousedown/mouseup
                                                                                if (skipButton) {
                                                                                        e.stopPropagation();
                                                                                        return;
                                                                                }

                                                                                if (!playButton) return;

                                                                                e.stopPropagation();
                                                                                    const card = playButton.closest('.record-player-card');
                                                                                if (!card) return;

                                                                                    const youtubeId = card.getAttribute('data-youtube-id');
                                                                                    const playerContainer = card.querySelector('.youtube-player-container');
                                                                                    const isPlaying = card.classList.contains('playing');

                                                                                    // Stop any currently playing card
                                                                                if (currentlyPlayingMusic && currentlyPlayingMusic !== card) {
                                                                                        stopCurrentPlayback();
                                                                                }

                                                                                if (isPlaying) {
                                                                                        // Pause/Stop
                                                                                        const audioPlayer = card.querySelector('.audio-player');
                                                                                        if (audioPlayer && audioPlayer._reverseInterval) {
                                                                                            // Stop reverse interval if active
                                                                                                clearInterval(audioPlayer._reverseInterval);
                                                                                                audioPlayer._reverseInterval = null;
                                                                                                audioPlayer._isReversing = false;
                                                                                            }
                                                                                            stopCurrentPlayback();
                                                                                    } else {
                                                                                    // Play - hidden audio only
                                                                                    playCard(card);
                                                                            }
                                                                        };

                                                                        // Attach click listener for play/pause
                                                                        musicContainer.addEventListener('click', musicContainer._musicClickHandler);

                                                                        // Attach mousedown/mouseup listeners for speed control (hold to change speed)
                                                                        musicContainer.addEventListener('mousedown', function(e) {
                                                                                const skipButton = e.target.closest('.skip-button');
                                                                            if (!skipButton) return;

                                                                            e.stopPropagation();
                                                                            e.preventDefault();

                                                                            if (!currentlyPlayingMusic) return;

                                                                                const action = skipButton.getAttribute('data-action');
                                                                                const direction = action === 'skip-forward' ? 'forward' : 'backward';
                                                                            startSpeedTransition(direction);
                                                                        });

                                                                        musicContainer.addEventListener('mouseup', function(e) {
                                                                                const skipButton = e.target.closest('.skip-button');
                                                                            if (!skipButton) return;

                                                                            e.stopPropagation();
                                                                            e.preventDefault();

                                                                            stopSpeedTransition();
                                                                        });

                                                                        // Also handle mouseleave to stop transition if mouse leaves button
                                                                        musicContainer.addEventListener('mouseleave', function(e) {
                                                                            stopSpeedTransition();
                                                                        });

                                                                        // Touch events for mobile
                                                                        musicContainer.addEventListener('touchstart', function(e) {
                                                                                const skipButton = e.target.closest('.skip-button');
                                                                            if (!skipButton) return;

                                                                            e.stopPropagation();
                                                                            e.preventDefault();

                                                                            if (!currentlyPlayingMusic) return;

                                                                                const action = skipButton.getAttribute('data-action');
                                                                                const direction = action === 'skip-forward' ? 'forward' : 'backward';
                                                                            startSpeedTransition(direction);
                                                                        });

                                                                        musicContainer.addEventListener('touchend', function(e) {
                                                                                const skipButton = e.target.closest('.skip-button');
                                                                            if (!skipButton) return;

                                                                            e.stopPropagation();
                                                                            e.preventDefault();

                                                                            stopSpeedTransition();
                                                                        });
                                                                    }

                                                                    // Initialize category headings parallax effect (slower than scroll)
                                                                    function initializeCategoryHeadingsParallax() {
                                                                        const headings = document.querySelectorAll('.category-section-heading, .category-subheading');
                                                                        if (headings.length === 0) return;

                                                                        // Remove old scroll listener if it exists
                                                                        if (window._categoryHeadingsParallaxHandler) {
                                                                            window.removeEventListener('scroll', window._categoryHeadingsParallaxHandler, { passive: true });
                                                                    }

                                                                    // Store original positions
                                                                    headings.forEach(heading => {
                                                                        if (!heading._originalTop) {
                                                                                const rect = heading.getBoundingClientRect();
                                                                                heading._originalTop = rect.top + window.pageYOffset;
                                                                        }
                                                                    });

                                                                    // Parallax scroll handler - moves slower than scroll (negative parallax)
                                                                    let ticking = false;
                                                                    function handleParallaxScroll() {
                                                                        if (ticking) return;
                                                                        ticking = true;

                                                                        requestAnimationFrame(() => {
                                                                                const scrollY = window.pageYOffset || document.documentElement.scrollTop;
                                                                                const windowHeight = window.innerHeight;

                                                                                headings.forEach(heading => {
                                                                                    const rect = heading.getBoundingClientRect();
                                                                                    const elementTop = rect.top + scrollY;
                                                                                    const elementCenter = elementTop + (rect.height / 2);

                                                                                    // Calculate distance from viewport center
                                                                                    const viewportCenter = scrollY + (windowHeight / 2);
                                                                                    const distanceFromCenter = elementCenter - viewportCenter;

                                                                                    // Negative parallax speed multiplier (moves slower than scroll)
                                                                                    // Negative value means it moves in opposite direction (slower)
                                                                                    const speedMultiplier = -0.05; // Moves 5% slower than scroll (2x less than -0.1)

                                                                                    // Calculate parallax offset (negative = moves up slower)
                                                                                    const parallaxOffset = distanceFromCenter * speedMultiplier;

                                                                                    // Apply parallax transform (moves slower than scroll)
                                                                                        heading.style.transform = `translateY(${parallaxOffset}px)`;
                                                                                });

                                                                                ticking = false;
                                                                        });
                                                                    }

                                                                    // Store handler reference for cleanup
                                                                    window._categoryHeadingsParallaxHandler = handleParallaxScroll;

                                                                    // Add scroll event listener for parallax effect
                                                                    window.addEventListener('scroll', handleParallaxScroll, { passive: true });

                                                                // Initial call to set positions
                                                                handleParallaxScroll();
                                                            }

                                                            // Initialize: Render coffee and music products on page load
                                                            document.addEventListener('DOMContentLoaded', async function() {
                                                                await renderCoffeeProducts();
                                                                await renderMusicProducts();
                                                                await renderArtsProducts();
                                                                await renderFashionProducts();
                                                                await renderCraftsProducts();

                                                                // Initialize category headings parallax after a short delay to ensure DOM is ready
                                                                setTimeout(() => {
                                                                    initializeCategoryHeadingsParallax();
                                                                }, 100);
                                                            });
                                                        })();


// ============================================
// Script block 9
// ============================================

                                                        // Marquee alternating effect on load
                                                        document.addEventListener('DOMContentLoaded', function() {
                                                            const marquee = document.querySelector('marquee');
                                                            if (!marquee) return;

                                                            // Pattern: s2s1s2s1s2s2s1s2s2s1 (10 positions, each 0.5s = 5 seconds total)
                                                            // Situation 1: background white, text red
                                                            // Situation 2: background red, text white
                                                            const pattern = [2, 1, 2, 1, 2, 2, 1, 2, 2, 1];
                                                        let position = 0;

                                                        const changeStyle = function(situation) {
                                                            if (situation === 1) {
                                                                // Situation 1: marquee color white, text color red
                                                                marquee.style.background = '#ffffff';
                                                                marquee.style.color = '#f64b23';
                                                            } else {
                                                        // Situation 2: marquee color red, text color white
                                                        marquee.style.background = '#f64b23';
                                                        marquee.style.color = '#ffffff';
                                                    }
                                                };

                                                const interval = setInterval(function() {
                                                        if (position < pattern.length) {
                                                            changeStyle(pattern[position]);
                                                        position++;
                                                    } else {
                                                clearInterval(interval);
                                                    // After 5 seconds, stay in situation 1
                                                changeStyle(1);
                                            }
                                        }, 500); // 0.5 seconds per position
                                    });