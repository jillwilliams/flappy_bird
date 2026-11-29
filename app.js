//board 
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//bird 
let birdWidth = 34;
let birdHeight = 24;
let birdX = boardWidth / 8;
let birdY = boardHeight / 2;
let birdImg;

let bird = {
    x : birdX,
    y : birdY,
    width : birdWidth,
    height : birdHeight
}

//pipes
let pipeArr = [];
let pipeWidth = 64;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

//game physics
let velocityX = -2; //moving left speed
let velocityY = -3; //bird jump speed
let gravity = 0.4;

let gameOver = false;
let score = 0;

const buttonEl = document.getElementById("fly-birdie");

let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, { passive: false });


window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    //load bird img
    birdImg = new Image();
    birdImg.src = "./images/flappybird.png";
    birdImg.onload = function() {
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    }
    topPipeImg = new Image();
    topPipeImg.src = "./images/toppipe.png";

    bottomPipeImg = new Image();
    bottomPipeImg.src = "./images/bottompipe.png";

    requestAnimationFrame(update);
    setInterval(placePipes,2000);

    if (buttonEl) {
        buttonEl.addEventListener("click", moveBird);
    }
    document.addEventListener("keydown", moveBird);
    document.addEventListener("touchstart", moveBird, { passive: false }); 
}


function update() {

    requestAnimationFrame(update);

    if (gameOver) {
        return;
    }

    context.clearRect(0,0,board.width,board.height);
    
    //update bird
    velocityY += gravity;
    bird.y = Math.max(bird.y + velocityY, 0); //relegate the bird's jumping height
    context.drawImage(birdImg,bird.x,bird.y,bird.width,bird.height);
    
    if (bird.y > board.height) {
        gameOver = true;
    }

    // add pipes
    for (let i = 0; i < pipeArr.length; i++) {
        let pipe = pipeArr[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5;
            pipe.passed = true;
        }

        if (detectCollision(bird, pipe)) {
            gameOver = true;
        }
    }

    // clear past pipes out of the memory
    while (pipeArr.length > 0 && pipeArr[0].x < -pipeWidth) {
        pipeArr.shift(); //removes first pipe out of the array
    }

    //add score
    context.fillStyle = "white";
    context.font = "30px Iceland";
    context.fillText(score, 20, 45);

    if (gameOver) {
        context.fillText("Game Over", 20, 90);
    }
}


function placePipes() {

    if (gameOver) {
        return;
    }

    let randomPipeY = pipeY - pipeHeight / 4 - Math.random() * (pipeHeight / 2);

    let openingSpace = board.height / 3;

    let topPipe = {
        img : topPipeImg,
        x : pipeX,
        y : randomPipeY,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }
    pipeArr.push(topPipe);

    let bottomPipe = {
        img : bottomPipeImg,
        x : pipeX,
        y : randomPipeY + pipeHeight + openingSpace,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }
    pipeArr.push(bottomPipe);
}


function moveBird(e) {
    if (e.type === "touchstart") {
        e.preventDefault(); 
    }

    if (e.code === "Space" || e.code === "ArrowUp" || e.type === "touchstart" || e.type === "click") {
        velocityY = -6;

        //reset game
        if (gameOver) {
            bird.y = birdY;
            pipeArr = [];
            score = 0;
            gameOver = false;
        }
    }
}


function detectCollision(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}



