// FPS管理ライブラリ
class FPSManager {
    constructor() {
        this.fps = 0;
        this.frames = 0;
        this.lastTime = performance.now();
        this.targetFPS = 60;
        this.frameTime = 1000 / this.targetFPS;
        this.lastFrameTime = 0;
    }
    
    // FPSを更新
    update() {
        this.frames++;
        const currentTime = performance.now();
        
        if (currentTime >= this.lastTime + 1000) {
            this.fps = this.frames;
            this.frames = 0;
            this.lastTime = currentTime;
        }
        
        return this.fps;
    }
    
    // フレーム制限を適用
    limitFrameRate() {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        
        if (deltaTime < this.frameTime) {
            return false; // まだ次のフレームの時間ではない
        }
        
        this.lastFrameTime = currentTime;
        return true; // 次のフレームの時間
    }
    
    // 現在のFPSを取得
    getFPS() {
        return this.fps;
    }
    
    // 目標FPSを設定
    setTargetFPS(target) {
        this.targetFPS = target;
        this.frameTime = 1000 / target;
    }
    
    // デルタタイムを計算
    getDeltaTime() {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        return deltaTime / 1000; // 秒単位で返す
    }
}
