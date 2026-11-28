(() => {
  const MOVES = ["rock", "paper", "scissors"];

  const MOVE_LABELS = {
    rock: "Rock",
    paper: "Paper",
    scissors: "Scissors",
  };

  // Key beats value
  const BEATS = {
    rock: "scissors",
    paper: "rock",
    scissors: "paper",
  };

  // Value beats key
  const LOSES_TO = {
    rock: "paper",
    paper: "scissors",
    scissors: "rock",
  };

  // As difficulty increases, the user's chance of winning strictly decreases
  const DIFFICULTIES = {
    easy: {
      winChance: 0.55,
      tieChance: 0.25,
      hint: "Easy: Higher chance to win (~55% win rate)",
    },
    medium: {
      winChance: 1 / 3,
      tieChance: 1 / 3,
      hint: "Medium: Fair random odds (~33% win rate)",
    },
    hard: {
      winChance: 0.18,
      tieChance: 0.24,
      hint: "Hard: Lower chance to win (~18% win rate)",
    },
  };

  // Clean inline SVGs facing right (computer side mirrors horizontally via CSS)
  const HAND_SVGS = {
    rock: `
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
          <!-- Wrist / cuff -->
          <rect x="10" y="38" width="18" height="32" rx="6" fill="#38bdf8" />
          <!-- Closed fist palm -->
          <rect x="24" y="30" width="54" height="44" rx="18" fill="#fbbf24" />
          <!-- Curled fingers -->
          <rect x="52" y="28" width="28" height="12" rx="6" fill="#fcd34d" />
          <rect x="55" y="40" width="27" height="11" rx="5.5" fill="#fcd34d" />
          <rect x="54" y="51" width="25" height="11" rx="5.5" fill="#fcd34d" />
          <rect x="50" y="62" width="23" height="11" rx="5.5" fill="#fcd34d" />
          <!-- Thumb tucked across -->
          <path d="M34 32 C42 22, 58 24, 58 35 C58 43, 44 45, 36 42 Z" fill="#f59e0b" />
        </g>
      </svg>
    `,
    paper: `
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
          <!-- Wrist / cuff -->
          <rect x="8" y="42" width="16" height="30" rx="6" fill="#38bdf8" />
          <!-- Open palm -->
          <path d="M22 40 L48 34 L48 74 L22 70 Z" fill="#fbbf24" />
          <!-- Thumb pointing up -->
          <path d="M26 42 C24 24, 34 18, 39 24 C42 28, 39 38, 36 42" fill="#f59e0b" />
          <!-- Four extended fingers -->
          <rect x="44" y="24" width="42" height="11" rx="5.5" fill="#fcd34d" />
          <rect x="46" y="36" width="46" height="11" rx="5.5" fill="#fcd34d" />
          <rect x="46" y="48" width="44" height="11" rx="5.5" fill="#fcd34d" />
          <rect x="43" y="60" width="36" height="11" rx="5.5" fill="#fcd34d" />
        </g>
      </svg>
    `,
    scissors: `
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g stroke="#0f172a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
          <!-- Wrist / cuff -->
          <rect x="8" y="42" width="16" height="30" rx="6" fill="#38bdf8" />
          <!-- Palm -->
          <rect x="22" y="36" width="36" height="38" rx="14" fill="#fbbf24" />
          <!-- Two extended fingers in V-shape -->
          <rect x="48" y="28" width="42" height="11" rx="5.5" transform="rotate(-14 48 33)" fill="#fcd34d" />
          <rect x="48" y="44" width="42" height="11" rx="5.5" transform="rotate(10 48 49)" fill="#fcd34d" />
          <!-- Curled ring & pinky fingers -->
          <rect x="46" y="55" width="22" height="10" rx="5" fill="#f59e0b" />
          <rect x="43" y="64" width="20" height="10" rx="5" fill="#f59e0b" />
          <!-- Thumb -->
          <path d="M32 38 C38 28, 52 30, 52 40 C52 46, 40 48, 34 45 Z" fill="#f59e0b" />
        </g>
      </svg>
    `,
  };

  // State
  let currentDifficulty = "easy";
  let isAnimating = false;
  const scores = {
    wins: 0,
    losses: 0,
    ties: 0,
  };

  // DOM Elements
  const diffButtons = document.querySelectorAll(".diff-btn");
  const difficultyHint = document.getElementById("difficulty-hint");
  const winsEl = document.getElementById("wins-count");
  const lossesEl = document.getElementById("losses-count");
  const tiesEl = document.getElementById("ties-count");
  const userCard = document.getElementById("user-card");
  const computerCard = document.getElementById("computer-card");
  const userHand = document.getElementById("user-hand");
  const computerHand = document.getElementById("computer-hand");
  const userChoiceLabel = document.getElementById("user-choice-label");
  const computerChoiceLabel = document.getElementById("computer-choice-label");
  const resultBanner = document.getElementById("result-banner");
  const moveButtons = document.querySelectorAll(".move-btn");
  const resetBtn = document.getElementById("reset-btn");

  function init() {
    // Render button icons
    document.querySelectorAll(".move-icon").forEach((el) => {
      const move = el.dataset.icon;
      el.innerHTML = HAND_SVGS[move];
    });

    // Show initial resting fists
    userHand.innerHTML = HAND_SVGS.rock;
    computerHand.innerHTML = HAND_SVGS.rock;

    // Bind difficulty buttons
    diffButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isAnimating) return;
        setDifficulty(btn.dataset.level);
      });
    });

    // Bind move buttons
    moveButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isAnimating) return;
        playRound(btn.dataset.move);
      });
    });

    // Bind reset button
    resetBtn.addEventListener("click", () => {
      if (isAnimating) return;
      resetGame();
    });

    // Keyboard shortcuts (R, P, S)
    document.addEventListener("keydown", (event) => {
      if (isAnimating) return;
      const key = event.key.toLowerCase();
      if (key === "r") playRound("rock");
      if (key === "p") playRound("paper");
      if (key === "s") playRound("scissors");
    });
  }

  function setDifficulty(level) {
    if (!DIFFICULTIES[level]) return;
    currentDifficulty = level;
    diffButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.level === level);
    });
    difficultyHint.textContent = DIFFICULTIES[level].hint;
  }

  function pickComputerMove(userMove) {
    const config = DIFFICULTIES[currentDifficulty];
    const roll = Math.random();

    if (roll < config.winChance) {
      return BEATS[userMove];
    }
    if (roll < config.winChance + config.tieChance) {
      return userMove;
    }
    return LOSES_TO[userMove];
  }

  function getOutcome(userMove, computerMove) {
    if (userMove === computerMove) return "tie";
    return BEATS[userMove] === computerMove ? "win" : "lose";
  }

  function setControlsDisabled(disabled) {
    moveButtons.forEach((btn) => {
      btn.disabled = disabled;
    });
    diffButtons.forEach((btn) => {
      btn.disabled = disabled;
    });
    resetBtn.disabled = disabled;
  }

  function clearArenaHighlights() {
    userCard.classList.remove("winner", "loser", "tie");
    computerCard.classList.remove("winner", "loser", "tie");
    resultBanner.classList.remove("win", "lose", "tie");
    userHand.classList.remove("shaking-user", "revealed");
    computerHand.classList.remove("shaking-computer", "revealed");
  }

  function playRound(userMove) {
    if (!MOVES.includes(userMove)) return;

    isAnimating = true;
    setControlsDisabled(true);
    clearArenaHighlights();

    // Start with closed fists moving up and down before showing choices
    userHand.innerHTML = HAND_SVGS.rock;
    computerHand.innerHTML = HAND_SVGS.rock;
    userChoiceLabel.textContent = "...";
    computerChoiceLabel.textContent = "...";
    resultBanner.textContent = "Rock... Paper... Scissors...";

    // Force reflow so the shake animation replays cleanly on every round
    void userHand.offsetWidth;
    userHand.classList.add("shaking-user");
    computerHand.classList.add("shaking-computer");

    const computerMove = pickComputerMove(userMove);
    let revealed = false;

    const revealChoices = () => {
      if (revealed) return;
      revealed = true;

      userHand.classList.remove("shaking-user");
      computerHand.classList.remove("shaking-computer");

      userHand.innerHTML = HAND_SVGS[userMove];
      computerHand.innerHTML = HAND_SVGS[computerMove];
      userHand.classList.add("revealed");
      computerHand.classList.add("revealed");

      userChoiceLabel.textContent = MOVE_LABELS[userMove];
      computerChoiceLabel.textContent = MOVE_LABELS[computerMove];

      const outcome = getOutcome(userMove, computerMove);
      updateResult(outcome, userMove, computerMove);

      isAnimating = false;
      setControlsDisabled(false);
    };

    userHand.addEventListener("animationend", revealChoices, { once: true });
    // Safety fallback if animations are disabled in OS/browser
    setTimeout(revealChoices, 950);
  }

  function updateResult(outcome, userMove, computerMove) {
    const userLabel = MOVE_LABELS[userMove];
    const compLabel = MOVE_LABELS[computerMove];

    if (outcome === "win") {
      scores.wins += 1;
      winsEl.textContent = String(scores.wins);
      userCard.classList.add("winner");
      computerCard.classList.add("loser");
      resultBanner.classList.add("win");
      resultBanner.textContent = `You Win! ${userLabel} beats ${compLabel}.`;
    } else if (outcome === "lose") {
      scores.losses += 1;
      lossesEl.textContent = String(scores.losses);
      userCard.classList.add("loser");
      computerCard.classList.add("winner");
      resultBanner.classList.add("lose");
      resultBanner.textContent = `You Lose! ${compLabel} beats ${userLabel}.`;
    } else {
      scores.ties += 1;
      tiesEl.textContent = String(scores.ties);
      userCard.classList.add("tie");
      computerCard.classList.add("tie");
      resultBanner.classList.add("tie");
      resultBanner.textContent = `It's a Tie! Both chose ${userLabel}.`;
    }
  }

  function resetGame() {
    scores.wins = 0;
    scores.losses = 0;
    scores.ties = 0;
    winsEl.textContent = "0";
    lossesEl.textContent = "0";
    tiesEl.textContent = "0";

    clearArenaHighlights();
    userHand.innerHTML = HAND_SVGS.rock;
    computerHand.innerHTML = HAND_SVGS.rock;
    userChoiceLabel.textContent = "Ready";
    computerChoiceLabel.textContent = "Ready";
    resultBanner.textContent = "Choose Rock, Paper, or Scissors to start!";
  }

  init();
})();
