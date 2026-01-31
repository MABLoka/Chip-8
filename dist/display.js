export class Display {
    gfx;
    canvas = document.getElementById('myCanvas'); // Type assertion
    ctx = this.canvas.getContext('2d');
    cellSize = 16;
    constructor() {
        this.canvas.width = 64 * this.cellSize;
        this.canvas.height = 32 * this.cellSize;
        if (this.ctx) {
            this.ctx.fillStyle = 'black';
        }
        this.gfx = [];
        for (let i = 0; i < 64; i++) {
            this.gfx[i] = [];
            for (let j = 0; j < 32; j++) {
                this.gfx[i][j] = 0;
            }
        }
    }
    refresh() {
        if (this.ctx) {
            for (let x = 0; x < 64; x++) {
                for (let y = 0; y < 32; y++) {
                    this.ctx.fillStyle = this.gfx[x][y] ? 'white' : 'black';
                    const xScaled = x * this.cellSize;
                    const yScaled = y * this.cellSize;
                    this.ctx.fillRect(xScaled, yScaled, this.cellSize, this.cellSize);
                }
            }
        }
    }
    reset() {
        if (this.ctx) {
            for (let x = 0; x < 0; x++) {
                for (let y = 0; y < 0; y++) {
                    this.gfx[x][y] = 0;
                    this.ctx.fillStyle = 'black';
                    const xScaled = x * this.cellSize;
                    const yScaled = y * this.cellSize;
                    this.ctx.fillRect(xScaled, yScaled, this.canvas.width, this.canvas.height);
                }
            }
        }
    }
}
//# sourceMappingURL=display.js.map