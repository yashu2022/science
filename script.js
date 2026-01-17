// ===================================
// AI Science Master - Game Logic
// ===================================

// Configuration
const GEMINI_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your Gemini API key
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Game State
const gameState = {
    player: {
        name: '',
        avatar: '🧑‍🔬',
        stats: {
            totalGames: 0,
            totalQuestions: 0,
            correctAnswers: 0,
            longestStreak: 0,
            totalScore: 0,
            topicStats: {}
        }
    },
    currentGame: {
        difficulty: 'easy',
        mode: 'practice',
        score: 0,
        streak: 0,
        currentQuestion: 0,
        correctCount: 0,
        wrongCount: 0,
        speedBonusCount: 0,
        hintsUsed: 0,
        startTime: null,
        questionStartTime: null,
        timeRemaining: null,
        lives: 3,
        questions: []
    },
    settings: {
        darkMode: false,
        soundEnabled: true,
        apiKey: GEMINI_API_KEY
    },
    achievements: [],
    leaderboard: []
};

// Science Questions Database
const scienceQuestions = {
    physics: [
        { question: "A car travels at 60 km/h. How far does it travel in 2 hours?", answer: 120, difficulty: "easy", topic: "Physics" },
        { question: "If a ball is dropped from a height of 20 meters, and gravity is 10 m/s², how long does it take to hit the ground? (Use t = √(2h/g), answer in seconds)", answer: 2, difficulty: "medium", topic: "Physics" },
        { question: "A force of 50 Newtons is applied to an object with mass 10 kg. What is its acceleration in m/s²?", answer: 5, difficulty: "easy", topic: "Physics" },
        { question: "Light travels at 300,000 km/s. How many kilometers does it travel in 5 seconds?", answer: 1500000, difficulty: "hard", topic: "Physics" },
        { question: "An object has a mass of 25 kg. What is its weight on Earth? (g = 10 m/s²)", answer: 250, difficulty: "easy", topic: "Physics" }
    ],
    chemistry: [
        { question: "Water (H₂O) has 2 hydrogen atoms and 1 oxygen atom. How many atoms are in 5 water molecules?", answer: 15, difficulty: "easy", topic: "Chemistry" },
        { question: "Carbon has an atomic number of 6. How many protons does it have?", answer: 6, difficulty: "easy", topic: "Chemistry" },
        { question: "If you mix 50 mL of water with 30 mL of alcohol, what is the total volume in mL?", answer: 80, difficulty: "easy", topic: "Chemistry" },
        { question: "Oxygen makes up about 21% of Earth's atmosphere. If you have 100 liters of air, how many liters are oxygen?", answer: 21, difficulty: "medium", topic: "Chemistry" },
        { question: "A solution has a pH of 7. What is the pH when you add 7 more pH units?", answer: 14, difficulty: "medium", topic: "Chemistry" }
    ],
    biology: [
        { question: "Humans have 206 bones. If you have 2 humans, how many bones in total?", answer: 412, difficulty: "easy", topic: "Biology" },
        { question: "A heart beats 72 times per minute. How many times does it beat in 5 minutes?", answer: 360, difficulty: "easy", topic: "Biology" },
        { question: "A cell divides into 2 cells, then each divides again. How many cells are there now?", answer: 4, difficulty: "easy", topic: "Biology" },
        { question: "If a plant grows 3 cm per week, how tall will it be after 10 weeks (starting from 0)?", answer: 30, difficulty: "easy", topic: "Biology" },
        { question: "DNA has 4 bases. If a strand has 25 bases, and another has 75, what's the total?", answer: 100, difficulty: "medium", topic: "Biology" }
    ],
    earth: [
        { question: "Earth is about 150 million km from the Sun. How far is it in millions of km?", answer: 150, difficulty: "easy", topic: "Earth Science" },
        { question: "A day on Earth is 24 hours. How many hours are in 5 days?", answer: 120, difficulty: "easy", topic: "Earth Science" },
        { question: "If it rains 10 mm on Monday and 15 mm on Tuesday, what's the total rainfall in mm?", answer: 25, difficulty: "easy", topic: "Earth Science" },
        { question: "The Earth's crust is about 30 km thick on land. How thick is it in meters?", answer: 30000, difficulty: "medium", topic: "Earth Science" },
        { question: "A river flows at 5 meters per second. How far does the water travel in 20 seconds?", answer: 100, difficulty: "easy", topic: "Earth Science" }
    ],
    space: [
        { question: "The Moon is about 384,000 km from Earth. How far is it in thousands of km?", answer: 384, difficulty: "medium", topic: "Space" },
        { question: "Mars has 2 moons. Jupiter has 79 moons. How many more moons does Jupiter have?", answer: 77, difficulty: "easy", topic: "Space" },
        { question: "A rocket travels at 8 km per second. How far does it travel in 10 seconds?", answer: 80, difficulty: "easy", topic: "Space" },
        { question: "The Sun is 1.4 million km in diameter. Express this in millions.", answer: 1.4, difficulty: "medium", topic: "Space" },
        { question: "If a planet takes 365 days to orbit the Sun, how many days for 2 orbits?", answer: 730, difficulty: "easy", topic: "Space" }
    ]
};

