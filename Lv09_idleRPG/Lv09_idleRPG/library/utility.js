// ユーティリティ関数ライブラリ
class Utility {
    // ランダムな数値を生成
    static random(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    
    // パーセンテージを計算
    static percentage(value, total) {
        return Math.round((value / total) * 100);
    }
    
    // 数値をカンマ区切りでフォーマット
    static formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    
    // 時間をフォーマット（秒 → 分:秒）
    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // 配列からランダムな要素を選択
    static randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
    
    // 確率判定（パーセンテージ）
    static chance(percentage) {
        return Math.random() * 100 < percentage;
    }
    
    // 数値を指定範囲内に制限
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
    
    // 線形補間
    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }
    
    // デバウンス関数
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // ローカルストレージの操作
    static saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('保存に失敗しました:', e);
            return false;
        }
    }
    
    static loadFromStorage(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('読み込みに失敗しました:', e);
            return null;
        }
    }
    
    // ログ出力
    static log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        console.log(`[${timestamp}] ${message}`);
        
        // DOMにも表示
        const logArea = document.getElementById('logArea');
        if (logArea) {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${type}`;
            logEntry.textContent = `[${timestamp}] ${message}`;
            logArea.appendChild(logEntry);
            logArea.scrollTop = logArea.scrollHeight;
            
            // ログが多すぎる場合は古いものを削除
            while (logArea.children.length > 100) {
                logArea.removeChild(logArea.firstChild);
            }
        }
    }
    
    // アニメーション用のイージング関数
    static easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
    
    static easeOut(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    static easeIn(t) {
        return t * t * t;
    }
}
