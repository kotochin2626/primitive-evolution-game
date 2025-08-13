// サウンド管理ライブラリ
class SoundManager {
    constructor() {
        this.sounds = {};
        this.music = {};
        this.currentMusic = null;
        this.masterVolume = 1.0;
        this.soundVolume = 0.7;
        this.musicVolume = 0.5;
        this.isMuted = false;
        
        this.setupAudioContext();
    }
    
    // オーディオコンテキストを設定
    setupAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio APIがサポートされていません');
            this.audioContext = null;
        }
    }
    
    // サウンドエフェクトを読み込み
    loadSound(name, url) {
        return new Promise((resolve, reject) => {
            if (!this.audioContext) {
                reject(new Error('Web Audio APIがサポートされていません'));
                return;
            }
            
            fetch(url)
                .then(response => response.arrayBuffer())
                .then(arrayBuffer => this.audioContext.decodeAudioData(arrayBuffer))
                .then(audioBuffer => {
                    this.sounds[name] = audioBuffer;
                    resolve();
                })
                .catch(reject);
        });
    }
    
    // 音楽を読み込み
    loadMusic(name, url) {
        return new Promise((resolve, reject) => {
            if (!this.audioContext) {
                reject(new Error('Web Audio APIがサポートされていません'));
                return;
            }
            
            fetch(url)
                .then(response => response.arrayBuffer())
                .then(arrayBuffer => this.audioContext.decodeAudioData(arrayBuffer))
                .then(audioBuffer => {
                    this.music[name] = audioBuffer;
                    resolve();
                })
                .catch(reject);
        });
    }
    
    // サウンドエフェクトを再生
    playSound(name, volume = 1.0, loop = false) {
        if (!this.audioContext || this.isMuted || !this.sounds[name]) {
            return null;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = this.sounds[name];
        source.loop = loop;
        
        gainNode.gain.value = volume * this.soundVolume * this.masterVolume;
        
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        
        return { source, gainNode };
    }
    
    // 音楽を再生
    playMusic(name, volume = 1.0, loop = true) {
        if (this.currentMusic) {
            this.stopMusic();
        }
        
        if (!this.audioContext || this.isMuted || !this.music[name]) {
            return null;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = this.music[name];
        source.loop = loop;
        
        gainNode.gain.value = volume * this.musicVolume * this.masterVolume;
        
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        source.start();
        
        this.currentMusic = { source, gainNode, name };
        
        return this.currentMusic;
    }
    
    // 音楽を停止
    stopMusic() {
        if (this.currentMusic) {
            try {
                this.currentMusic.source.stop();
            } catch (e) {
                // 既に停止している場合
            }
            this.currentMusic = null;
        }
    }
    
    // 音楽を一時停止
    pauseMusic() {
        if (this.currentMusic && this.audioContext) {
            this.audioContext.suspend();
        }
    }
    
    // 音楽を再開
    resumeMusic() {
        if (this.currentMusic && this.audioContext) {
            this.audioContext.resume();
        }
    }
    
    // 音量を設定
    setMasterVolume(volume) {
        this.masterVolume = Utility.clamp(volume, 0, 1);
        this.updateVolumes();
    }
    
    setSoundVolume(volume) {
        this.soundVolume = Utility.clamp(volume, 0, 1);
        this.updateVolumes();
    }
    
    setMusicVolume(volume) {
        this.musicVolume = Utility.clamp(volume, 0, 1);
        this.updateVolumes();
    }
    
    // 音量を更新
    updateVolumes() {
        if (this.currentMusic) {
            this.currentMusic.gainNode.gain.value = this.musicVolume * this.masterVolume;
        }
    }
    
    // ミュート切り替え
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.stopMusic();
        }
        return this.isMuted;
    }
    
    // ミュート状態を設定
    setMute(muted) {
        this.isMuted = muted;
        if (muted) {
            this.stopMusic();
        }
    }
    
    // 現在の音楽名を取得
    getCurrentMusic() {
        return this.currentMusic ? this.currentMusic.name : null;
    }
    
    // オーディオコンテキストを再開
    resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    // プリロード用のサウンドリスト
    static get SOUND_LIST() {
        return {
            CLICK: 'click',
            LEVEL_UP: 'levelup',
            BATTLE: 'battle',
            VICTORY: 'victory',
            DEFEAT: 'defeat',
            ITEM_GET: 'itemget',
            GOLD_GET: 'goldget'
        };
    }
    
    // プリロード用の音楽リスト
    static get MUSIC_LIST() {
        return {
            TITLE: 'title',
            FIELD: 'field',
            BATTLE: 'battle',
            VICTORY: 'victory',
            SHOP: 'shop'
        };
    }
}