// Achievement Definitions
const achievementDefinitions = [
    { id: 'first_steps', name: 'First Steps', description: 'Answer your first question correctly', icon: '🎯', condition: (stats) => stats.correctAnswers >= 1 },
    { id: 'quick_thinker', name: 'Quick Thinker', description: 'Get 5 speed bonuses', icon: '⚡', condition: (stats) => stats.speedBonusCount >= 5 },
    { id: 'streak_master', name: 'Streak Master', description: 'Achieve a 10-question streak', icon: '🔥', condition: (stats) => stats.longestStreak >= 10 },
    { id: 'science_genius', name: 'Science Genius', description: 'Score 1000+ points in one game', icon: '🧠', condition: (stats) => stats.highestScore >= 1000 },
    { id: 'persistent', name: 'Persistent Learner', description: 'Play 10 games', icon: '📚', condition: (stats) => stats.totalGames >= 10 },
    { id: 'perfect_score', name: 'Perfect Score', description: 'Complete challenge mode without mistakes', icon: '💯', condition: (stats) => stats.perfectGames >= 1 },
    { id: 'ai_master', name: 'AI Master', description: 'Beat AI Challenge difficulty', icon: '🤖', condition: (stats) => stats.aiChallengeWins >= 1 }
];

// Audio System using Web Audio API
class AudioSystem {
    constructor() {
        this.context = null;
        this.enabled = true;
        this.initAudio();
    }

    initAudio() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    playTone(frequency, duration, type = 'sine') {
        if (!this.enabled || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + duration);
    }

    playCorrect() {
        // Ascending chime
        this.playTone(523.25, 0.1); // C
        setTimeout(() => this.playTone(659.25, 0.1), 100); // E
        setTimeout(() => this.playTone(783.99, 0.2), 200); // G
    }

    playWrong() {
        // Descending buzz
        this.playTone(300, 0.15, 'square');
        setTimeout(() => this.playTone(200, 0.2, 'square'), 150);
    }

    playAchievement() {
        // Fanfare
        this.playTone(523.25, 0.1);
        setTimeout(() => this.playTone(659.25, 0.1), 100);
        setTimeout(() => this.playTone(783.99, 0.1), 200);
        setTimeout(() => this.playTone(1046.50, 0.3), 300);
    }

    playClick() {
        this.playTone(800, 0.05, 'square');
    }

    playTick() {
        this.playTone(1000, 0.05, 'sine');
    }

    playConfetti() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.playTone(800 + Math.random() * 400, 0.1);
            }, i * 100);
        }
    }
}

const audio = new AudioSystem();

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadGameData();
    setupEventListeners();
    createParticles();
    updateAchievementsDisplay();
    updateLeaderboard();
}

