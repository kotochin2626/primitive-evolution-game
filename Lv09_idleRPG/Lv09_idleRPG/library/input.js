// 入力管理ライブラリ
class InputManager {
    constructor() {
        this.keys = {};
        this.mouse = {
            x: 0,
            y: 0,
            left: false,
            right: false
        };
        this.touches = [];
        
        this.setupEventListeners();
    }
    
    // イベントリスナーを設定
    setupEventListeners() {
        // キーボードイベント
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // マウスイベント
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        document.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouse.left = true;
            if (e.button === 2) this.mouse.right = true;
        });
        
        document.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.left = false;
            if (e.button === 2) this.mouse.right = false;
        });
        
        // タッチイベント
        document.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touches = Array.from(e.touches).map(touch => ({
                id: touch.identifier,
                x: touch.clientX,
                y: touch.clientY
            }));
        });
        
        document.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.touches = Array.from(e.touches).map(touch => ({
                id: touch.identifier,
                x: touch.clientX,
                y: touch.clientY
            }));
        });
        
        document.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.touches = [];
        });
        
        // コンテキストメニューを無効化
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    // キーが押されているかチェック
    isKeyPressed(keyCode) {
        return this.keys[keyCode] || false;
    }
    
    // キーが押された瞬間をチェック
    isKeyJustPressed(keyCode) {
        if (this.keys[keyCode]) {
            this.keys[keyCode] = false;
            return true;
        }
        return false;
    }
    
    // マウスボタンが押されているかチェック
    isMousePressed(button = 'left') {
        return button === 'left' ? this.mouse.left : this.mouse.right;
    }
    
    // マウス位置を取得
    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }
    
    // タッチ情報を取得
    getTouches() {
        return this.touches;
    }
    
    // 特定のキーの組み合わせをチェック
    isKeyCombination(keyCodes) {
        return keyCodes.every(keyCode => this.isKeyPressed(keyCode));
    }
    
    // 入力状態をリセット
    reset() {
        this.keys = {};
        this.mouse.left = false;
        this.mouse.right = false;
        this.touches = [];
    }
    
    // キーコードの定数
    static get KEY_CODES() {
        return {
            ARROW_UP: 'ArrowUp',
            ARROW_DOWN: 'ArrowDown',
            ARROW_LEFT: 'ArrowLeft',
            ARROW_RIGHT: 'ArrowRight',
            SPACE: 'Space',
            ENTER: 'Enter',
            ESCAPE: 'Escape',
            SHIFT: 'ShiftLeft',
            CTRL: 'ControlLeft',
            ALT: 'AltLeft'
        };
    }
}
