// Canvas設定ライブラリ
class CanvasManager {
    constructor(canvasId, width = 800, height = 600) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error(`Canvas with id '${canvasId}' not found`);
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.width = width;
        this.height = height;
        
        this.setupCanvas();
        this.setupResizeHandler();
    }
    
    // Canvasの初期設定
    setupCanvas() {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        // 高解像度ディスプレイ対応
        const devicePixelRatio = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        this.canvas.width = rect.width * devicePixelRatio;
        this.canvas.height = rect.height * devicePixelRatio;
        
        this.ctx.scale(devicePixelRatio, devicePixelRatio);
        
        // 描画品質設定
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }
    
    // リサイズハンドラーを設定
    setupResizeHandler() {
        window.addEventListener('resize', () => {
            this.resize();
        });
    }
    
    // Canvasをリサイズ
    resize() {
        const rect = this.canvas.getBoundingClientRect();
        const devicePixelRatio = window.devicePixelRatio || 1;
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        this.canvas.width = rect.width * devicePixelRatio;
        this.canvas.height = rect.height * devicePixelRatio;
        
        this.ctx.scale(devicePixelRatio, devicePixelRatio);
    }
    
    // Canvasをクリア
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
    
    // 背景を塗りつぶし
    fillBackground(color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    // グラデーション背景を設定
    setGradientBackground(startColor, endColor, direction = 'vertical') {
        let gradient;
        
        if (direction === 'vertical') {
            gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        } else {
            gradient = this.ctx.createLinearGradient(0, 0, this.width, 0);
        }
        
        gradient.addColorStop(0, startColor);
        gradient.addColorStop(1, endColor);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    // テキストを描画
    drawText(text, x, y, options = {}) {
        const {
            font = '16px Arial',
            color = '#000000',
            align = 'left',
            baseline = 'top'
        } = options;
        
        this.ctx.font = font;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = baseline;
        
        this.ctx.fillText(text, x, y);
    }
    
    // 画像を描画
    drawImage(image, x, y, width, height) {
        if (image && image.complete) {
            this.ctx.drawImage(image, x, y, width, height);
        }
    }
    
    // 円を描画
    drawCircle(x, y, radius, options = {}) {
        const {
            fillColor = null,
            strokeColor = '#000000',
            lineWidth = 1
        } = options;
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        
        if (fillColor) {
            this.ctx.fillStyle = fillColor;
            this.ctx.fill();
        }
        
        if (strokeColor) {
            this.ctx.strokeStyle = strokeColor;
            this.ctx.lineWidth = lineWidth;
            this.ctx.stroke();
        }
    }
    
    // 矩形を描画
    drawRect(x, y, width, height, options = {}) {
        const {
            fillColor = null,
            strokeColor = '#000000',
            lineWidth = 1
        } = options;
        
        if (fillColor) {
            this.ctx.fillStyle = fillColor;
            this.ctx.fillRect(x, y, width, height);
        }
        
        if (strokeColor) {
            this.ctx.strokeStyle = strokeColor;
            this.ctx.lineWidth = lineWidth;
            this.ctx.strokeRect(x, y, width, height);
        }
    }
    
    // 線を描画
    drawLine(startX, startY, endX, endY, options = {}) {
        const {
            color = '#000000',
            lineWidth = 1,
            lineCap = 'round'
        } = options;
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.lineCap = lineCap;
        
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
    }
    
    // 透明度を設定
    setAlpha(alpha) {
        this.ctx.globalAlpha = Utility.clamp(alpha, 0, 1);
    }
    
    // 透明度をリセット
    resetAlpha() {
        this.ctx.globalAlpha = 1.0;
    }
    
    // 回転を設定
    rotate(angle, centerX, centerY) {
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(angle);
        this.ctx.translate(-centerX, -centerY);
    }
    
    // 回転をリセット
    resetRotation() {
        this.ctx.restore();
    }
    
    // クリッピング領域を設定
    setClip(x, y, width, height) {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.rect(x, y, width, height);
        this.ctx.clip();
    }
    
    // クリッピング領域をリセット
    resetClip() {
        this.ctx.restore();
    }
    
    // Canvasの幅を取得
    getWidth() {
        return this.width;
    }
    
    // Canvasの高さを取得
    getHeight() {
        return this.height;
    }
    
    // コンテキストを取得
    getContext() {
        return this.ctx;
    }
}