// Load saved data from localStorage
function loadGameData() {
    const savedPlayer = localStorage.getItem('scienceGamePlayer');
    const savedSettings = localStorage.getItem('scienceGameSettings');
    const savedAchievements = localStorage.getItem('scienceGameAchievements');
    const savedLeaderboard = localStorage.getItem('scienceGameLeaderboard');

    if (savedPlayer) {
        gameState.player = JSON.parse(savedPlayer);
    }
    if (savedSettings) {
        gameState.settings = JSON.parse(savedSettings);
        applySettings();
    }
    if (savedAchievements) {
        gameState.achievements = JSON.parse(savedAchievements);
    }
    if (savedLeaderboard) {
        gameState.leaderboard = JSON.parse(savedLeaderboard);
    }
}

// Save game data to localStorage
function saveGameData() {
    localStorage.setItem('scienceGamePlayer', JSON.stringify(gameState.player));
    localStorage.setItem('scienceGameSettings', JSON.stringify(gameState.settings));
    localStorage.setItem('scienceGameAchievements', JSON.stringify(gameState.achievements));
    localStorage.setItem('scienceGameLeaderboard', JSON.stringify(gameState.leaderboard));
}

// Apply settings
function applySettings() {
    if (gameState.settings.darkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('darkModeToggle').checked = true;
    }
    audio.enabled = gameState.settings.soundEnabled;
    document.getElementById('soundToggle').checked = gameState.settings.soundEnabled;
}

// Event Listeners
function setupEventListeners() {
    // Start Screen
    document.getElementById('playerName').addEventListener('input', validateStartForm);
    document.querySelectorAll('.avatar-option').forEach(avatar => {
        avatar.addEventListener('click', selectAvatar);
    });
    document.getElementById('startBtn').addEventListener('click', startGame);

    // Difficulty Selection
    document.querySelectorAll('.difficulty-card').forEach(card => {
        card.addEventListener('click', selectDifficulty);
    });
    document.getElementById('backToDifficultyBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('startScreen');
    });

    // Game Mode Selection
    document.querySelectorAll('.game-mode-card').forEach(card => {
        card.addEventListener('click', selectGameMode);
    });
    document.getElementById('backToModeBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('difficultyScreen');
    });

    // Game Screen
    document.getElementById('submitBtn').addEventListener('click', submitAnswer);
    document.getElementById('answerInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submitAnswer();
    });
    document.getElementById('hintBtn').addEventListener('click', getHint);
    document.getElementById('quitGameBtn').addEventListener('click', quitGame);
    document.getElementById('settingsBtn').addEventListener('click', () => {
        audio.playClick();
        document.getElementById('settingsModal').classList.add('active');
    });

    // Results Screen
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('gameModeScreen');
    });
    document.getElementById('viewStatsBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('statsScreen');
        updateStatsDisplay();
    });
    document.getElementById('mainMenuBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('startScreen');
    });

    // Stats Screen
    document.getElementById('backToMenuBtn').addEventListener('click', () => {
        audio.playClick();
        showScreen('startScreen');
    });

    // Settings Modal
    document.getElementById('closeSettings').addEventListener('click', () => {
        audio.playClick();
        document.getElementById('settingsModal').classList.remove('active');
    });
    document.getElementById('darkModeToggle').addEventListener('change', toggleDarkMode);
    document.getElementById('soundToggle').addEventListener('change', toggleSound);
    document.getElementById('saveApiKeyBtn').addEventListener('click', saveApiKey);

    // Click sound for all buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', () => audio.playClick());
    });
}

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Particle Background
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Start Screen Functions
function validateStartForm() {
    const name = document.getElementById('playerName').value.trim();
    const startBtn = document.getElementById('startBtn');
    startBtn.disabled = name.length === 0;
}

function selectAvatar(e) {
    document.querySelectorAll('.avatar-option').forEach(av => av.classList.remove('selected'));
    e.currentTarget.classList.add('selected');
    gameState.player.avatar = e.currentTarget.dataset.avatar;
}

function startGame() {
    const name = document.getElementById('playerName').value.trim();
    if (name) {
        gameState.player.name = name;
        saveGameData();
        showScreen('difficultyScreen');
    }
}

// Difficulty Selection
function selectDifficulty(e) {
    const difficulty = e.currentTarget.dataset.difficulty;
    gameState.currentGame.difficulty = difficulty;
    showScreen('gameModeScreen');
}

