const board = document.getElementById('game-board');
const gameOverText = document.getElementById('game-over');
const winMessage = document.getElementById('win-message');
const restartButton = document.getElementById('restart-button');

let tiles = [];
let hasWon = false;

function initGame() {
    tiles = Array(16).fill(0);
    hasWon = false;
    addTile();
    addTile();
    render();
    gameOverText.style.display = 'none';
    winMessage.style.display = 'none';
}

function addTile() {
    let emptyTiles = tiles.map((tile, index) => tile === 0 ? index : -1).filter(index => index !== -1);
    if (emptyTiles.length > 0) {
        let randomIndex = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
        tiles[randomIndex] = Math.random() < 0.9 ? 2 : 4;
    }
}

function render() {
    board.innerHTML = '';
    tiles.forEach((tile, index) => {
        const tileDiv = document.createElement('div');
        tileDiv.classList.add('tile');
        if (tile > 0) {
            tileDiv.textContent = tile;
            tileDiv.setAttribute('data-value', tile);
        }
        board.appendChild(tileDiv);
    });
}

function checkGameOver() {
    // First check if 2048 is reached
    if (!hasWon && tiles.includes(2048)) {
        hasWon = true;
        winMessage.style.display = 'block';
        return;
    }

    // Check if there are any empty cells
    if (tiles.includes(0)) {
        return;
    }

    // Check if any adjacent tiles can be merged
    const size = 4;
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const currentTile = tiles[i * size + j];
            
            // Check right neighbor
            if (j < size - 1 && currentTile === tiles[i * size + j + 1]) {
                return;
            }
            
            // Check bottom neighbor
            if (i < size - 1 && currentTile === tiles[(i + 1) * size + j]) {
                return;
            }
        }
    }

    // If we get here, no moves are possible
    gameOverText.style.display = 'block';
}

function canMerge() {
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
            let index = i * 4 + j;
            if (tiles[index] === tiles[index + 1] || tiles[index] === tiles[index + 4]) {
                return true;
            }
        }
    }
    return false;
}

function moveTiles(direction) {
    let moved = false;
    let score = 0;
    const size = 4;
    
    // Convert 1D array to 2D for easier manipulation
    let grid = [];
    for (let i = 0; i < size; i++) {
        grid[i] = tiles.slice(i * size, (i + 1) * size);
    }

    // Rotate grid to handle all directions uniformly
    if (direction === 'ArrowLeft') {
        // No rotation needed
    } else if (direction === 'ArrowRight') {
        grid = grid.map(row => row.reverse());
    } else if (direction === 'ArrowUp') {
        grid = transpose(grid);
    } else if (direction === 'ArrowDown') {
        grid = transpose(grid);
        grid = grid.map(row => row.reverse());
    }

    // Move and merge tiles
    for (let i = 0; i < size; i++) {
        let row = grid[i].filter(cell => cell !== 0);
        for (let j = 0; j < row.length - 1; j++) {
            if (row[j] === row[j + 1]) {
                row[j] *= 2;
                score += row[j];
                row.splice(j + 1, 1);
                moved = true;
            }
        }
        // Fill with zeros
        while (row.length < size) {
            row.push(0);
        }
        if (grid[i].join(',') !== row.join(',')) {
            moved = true;
        }
        grid[i] = row;
    }

    // Rotate back
    if (direction === 'ArrowRight') {
        grid = grid.map(row => row.reverse());
    } else if (direction === 'ArrowUp') {
        grid = transpose(grid);
    } else if (direction === 'ArrowDown') {
        grid = grid.map(row => row.reverse());
        grid = transpose(grid);
    }

    // Convert back to 1D array
    tiles = grid.flat();

    if (moved) {
        addTile();
        render();
        checkGameOver();
    }
}

function transpose(grid) {
    return grid[0].map((_, i) => grid.map(row => row[i]));
}

document.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        moveTiles(event.key);
    }
});

restartButton.addEventListener('click', initGame);

initGame();
