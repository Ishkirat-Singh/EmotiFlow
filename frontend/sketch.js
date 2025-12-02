let video;
let socket;
let currentEmotion = "neutral";
let emotionScore = 0;
let lastSentTime = 0;
const SEND_INTERVAL = 200; // ms

// Art variables
let particles = [];
let hueVal = 0;
let pg;

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');

    // Setup Webcam
    video = createCapture(VIDEO);
    video.size(320, 240);
    video.hide();
    pg = createGraphics(320, 240);

    // Setup WebSocket
    connectWebSocket();

    colorMode(HSB, 360, 100, 100, 100);
    background(0);
}

function connectWebSocket() {
    socket = new WebSocket("ws://localhost:8000/ws");

    socket.onopen = () => {
        document.getElementById('status').innerText = "Connected";
        document.getElementById('status').style.color = "#0f0";
    };

    socket.onmessage = (event) => {
        let data = JSON.parse(event.data);
        currentEmotion = data.emotion;
        emotionScore = data.score;
        document.getElementById('emotion-display').innerText = currentEmotion;
        updateArtParams(currentEmotion);
    };

    socket.onclose = () => {
        document.getElementById('status').innerText = "Disconnected";
        document.getElementById('status').style.color = "#f00";
        setTimeout(connectWebSocket, 3000); // Reconnect
    };
}

function draw() {
    // Send frame to backend
    if (socket && socket.readyState === WebSocket.OPEN && millis() - lastSentTime > SEND_INTERVAL) {
        pg.image(video, 0, 0, 320, 240);
        let base64 = pg.canvas.toDataURL('image/jpeg', 0.5);
        socket.send(base64);
        lastSentTime = millis();
    }

    // Generative Art Logic
    background(0, 10); // Fade effect

    // Add new particles based on emotion intensity (simulated by score or just constant flow)
    let pCount = map(emotionScore, 0, 1, 1, 5);
    for (let i = 0; i < pCount; i++) {
        particles.push(new Particle(currentEmotion));
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].display();
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }

    // Optional: Draw video feed in corner for debug (can be removed for pure art)
    // image(video, width - 160, height - 120, 160, 120);
}

function updateArtParams(emotion) {
    // This function could set global target variables for smooth transitions
}

class Particle {
    constructor(emotion) {
        this.pos = createVector(random(width), random(height));
        this.vel = createVector(0, 0);
        this.acc = createVector(0, 0);
        this.life = 255;
        this.size = random(5, 15);
        this.emotion = emotion;

        this.initByEmotion();
    }

    initByEmotion() {
        if (this.emotion === 'happy') {
            this.pos = createVector(width / 2, height / 2);
            this.vel = p5.Vector.random2D().mult(random(2, 5));
            this.hue = random(40, 70); // Yellow/Orange
            this.sat = 100;
        } else if (this.emotion === 'sad') {
            this.pos = createVector(random(width), -10);
            this.vel = createVector(0, random(2, 5));
            this.hue = random(200, 240); // Blue
            this.sat = 60;
        } else if (this.emotion === 'angry') {
            this.pos = createVector(width / 2, height / 2);
            this.vel = p5.Vector.random2D().mult(random(5, 10));
            this.hue = random(0, 20); // Red
            this.sat = 100;
        } else if (this.emotion === 'surprise') {
            this.pos = createVector(random(width), random(height));
            this.vel = createVector(random(-2, 2), random(-2, 2));
            this.hue = random(260, 320); // Purple/Pink
            this.sat = 90;
        } else if (this.emotion === 'fear') {
            this.pos = createVector(random(width), random(height));
            this.vel = createVector(random(-5, 5), random(-5, 5));
            this.hue = 0; // Dark/Black (handled in display)
            this.sat = 0;
        } else { // Neutral
            this.pos = createVector(random(width), height + 10);
            this.vel = createVector(0, random(-1, -3));
            this.hue = random(0, 360);
            this.sat = 0; // White/Grey
        }
    }

    update() {
        if (this.emotion === 'angry') {
            this.pos.add(this.vel);
            this.pos.x += random(-5, 5); // Shake
            this.pos.y += random(-5, 5);
        } else if (this.emotion === 'fear') {
            this.pos.add(this.vel);
            this.pos.x += random(-2, 2); // Tremble
        } else {
            this.pos.add(this.vel);
        }

        this.life -= 2;
    }

    display() {
        noStroke();
        fill(this.hue, this.sat, 100, this.life);

        if (this.emotion === 'happy') {
            ellipse(this.pos.x, this.pos.y, this.size);
        } else if (this.emotion === 'sad') {
            rect(this.pos.x, this.pos.y, 2, 20); // Rain drops
        } else if (this.emotion === 'angry') {
            beginShape();
            vertex(this.pos.x, this.pos.y - this.size);
            vertex(this.pos.x + this.size, this.pos.y + this.size);
            vertex(this.pos.x - this.size, this.pos.y + this.size);
            endShape(CLOSE);
        } else if (this.emotion === 'surprise') {
            ellipse(this.pos.x, this.pos.y, this.size * (sin(frameCount * 0.1) + 2)); // Pulsing
        } else {
            ellipse(this.pos.x, this.pos.y, this.size);
        }
    }

    isDead() {
        return this.life <= 0 ||
            this.pos.x < -50 || this.pos.x > width + 50 ||
            this.pos.y < -50 || this.pos.y > height + 50;
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    background(0);
}