// Game Mode Selection
function selectGameMode(e) {
    const mode = e.currentTarget.dataset.mode;
    gameState.currentGame.mode = mode;
    initializeGame();
    showScreen('gameScreen');
}

// Game Initialization
function initializeGame() {
    // Reset game state
    gameState.currentGame.score = 0;
    gameState.currentGame.streak = 0;
    gameState.currentGame.currentQuestion = 0;
    gameState.currentGame.correctCount = 0;
    gameState.currentGame.wrongCount = 0;
    gameState.currentGame.speedBonusCount = 0;
    gameState.currentGame.hintsUsed = 0;
    gameState.currentGame.startTime = Date.now();
    gameState.currentGame.lives = 3;

    // Generate questions
    generateQuestions();

    // Update UI
    updateGameUI();
    loadNextQuestion();

    // Mode-specific setup
    if (gameState.currentGame.mode === 'timeattack') {
        gameState.currentGame.timeRemaining = 60;
        document.getElementById('timerContainer').style.display = 'block';
        document.getElementById('livesContainer').style.display = 'none';
        startTimer();
    } else if (gameState.currentGame.mode === 'challenge') {
        document.getElementById('timerContainer').style.display = 'none';
        document.getElementById('livesContainer').style.display = 'block';
        updateLivesDisplay();
    } else {
        document.getElementById('timerContainer').style.display = 'none';
        document.getElementById('livesContainer').style.display = 'none';
    }

    // Update mascot
    updateMascot("Let's explore science together! 🚀");
}

// Generate Questions
function generateQuestions() {
    const allQuestions = Object.values(scienceQuestions).flat();
    const filteredQuestions = allQuestions.filter(q => {
        const difficulty = gameState.currentGame.difficulty;
        if (difficulty === 'easy') return q.difficulty === 'easy';
        if (difficulty === 'medium') return q.difficulty === 'easy' || q.difficulty === 'medium';
        if (difficulty === 'hard') return q.difficulty === 'medium' || q.difficulty === 'hard';
        return true; // AI challenge includes all
    });

    // Shuffle and select questions
    const shuffled = filteredQuestions.sort(() => Math.random() - 0.5);
    const count = gameState.currentGame.mode === 'challenge' ? 10 : 20;
    gameState.currentGame.questions = shuffled.slice(0, count);
}

// Load Next Question
function loadNextQuestion() {
    const questions = gameState.currentGame.questions;
    const currentIndex = gameState.currentGame.currentQuestion;

    if (currentIndex >= questions.length || 
        (gameState.currentGame.mode === 'challenge' && gameState.currentGame.lives <= 0)) {
        endGame();
        return;
    }

    const question = questions[currentIndex];
    gameState.currentGame.questionStartTime = Date.now();

    // Update UI
    document.getElementById('questionNumber').textContent = `Question ${currentIndex + 1}`;
    document.getElementById('questionTopic').textContent = question.topic;
    document.getElementById('questionText').textContent = question.question;
    document.getElementById('answerInput').value = '';
    document.getElementById('answerInput').focus();
    document.getElementById('hintDisplay').classList.remove('active');
    document.getElementById('hintDisplay').innerHTML = '';
}

// Update Game UI
function updateGameUI() {
    document.getElementById('gameAvatar').textContent = gameState.player.avatar;
    document.getElementById('gameName').textContent = gameState.player.name;
    document.getElementById('scoreDisplay').textContent = gameState.currentGame.score;
    document.getElementById('streakDisplay').textContent = gameState.currentGame.streak;
}

// Timer for Time Attack
function startTimer() {
    const timerInterval = setInterval(() => {
        if (gameState.currentGame.timeRemaining <= 0) {
            clearInterval(timerInterval);
            endGame();
            return;
        }

        gameState.currentGame.timeRemaining--;
        document.getElementById('timerDisplay').textContent = gameState.currentGame.timeRemaining;

        if (gameState.currentGame.timeRemaining <= 10) {
            audio.playTick();
        }
    }, 1000);
}

// Update Lives Display
function updateLivesDisplay() {
    const hearts = '❤️'.repeat(gameState.currentGame.lives);
    document.getElementById('livesDisplay').textContent = hearts || '💔';
}

