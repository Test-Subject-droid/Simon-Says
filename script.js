// The Objective of this game is to remember the pattern as far as you can

// Step - 1 ---> On Any Key Press Start The Game --> Level 1

// Step - 2 ---> Level 1 + button flash

// Step - 3 ---> Track GameSeq() & UserSeq & check UserSeq == GameSeq or not

// Step - 4 ---> UserSeq == GameSeq - Level up // If doesnt Match Game Over

// -------------------------------------------------------------------------------

// Start Game

let gameSeq = [];
let userSeq = [];

let btns = ["green","red","yellow","blue"];

let started = false;
let level = 0;
let acceptingInput = false;

let h2 = document.querySelector('h2');
let body = document.querySelector('body');

document.addEventListener("keypress" , function () {
    // console.log("Key Pressed");
    if(started == false){
        console.log("Game is Started");
        started = true;

        levelUp();
    }
});

// Flash buttons & Level Up

function gameFlash(btn){
    btn.classList.add("flash");
    setTimeout(function() {
        btn.classList.remove("flash");
    },250);
}

function userFlash(btn){
    btn.classList.add("userFlash");
    setTimeout(function() {
        btn.classList.remove("userFlash");
    },250);
}

function levelUp() {
    userSeq = [];
    level++;
    h2.innerText = `Level ${level}`;

    let randIdx = Math.floor((Math.random() * 4));
    let randColor = btns[randIdx];
    let randBtn = document.querySelector(`.${randColor}`);

    // console.log(randIdx);
    // console.log(randColor);
    // console.log(randBtn);

    gameSeq.push(randColor);
    console.log(gameSeq);

    // Disable input during animation
    acceptingInput = false;

    // flash on choosing random button
    gameFlash(randBtn);

    // Enable input after flash completes
    setTimeout(() => {
        acceptingInput = true;
    }, 250);
}

// Button Event Listners

function checkAns(idx) {
    // console.log("Current Level" , level);

    if(userSeq[idx] == gameSeq[idx]){
        if(userSeq.length == gameSeq.length){
            acceptingInput = false; // Prevent clicks while waiting for next level
            setTimeout(levelUp , 1000);
        }
    } else {
        h2.innerHTML = `Game Over! Your Score was <b>${level}</b> <br> Press Any Key to Start`;
        body.style.backgroundColor = "red";
        setTimeout(function () {
            body.style.backgroundColor = "white";
        },150);
        resetGame();
    }
}

function btnPress(){
    if (!started || !acceptingInput) return;

    let btn = this;
    // console.log(btn);
    userFlash(btn);

    let userColor = btn.getAttribute("id");
    console.log(`User Entered ${userColor}`);
    userSeq.push(userColor);

    checkAns(userSeq.length - 1);
}

let allBtns = document.querySelectorAll('.btn');

for (let btn of allBtns){
    btn.addEventListener("click" , btnPress)
}

function resetGame() {
    started = false;
    gameSeq = [];
    userSeq = [];
    level = 0;
    acceptingInput = false;
}

// Ensure the module can be tested
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        levelUp,
        checkAns,
        btnPress,
        resetGame,
        gameFlash,
        userFlash,
        getGameState: () => ({ gameSeq, userSeq, started, level, acceptingInput }),
        setGameState: (state) => {
            if (state.gameSeq !== undefined) gameSeq = state.gameSeq;
            if (state.userSeq !== undefined) userSeq = state.userSeq;
            if (state.started !== undefined) started = state.started;
            if (state.level !== undefined) level = state.level;
            if (state.acceptingInput !== undefined) acceptingInput = state.acceptingInput;
        }
    };
}