// Submit Answer
function submitAnswer() {
    const userAnswer = parseFloat(document.getElementById('answerInput').value);
    const currentQuestion = gameState.currentGame.questions[gameState.currentGame.currentQuestion];
    const correctAnswer = currentQuestion.answer;

    if (isNaN(userAnswer)) {
        updateMascot("Please enter a number! 🤔");
        return;
    }

    const isCorrect = Math.abs(userAnswer - correctAnswer) < 0.01; // Allow small floating point differences
    const timeTaken = (Date.now() - gameState.currentGame.questionStartTime) / 1000;
    const isSpeedBonus = timeTaken < 5;

    if (isCorrect) {
        handleCorrectAnswer(isSpeedBonus);
    } else {
        handleWrongAnswer(correctAnswer);
    }

    gameState.currentGame.currentQuestion++;
    
    setTimeout(() => {
        document.getElementById('feedbackOverlay').classList.remove('active');
        loadNextQuestion();
    }, 2000);
}

// Handle Correct Answer
function handleCorrectAnswer(isSpeedBonus) {
    audio.playCorrect();
    gameState.currentGame.correctCount++;
    gameState.currentGame.streak++;

    // Calculate points
    let points = 100;
    const bonuses = [];

    if (gameState.currentGame.streak >= 3) {
        const streakBonus = gameState.currentGame.streak * 10;
        points += streakBonus;
        bonuses.push(`🔥 Streak Bonus: +${streakBonus}`);
    }

    if (isSpeedBonus) {
        points += 50;
        bonuses.push('⚡ Speed Bonus: +50');
        gameState.currentGame.speedBonusCount++;
    }

    if (gameState.currentGame.hintsUsed === 0) {
        points += 25;
        bonuses.push('💡 No-Hint Bonus: +25');
    }

    gameState.currentGame.score += points;
    gameState.currentGame.hintsUsed = 0; // Reset for next question

    // Update UI
    updateGameUI();
    showFeedback(true, bonuses);
    updateMascot("Excellent work! You're a science star! ⭐");

    // Update stats
    if (gameState.currentGame.streak > (gameState.player.stats.longestStreak || 0)) {
        gameState.player.stats.longestStreak = gameState.currentGame.streak;
    }
}

// Handle Wrong Answer
function handleWrongAnswer(correctAnswer) {
    audio.playWrong();
    gameState.currentGame.wrongCount++;
    gameState.currentGame.streak = 0;

    if (gameState.currentGame.mode === 'challenge') {
        gameState.currentGame.lives--;
        updateLivesDisplay();
    }

    updateGameUI();
    showFeedback(false, [], correctAnswer);
    updateMascot("Don't worry! Learning from mistakes makes us stronger! 💪");
}

// Show Feedback
function showFeedback(isCorrect, bonuses = [], correctAnswer = null) {
    const overlay = document.getElementById('feedbackOverlay');
    const icon = document.getElementById('feedbackIcon');
    const text = document.getElementById('feedbackText');
    const bonusesContainer = document.getElementById('feedbackBonuses');

    if (isCorrect) {
        icon.textContent = '✓';
        icon.style.color = '#10b981';
        text.textContent = 'Correct!';
        text.style.color = '#10b981';
        
        bonusesContainer.innerHTML = bonuses.map(bonus => 
            `<div class="bonus-item">${bonus}</div>`
        ).join('');

        if (bonuses.length > 0) {
            audio.playConfetti();
            createConfetti();
        }
    } else {
        icon.textContent = '✗';
        icon.style.color = '#ef4444';
        text.textContent = `Wrong! The answer was ${correctAnswer}`;
        text.style.color = '#ef4444';
        bonusesContainer.innerHTML = '';
    }

    overlay.classList.add('active');
}

// Confetti Animation
function createConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confetti = [];
    const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#10b981', '#fbbf24'];

    for (let i = 0; i < 100; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 5 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confetti.forEach((piece, index) => {
            ctx.fillStyle = piece.color;
            ctx.fillRect(piece.x, piece.y, piece.size, piece.size);
            
            piece.y += piece.speedY;
            piece.x += piece.speedX;
            
            if (piece.y > canvas.height) {
                confetti.splice(index, 1);
            }
        });

        if (confetti.length > 0) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

// Update Mascot
function updateMascot(message) {
    document.getElementById('mascotMessage').textContent = message;
}

// Get AI Hint
async function getHint() {
    const currentQuestion = gameState.currentGame.questions[gameState.currentGame.currentQuestion];
    const hintDisplay = document.getElementById('hintDisplay');
    
    hintDisplay.innerHTML = '<div style="text-align: center;">🤔 Thinking...</div>';
    hintDisplay.classList.add('active');
    gameState.currentGame.hintsUsed++;

    try {
        const hint = await generateAIHint(currentQuestion);
        hintDisplay.innerHTML = `<strong>💡 Hint:</strong> ${hint}`;
    } catch (error) {
        console.error('Error getting hint:', error);
        hintDisplay.innerHTML = `<strong>💡 Hint:</strong> ${generateFallbackHint(currentQuestion)}`;
    }
}

// Generate AI Hint using Gemini API
async function generateAIHint(question) {
    const apiKey = gameState.settings.apiKey || GEMINI_API_KEY;
    
    if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
        return generateFallbackHint(question);
    }

    const prompt = `You are a friendly science tutor for kids. Provide a helpful hint (not the answer) for this question in simple, kid-friendly language. Keep it under 50 words.

Question: ${question.question}

Provide a step-by-step hint that guides them toward the solution without giving the answer directly.`;

    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        throw error;
    }
}

// Fallback hint when API is not available
function generateFallbackHint(question) {
    const hints = [
        "Break the problem into smaller steps! What information do you have?",
        "Look for the key numbers in the question. What operation do you need?",
        "Think about what the question is asking. What formula might help?",
        "Try writing down what you know first, then think about how to solve it!",
        "Remember: read carefully and identify what you need to find!"
    ];
    return hints[Math.floor(Math.random() * hints.length)];
}

// End Game
function endGame() {
    // Update player stats
    gameState.player.stats.totalGames++;
    gameState.player.stats.totalQuestions += gameState.currentGame.correctCount + gameState.currentGame.wrongCount;
    gameState.player.stats.correctAnswers += gameState.currentGame.correctCount;
    gameState.player.stats.totalScore += gameState.currentGame.score;

    if (!gameState.player.stats.highestScore || gameState.currentGame.score > gameState.player.stats.highestScore) {
        gameState.player.stats.highestScore = gameState.currentGame.score;
    }

    if (!gameState.player.stats.speedBonusCount) {
        gameState.player.stats.speedBonusCount = 0;
    }
    gameState.player.stats.speedBonusCount += gameState.currentGame.speedBonusCount;

    // Check for perfect game
    if (gameState.currentGame.mode === 'challenge' && gameState.currentGame.wrongCount === 0) {
        if (!gameState.player.stats.perfectGames) gameState.player.stats.perfectGames = 0;
        gameState.player.stats.perfectGames++;
    }

    // Check for AI challenge win
    if (gameState.currentGame.difficulty === 'ai' && gameState.currentGame.score > 500) {
        if (!gameState.player.stats.aiChallengeWins) gameState.player.stats.aiChallengeWins = 0;
        gameState.player.stats.aiChallengeWins++;
    }

    // Update leaderboard
    updateLeaderboardEntry();

    // Check achievements
    const newAchievements = checkAchievements();

    // Save data
    saveGameData();

    // Show results
    showResults(newAchievements);
}

// Show Results
function showResults(newAchievements) {
    document.getElementById('finalScore').textContent = gameState.currentGame.score;
    document.getElementById('correctAnswers').textContent = gameState.currentGame.correctCount;
    document.getElementById('bestStreak').textContent = gameState.currentGame.streak;
    document.getElementById('speedBonuses').textContent = gameState.currentGame.speedBonusCount;

    const achievementsContainer = document.getElementById('newAchievements');
    if (newAchievements.length > 0) {
        achievementsContainer.innerHTML = '<h3 style="color: white; margin-bottom: 1rem;">🎉 New Achievements!</h3>' +
            newAchievements.map(ach => `
                <div class="achievement-unlock">
                    <div style="font-size: 2rem;">${ach.icon}</div>
                    <div style="font-weight: 600; color: white;">${ach.name}</div>
                    <div style="font-size: 0.875rem; color: rgba(255,255,255,0.9);">${ach.description}</div>
                </div>
            `).join('');
        
        audio.playAchievement();
        createConfetti();
    } else {
        achievementsContainer.innerHTML = '';
    }

    showScreen('resultsScreen');
}

// Check Achievements
function checkAchievements() {
    const newAchievements = [];
    
    achievementDefinitions.forEach(def => {
        if (!gameState.achievements.includes(def.id) && def.condition(gameState.player.stats)) {
            gameState.achievements.push(def.id);
            newAchievements.push(def);
        }
    });

    return newAchievements;
}

// Update Achievements Display
function updateAchievementsDisplay() {
    const container = document.getElementById('achievementsGrid');
    if (!container) return;

    container.innerHTML = achievementDefinitions.map(ach => {
        const unlocked = gameState.achievements.includes(ach.id);
        return `
            <div class="achievement-badge ${unlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${ach.icon}</div>
                <span class="achievement-name">${ach.name}</span>
                <span class="achievement-description">${ach.description}</span>
            </div>
        `;
    }).join('');
}

// Update Leaderboard Entry
function updateLeaderboardEntry() {
    const entry = {
        name: gameState.player.name,
        avatar: gameState.player.avatar,
        score: gameState.currentGame.score,
        date: new Date().toISOString()
    };

    gameState.leaderboard.push(entry);
    gameState.leaderboard.sort((a, b) => b.score - a.score);
    gameState.leaderboard = gameState.leaderboard.slice(0, 10); // Keep top 10
}

// Update Leaderboard Display
function updateLeaderboard() {
    const container = document.getElementById('leaderboardList');
    if (!container) return;

    if (gameState.leaderboard.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 2rem; color: rgba(255,255,255,0.7);">No scores yet. Be the first!</div>';
        return;
    }

    container.innerHTML = gameState.leaderboard.map((entry, index) => `
        <div class="leaderboard-item">
            <div class="leaderboard-rank ${index < 3 ? 'top-3' : ''}">${index + 1}</div>
            <div class="leaderboard-avatar">${entry.avatar}</div>
            <div class="leaderboard-info">
                <div class="leaderboard-name">${entry.name}</div>
            </div>
            <div class="leaderboard-score">${entry.score}</div>
        </div>
    `).join('');
}

// Update Stats Display
function updateStatsDisplay() {
    const stats = gameState.player.stats;
    
    document.getElementById('totalGames').textContent = stats.totalGames || 0;
    document.getElementById('totalCorrect').textContent = stats.correctAnswers || 0;
    
    const accuracy = stats.totalQuestions > 0 
        ? Math.round((stats.correctAnswers / stats.totalQuestions) * 100) 
        : 0;
    document.getElementById('accuracy').textContent = accuracy + '%';
    
    const avgScore = stats.totalGames > 0 
        ? Math.round(stats.totalScore / stats.totalGames) 
        : 0;
    document.getElementById('avgScore').textContent = avgScore;
    
    document.getElementById('longestStreak').textContent = stats.longestStreak || 0;
    document.getElementById('favoriteTopic').textContent = 'Science'; // Could be calculated from topic stats

    updateAchievementsDisplay();
    updateLeaderboard();
}

// Quit Game
function quitGame() {
    if (confirm('Are you sure you want to quit? Your progress will be lost.')) {
        showScreen('startScreen');
    }
}

// Settings Functions
function toggleDarkMode(e) {
    gameState.settings.darkMode = e.target.checked;
    document.body.classList.toggle('dark-mode', e.target.checked);
    saveGameData();
}

function toggleSound(e) {
    gameState.settings.soundEnabled = e.target.checked;
    audio.enabled = e.target.checked;
    saveGameData();
}

function saveApiKey() {
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    if (apiKey) {
        gameState.settings.apiKey = apiKey;
        saveGameData();
        alert('API key saved successfully!');
        document.getElementById('apiKeyInput').value = '';
    }
}
