// 原始人進化放置ゲーム
class PrimitiveEvolutionGame {
    constructor() {
        this.resources = { food: 0, wood: 0, stone: 0, fire: 0, water: 0 };
        this.stats = { population: 1, technology: 0, happiness: 50, days: 1 };
        this.evolution = { 
            shelter: false, 
            tools: false, 
            farming: false, 
            well: false,
            mine: false,
            sawmill: false,
            waterwheel: false,
            forge: false
        };
        this.ai = { gathering: true, building: true, research: true };
        this.productionRates = { food: 1, wood: 1, stone: 1, fire: 0, water: 1 };
        
        // 環境適応システム
        this.environment = {
            type: 'forest', // forest, desert, cold, water
            temperature: 20,
            humidity: 70,
            pressure: 1.0
        };
        
        this.adaptations = {
            body: { shape: 'humanoid', size: 1.0, color: 'brown' },
            organs: {
                respiratory: 'lungs', // lungs, gills, special
                movement: 'legs',     // legs, wings, fins, tentacles
                sensory: 'eyes',      // eyes, ears, touch, special
                defense: 'none'       // shell, spikes, poison, camouflage
            },
            abilities: {
                heatResistance: 0,
                coldResistance: 0,
                waterBreathing: 0,
                flight: 0,
                swimming: 0,
                climbing: 0
            }
        };
        
        // アニメーション関連
        this.canvas = null;
        this.ctx = null;
        this.primitive = {
            x: 50,
            y: 200,
            width: 30,
            height: 50,
            speed: 1,
            direction: 1, // 1: 右, -1: 左
            state: 'idle', // idle, walking, gathering, building
            animationFrame: 0
        };
        this.worldResources = {
            trees: [{x: 100, y: 180, size: 40}, {x: 300, y: 190, size: 35}, {x: 500, y: 185, size: 45}],
            stones: [{x: 150, y: 200, size: 25}, {x: 400, y: 195, size: 30}],
            berries: [{x: 80, y: 220, size: 15}, {x: 250, y: 225, size: 12}, {x: 450, y: 218, size: 18}]
        };
        
        this.setupEventListeners();
        this.setupCanvas();
        this.loadGame(); // ゲームデータを読み込み
        this.updateUI();
        this.updateEvolutionTree();
        this.startGameLoop();
        this.autoSave(); // 自動保存を開始
        this.log('原始人の冒険が始まりました！', 'info');
    }
    
    setupEventListeners() {
        document.getElementById('gather-food').addEventListener('click', () => this.gatherResource('food', 5));
        document.getElementById('gather-wood').addEventListener('click', () => this.gatherResource('wood', 3));
        document.getElementById('gather-stone').addEventListener('click', () => this.gatherResource('stone', 2));
        document.getElementById('make-fire').addEventListener('click', () => this.makeFire());
        
        document.getElementById('build-shelter').addEventListener('click', () => this.build('shelter'));
        document.getElementById('build-tool').addEventListener('click', () => this.build('tools'));
        document.getElementById('build-farm').addEventListener('click', () => this.build('farming'));
        document.getElementById('build-well').addEventListener('click', () => this.build('well'));
        document.getElementById('build-mine').addEventListener('click', () => this.build('mine'));
        document.getElementById('build-sawmill').addEventListener('click', () => this.build('sawmill'));
        document.getElementById('build-waterwheel').addEventListener('click', () => this.build('waterwheel'));
        document.getElementById('build-forge').addEventListener('click', () => this.build('forge'));
        
        document.getElementById('ai-gathering').addEventListener('change', (e) => this.ai.gathering = e.target.checked);
        document.getElementById('ai-building').addEventListener('change', (e) => this.ai.building = e.target.checked);
        document.getElementById('ai-research').addEventListener('change', (e) => this.ai.research = e.target.checked);
        
        // データ管理ボタン
        document.getElementById('save-game').addEventListener('click', () => this.saveGame());
        document.getElementById('reset-game').addEventListener('click', () => this.resetGame());
    }
    
    setupCanvas() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.animate();
    }
    
    startGameLoop() {
        setInterval(() => this.gameTick(), 1000);
        setInterval(() => this.dayPass(), 10000);
    }
    
    gameTick() {
        if (this.ai.gathering) this.autoGather();
        if (this.ai.building) this.autoBuild();
        if (this.ai.research) this.autoAdapt();
        this.updateUI();
        
        // 原始人の行動を更新
        this.updatePrimitiveBehavior();
    }
    
    updatePrimitiveBehavior() {
        if (this.ai.gathering) {
            // 自動資源収集の行動
            if (this.primitive.state === 'idle') {
                this.primitive.state = 'walking';
                this.primitive.direction = Math.random() > 0.5 ? 1 : -1;
            }
            
            // 移動
            if (this.primitive.state === 'walking') {
                this.primitive.x += this.primitive.speed * this.primitive.direction;
                
                // 画面端で方向転換
                if (this.primitive.x <= 0 || this.primitive.x >= this.canvas.width - this.primitive.width) {
                    this.primitive.direction *= -1;
                }
                
                // 資源の近くで収集開始
                this.checkResourceProximity();
            }
            
            // 収集中の状態管理
            if (this.primitive.state === 'gathering') {
                this.primitive.animationFrame++;
                if (this.primitive.animationFrame > 60) { // 1秒後に収集完了
                    // 現在の位置に基づいて収集する資源を決定
                    this.completeGathering();
                    this.primitive.state = 'walking';
                    this.primitive.animationFrame = 0;
                }
            }
        }
    }
    
    checkResourceProximity() {
        // 木の近くで木材収集
        this.worldResources.trees.forEach(tree => {
            if (Math.abs(this.primitive.x - tree.x) < 30 && this.primitive.state === 'walking') {
                this.primitive.state = 'gathering';
                this.primitive.animationFrame = 0;
                this.log('木の近くで木材収集を開始しました', 'info');
                // 収集完了はupdatePrimitiveBehaviorで管理
            }
        });
        
        // 石の近くで石収集
        this.worldResources.stones.forEach(stone => {
            if (Math.abs(this.primitive.x - stone.x) < 30 && this.primitive.state === 'walking') {
                this.primitive.state = 'gathering';
                this.primitive.animationFrame = 0;
                this.log('石の近くで石収集を開始しました', 'info');
                // 収集完了はupdatePrimitiveBehaviorで管理
            }
        });
        
        // ベリーの近くで食料収集
        this.worldResources.berries.forEach(berry => {
            if (Math.abs(this.primitive.x - berry.x) < 30 && this.primitive.state === 'walking') {
                this.primitive.state = 'gathering';
                this.primitive.animationFrame = 0;
                this.log('ベリーの近くで食料収集を開始しました', 'info');
                // 収集完了はupdatePrimitiveBehaviorで管理
            }
        });
    }
    
    completeGathering() {
        // 現在の位置に最も近い資源を特定して収集
        let closestResource = null;
        let closestDistance = Infinity;
        let resourceType = '';
        
        // 木をチェック
        this.worldResources.trees.forEach(tree => {
            const distance = Math.abs(this.primitive.x - tree.x);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestResource = tree;
                resourceType = 'wood';
            }
        });
        
        // 石をチェック
        this.worldResources.stones.forEach(stone => {
            const distance = Math.abs(this.primitive.x - stone.x);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestResource = stone;
                resourceType = 'stone';
            }
        });
        
        // ベリーをチェック
        this.worldResources.berries.forEach(berry => {
            const distance = Math.abs(this.primitive.x - berry.x);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestResource = berry;
                resourceType = 'food';
            }
        });
        
        // 30ピクセル以内の資源があれば収集
        if (closestResource && closestDistance < 30) {
            switch (resourceType) {
                case 'wood':
                    this.resources.wood += 2;
                    this.log('木材を2収集しました！', 'success');
                    break;
                case 'stone':
                    this.resources.stone += 1;
                    this.log('石を1収集しました！', 'success');
                    break;
                case 'food':
                    this.resources.food += 3;
                    this.log('食料を3収集しました！', 'success');
                    break;
            }
        }
    }
    
    dayPass() {
        this.stats.days++;
        
        // 環境変化
        this.changeEnvironment();
        
        // 環境適応チェック
        this.checkAdaptation();
        
        if (this.resources.food >= this.stats.population * 10 && this.stats.happiness > 70) {
            if (Math.random() < 0.3) {
                this.stats.population++;
                this.log(`新しい原始人が加わりました！人口: ${this.stats.population}`, 'success');
            }
        }
        this.resources.food = Math.max(0, this.resources.food - this.stats.population * 2);
        this.log(`新しい日が始まりました。日数: ${this.stats.days}`, 'info');
    }
    
    changeEnvironment() {
        // ランダムな環境変化
        if (Math.random() < 0.1) { // 10%の確率で環境変化
            const environments = ['forest', 'desert', 'cold', 'water'];
            const newEnv = environments[Math.floor(Math.random() * environments.length)];
            
            if (newEnv !== this.environment.type) {
                this.environment.type = newEnv;
                this.updateEnvironmentConditions();
                this.log(`環境が${this.getEnvironmentName(newEnv)}に変化しました！`, 'warning');
            }
        }
    }
    
    updateEnvironmentConditions() {
        switch (this.environment.type) {
            case 'desert':
                this.environment.temperature = 40;
                this.environment.humidity = 20;
                break;
            case 'cold':
                this.environment.temperature = -10;
                this.environment.humidity = 80;
                break;
            case 'water':
                this.environment.temperature = 15;
                this.environment.humidity = 100;
                break;
            default: // forest
                this.environment.temperature = 20;
                this.environment.humidity = 70;
        }
    }
    
    getEnvironmentName(type) {
        const names = {
            'forest': '森林',
            'desert': '砂漠',
            'cold': '寒冷地',
            'water': '水中'
        };
        return names[type] || type;
    }
    
    checkAdaptation() {
        // 環境に適応していない場合のペナルティ
        let penalty = 0;
        
        if (this.environment.type === 'desert' && this.adaptations.abilities.heatResistance < 3) {
            penalty += 5;
            this.log('砂漠の暑さに適応できていません...', 'warning');
        }
        
        if (this.environment.type === 'cold' && this.adaptations.abilities.coldResistance < 3) {
            penalty += 5;
            this.log('寒冷地の寒さに適応できていません...', 'warning');
        }
        
        if (this.environment.type === 'water' && this.adaptations.abilities.waterBreathing < 2) {
            penalty += 10;
            this.log('水中呼吸ができません...', 'warning');
        }
        
        if (penalty > 0) {
            this.stats.happiness = Math.max(0, this.stats.happiness - penalty);
            this.log(`環境不適応により幸福度が${penalty}減少しました`, 'error');
        }
    }
    
    autoGather() {
        this.resources.food += this.productionRates.food * this.stats.population * 0.1;
        this.resources.wood += this.productionRates.wood * this.stats.population * 0.1;
        this.resources.stone += this.productionRates.stone * this.stats.population * 0.1;
        this.resources.water += this.productionRates.water * this.stats.population * 0.1;
    }
    
    autoBuild() {
        // 基本的な施設
        if (!this.evolution.shelter && this.resources.wood >= 10 && this.resources.stone >= 5) {
            this.build('shelter');
        }
        if (!this.evolution.tools && this.resources.wood >= 5 && this.resources.stone >= 3) {
            this.build('tools');
        }
        
        // 資源生産施設（優先度順）
        if (!this.evolution.farming && this.resources.wood >= 15 && this.resources.stone >= 10) {
            this.build('farming');
        }
        if (!this.evolution.well && this.resources.stone >= 8 && this.resources.wood >= 5) {
            this.build('well');
        }
        if (!this.evolution.mine && this.resources.wood >= 20 && this.resources.stone >= 15) {
            this.build('mine');
        }
        if (!this.evolution.sawmill && this.resources.wood >= 25 && this.resources.stone >= 10) {
            this.build('sawmill');
        }
        if (!this.evolution.waterwheel && this.resources.wood >= 30 && this.resources.stone >= 20) {
            this.build('waterwheel');
        }
        if (!this.evolution.forge && this.resources.wood >= 15 && this.resources.stone >= 25) {
            this.build('forge');
        }
    }
    
    autoAdapt() {
        // AIが環境に応じて自動適応を進化
        if (this.ai.research) {
            this.adaptiveEvolution();
        }
    }
    
    adaptiveEvolution() {
        // 現在の環境に最も適した適応を自動選択
        switch (this.environment.type) {
            case 'desert':
                if (this.adaptations.abilities.heatResistance < 5) {
                    this.evolveAdaptation('heatResistance');
                }
                break;
            case 'cold':
                if (this.adaptations.abilities.coldResistance < 5) {
                    this.evolveAdaptation('coldResistance');
                }
                break;
            case 'water':
                if (this.adaptations.abilities.waterBreathing < 3) {
                    this.evolveAdaptation('waterBreathing');
                }
                if (this.adaptations.abilities.swimming < 3) {
                    this.evolveAdaptation('swimming');
                }
                break;
            case 'forest':
                if (this.adaptations.abilities.climbing < 3) {
                    this.evolveAdaptation('climbing');
                }
                break;
        }
    }
    
    evolveAdaptation(ability) {
        // 適応能力の進化
        if (this.resources.food >= 20 && this.resources.wood >= 10) {
            this.resources.food -= 20;
            this.resources.wood -= 10;
            this.adaptations.abilities[ability]++;
            
            const abilityNames = {
                'heatResistance': '耐熱性',
                'coldResistance': '耐寒性',
                'waterBreathing': '水中呼吸',
                'flight': '飛行能力',
                'swimming': '泳ぎ能力',
                'climbing': '登り能力'
            };
            
            this.log(`${abilityNames[ability]}が進化しました！レベル: ${this.adaptations.abilities[ability]}`, 'success');
            this.stats.technology += 5;
        }
    }
    
    gatherResource(type, amount) {
        this.resources[type] += amount;
        this.log(`${type}を${amount}収集しました`, 'success');
        this.updateUI();
    }
    
    makeFire() {
        if (this.resources.wood >= 5) {
            this.resources.wood -= 5;
            this.resources.fire += 1;
            this.log('火を起こしました！', 'success');
            this.updateUI();
        } else {
            this.log('木材が不足しています', 'warning');
        }
    }
    
    build(type) {
        if (this.evolution[type]) {
            this.log(`${type}は既に建設済みです`, 'warning');
            return;
        }
        
        let canBuild = false;
        switch (type) {
            case 'shelter':
                if (this.resources.wood >= 10 && this.resources.stone >= 5) {
                    this.resources.wood -= 10; this.resources.stone -= 5;
                    this.stats.happiness += 20; canBuild = true;
                }
                break;
            case 'tools':
                if (this.resources.wood >= 5 && this.resources.stone >= 3) {
                    this.resources.wood -= 5; this.resources.stone -= 3;
                    this.productionRates.wood += 0.5; this.productionRates.stone += 0.5; canBuild = true;
                }
                break;
            case 'farming':
                if (this.resources.wood >= 15 && this.resources.stone >= 10) {
                    this.resources.wood -= 15; this.resources.stone -= 10;
                    this.productionRates.food += 2; canBuild = true;
                }
                break;
            case 'well':
                if (this.resources.stone >= 8 && this.resources.wood >= 5) {
                    this.resources.stone -= 8; this.resources.wood -= 5;
                    this.productionRates.water += 1; canBuild = true;
                }
                break;
            case 'mine':
                if (this.resources.wood >= 20 && this.resources.stone >= 15) {
                    this.resources.wood -= 20; this.resources.stone -= 15;
                    this.productionRates.stone += 3; canBuild = true;
                }
                break;
            case 'sawmill':
                if (this.resources.wood >= 25 && this.resources.stone >= 10) {
                    this.resources.wood -= 25; this.resources.stone -= 10;
                    this.productionRates.wood += 4; canBuild = true;
                }
                break;
            case 'waterwheel':
                if (this.resources.wood >= 30 && this.resources.stone >= 20) {
                    this.resources.wood -= 30; this.resources.stone -= 20;
                    this.productionRates.water += 5; canBuild = true;
                }
                break;
            case 'forge':
                if (this.resources.wood >= 15 && this.resources.stone >= 25) {
                    this.resources.wood -= 15; this.resources.stone -= 25;
                    this.productionRates.fire += 2; canBuild = true;
                }
                break;
        }
        
        if (canBuild) {
            this.evolution[type] = true;
            
            // 施設名の日本語化
            const facilityNames = {
                'shelter': '避難所',
                'tools': '道具',
                'farming': '農場',
                'well': '井戸',
                'mine': '鉱山',
                'sawmill': '製材所',
                'waterwheel': '水車',
                'forge': '鍛冶場'
            };
            
            this.log(`${facilityNames[type]}を建設しました！`, 'success');
            this.updateEvolutionTree();
        } else {
            this.log('資源が不足しています', 'warning');
        }
    }
    
    updateUI() {
        document.getElementById('food').textContent = Math.floor(this.resources.food);
        document.getElementById('wood').textContent = Math.floor(this.resources.wood);
        document.getElementById('stone').textContent = Math.floor(this.resources.stone);
        document.getElementById('fire').textContent = Math.floor(this.resources.fire);
        document.getElementById('water').textContent = Math.floor(this.resources.water);
        
        document.getElementById('population').textContent = this.stats.population;
        document.getElementById('technology').textContent = this.stats.technology;
        document.getElementById('happiness').textContent = this.stats.happiness;
        document.getElementById('days').textContent = this.stats.days;
        
        // 環境情報の更新
        document.getElementById('environment-type').textContent = this.getEnvironmentName(this.environment.type);
        document.getElementById('temperature').textContent = this.environment.temperature;
        document.getElementById('humidity').textContent = this.environment.humidity;
        
        // 適応能力の更新
        document.getElementById('heat-resistance').textContent = this.adaptations.abilities.heatResistance;
        document.getElementById('cold-resistance').textContent = this.adaptations.abilities.coldResistance;
        document.getElementById('water-breathing').textContent = this.adaptations.abilities.waterBreathing;
        document.getElementById('swimming').textContent = this.adaptations.abilities.swimming;
        document.getElementById('climbing').textContent = this.adaptations.abilities.climbing;
        
        // 生産効率の更新
        document.getElementById('food-rate').textContent = this.productionRates.food;
        document.getElementById('wood-rate').textContent = this.productionRates.wood;
        document.getElementById('stone-rate').textContent = this.productionRates.stone;
        document.getElementById('fire-rate').textContent = this.productionRates.fire;
        document.getElementById('water-rate').textContent = this.productionRates.water;
    }
    
    updateEvolutionTree() {
        const tree = document.getElementById('evolution-tree');
        tree.innerHTML = '';
        
        const nodes = [
            { id: 'shelter', name: '🏠 避難所', cost: '木材10, 石5', unlocked: this.evolution.shelter },
            { id: 'tools', name: '🛠️ 道具', cost: '木材5, 石3', unlocked: this.evolution.tools },
            { id: 'farming', name: '🌾 農場', cost: '木材15, 石10', unlocked: this.evolution.farming },
            { id: 'well', name: '💧 井戸', cost: '石8, 木材5', unlocked: this.evolution.well },
            { id: 'mine', name: '⛏️ 鉱山', cost: '木材20, 石15', unlocked: this.evolution.mine },
            { id: 'sawmill', name: '🪚 製材所', cost: '木材25, 石10', unlocked: this.evolution.sawmill },
            { id: 'waterwheel', name: '⚙️ 水車', cost: '木材30, 石20', unlocked: this.evolution.waterwheel },
            { id: 'forge', name: '🔥 鍛冶場', cost: '木材15, 石25', unlocked: this.evolution.forge }
        ];
        
        nodes.forEach(node => {
            const nodeElement = document.createElement('div');
            nodeElement.className = `evolution-node ${node.unlocked ? 'unlocked' : 'locked'}`;
            nodeElement.innerHTML = `
                <div class="node-title">${node.name}</div>
                <div class="node-cost">${node.cost}</div>
            `;
            tree.appendChild(nodeElement);
        });
    }
    
    log(message, type = 'info') {
        const logArea = document.getElementById('log-area');
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${type}`;
        logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        logArea.appendChild(logEntry);
        logArea.scrollTop = logArea.scrollHeight;
        
        if (logArea.children.length > 50) {
            logArea.removeChild(logArea.firstChild);
        }
    }
    
    saveGame() {
        const gameData = {
            resources: this.resources,
            stats: this.stats,
            evolution: this.evolution,
            environment: this.environment,
            adaptations: this.adaptations,
            timestamp: Date.now()
        };
        
        try {
            localStorage.setItem('primitiveEvolutionGame', JSON.stringify(gameData));
            this.log('ゲームデータを保存しました', 'success');
        } catch (error) {
            this.log('ゲームデータの保存に失敗しました', 'error');
        }
    }
    
    loadGame() {
        try {
            const savedData = localStorage.getItem('primitiveEvolutionGame');
            if (savedData) {
                const gameData = JSON.parse(savedData);
                
                // 24時間以内のデータのみ読み込み
                const timeDiff = Date.now() - gameData.timestamp;
                const oneDay = 24 * 60 * 60 * 1000;
                
                if (timeDiff < oneDay) {
                    this.resources = gameData.resources || this.resources;
                    this.stats = gameData.stats || this.stats;
                    this.evolution = gameData.evolution || this.evolution;
                    this.environment = gameData.environment || this.environment;
                    this.adaptations = gameData.adaptations || this.adaptations;
                    this.log('前回のゲームデータを読み込みました', 'success');
                } else {
                    this.log('前回のデータが古いため、新しいゲームを開始します', 'info');
                }
            }
        } catch (error) {
            this.log('ゲームデータの読み込みに失敗しました', 'info');
        }
    }
    
    autoSave() {
        // 5分ごとに自動保存
        setInterval(() => {
            this.saveGame();
        }, 5 * 60 * 1000);
    }
    
    resetGame() {
        if (confirm('本当にゲームをリセットしますか？\n全ての進捗が失われます。')) {
            localStorage.removeItem('primitiveEvolutionGame');
            location.reload();
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 背景の描画
        this.drawBackground();
        
        // 資源の描画
        this.drawResources();
        
        // 原始人の描画
        this.drawPrimitive();
        
        // アニメーションフレームを更新
        this.primitive.animationFrame++;
        
        requestAnimationFrame(() => this.animate());
    }
    
    drawBackground() {
        // ピクセルアート風の空（グラデーション風）
        for (let y = 0; y < 150; y += 4) {
            const alpha = 1 - (y / 150) * 0.3;
            this.ctx.fillStyle = `rgba(135, 206, 235, ${alpha})`;
            this.ctx.fillRect(0, y, this.canvas.width, 4);
        }
        
        // ピクセルアート風の地面（グラデーション風）
        for (let y = 150; y < 300; y += 4) {
            const alpha = 0.8 + (y - 150) / 150 * 0.2;
            this.ctx.fillStyle = `rgba(144, 238, 144, ${alpha})`;
            this.ctx.fillRect(0, y, this.canvas.width, 4);
        }
        
        // ピクセルアート風の雲（四角形の組み合わせ）
        this.drawPixelCloud(100, 50, 25);
        this.drawPixelCloud(400, 80, 20);
        
        // ピクセルアート風の太陽
        this.drawPixelSun(50, 40, 15);
    }
    
    drawPixelCloud(x, y, size) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        const pixelSize = 4;
        
        // 雲の形状をピクセルで表現
        const cloudShape = [
            [0,1,1,1,0],
            [1,1,1,1,1],
            [1,1,1,1,1],
            [0,1,1,1,0]
        ];
        
        for (let row = 0; row < cloudShape.length; row++) {
            for (let col = 0; col < cloudShape[0].length; col++) {
                if (cloudShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - size/2, 
                        y + row * pixelSize - size/2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
    
    drawPixelSun(x, y, size) {
        this.ctx.fillStyle = '#FFD700';
        const pixelSize = 3;
        
        // 太陽の形状をピクセルで表現
        const sunShape = [
            [0,0,1,1,0,0],
            [0,1,1,1,1,0],
            [1,1,1,1,1,1],
            [1,1,1,1,1,1],
            [0,1,1,1,1,0],
            [0,0,1,1,0,0]
        ];
        
        for (let row = 0; row < sunShape.length; row++) {
            for (let col = 0; col < sunShape[0].length; col++) {
                if (sunShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - size/2, 
                        y + row * pixelSize - size/2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
    
    drawResources() {
        // ピクセルアート風の木の描画
        this.worldResources.trees.forEach(tree => {
            this.drawPixelTree(tree.x, tree.y, tree.size);
        });
        
        // ピクセルアート風の石の描画
        this.worldResources.stones.forEach(stone => {
            this.drawPixelStone(stone.x, stone.y, stone.size);
        });
        
        // ピクセルアート風のベリーの描画
        this.worldResources.berries.forEach(berry => {
            this.drawPixelBerry(berry.x, berry.y, berry.size);
        });
    }
    
    drawPixelTree(x, y, size) {
        const pixelSize = 2;
        
        // 幹（ピクセル風）
        this.ctx.fillStyle = '#8B4513';
        const trunkShape = [
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0],
            [0,1,1,0]
        ];
        
        for (let row = 0; row < trunkShape.length; row++) {
            for (let col = 0; col < trunkShape[0].length; col++) {
                if (trunkShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - 4, 
                        y + 20 + row * pixelSize, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
        
        // 葉（ピクセル風）
        this.ctx.fillStyle = '#228B22';
        const leafShape = [
            [0,0,1,1,1,1,0,0],
            [0,1,1,1,1,1,1,0],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [0,1,1,1,1,1,1,0],
            [0,0,1,1,1,1,0,0]
        ];
        
        for (let row = 0; row < leafShape.length; row++) {
            for (let col = 0; col < leafShape[0].length; col++) {
                if (leafShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - size/2, 
                        y + row * pixelSize - size/2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
    
    drawPixelStone(x, y, size) {
        this.ctx.fillStyle = '#696969';
        const pixelSize = 2;
        
        // 石の形状をピクセルで表現
        const stoneShape = [
            [0,1,1,1,0],
            [1,1,1,1,1],
            [1,1,1,1,1],
            [1,1,1,1,1],
            [0,1,1,1,0]
        ];
        
        for (let row = 0; row < stoneShape.length; row++) {
            for (let col = 0; col < stoneShape[0].length; col++) {
                if (stoneShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - size/2, 
                        y + row * pixelSize - size/2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
    
    drawPixelBerry(x, y, size) {
        this.ctx.fillStyle = '#FF6347';
        const pixelSize = 2;
        
        // ベリーの形状をピクセルで表現
        const berryShape = [
            [0,1,1,0],
            [1,1,1,1],
            [1,1,1,1],
            [0,1,1,0]
        ];
        
        for (let row = 0; row < berryShape.length; row++) {
            for (let col = 0; col < berryShape[0].length; col++) {
                if (berryShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize - size/2, 
                        y + row * pixelSize - size/2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
    
    drawPrimitive() {
        const x = this.primitive.x;
        const y = this.primitive.y;
        
        // ピクセルアート風の原始人を描画
        this.drawPixelPrimitive(x, y);
        
        // 収集中のアニメーション（ピクセル風）
        if (this.primitive.state === 'gathering') {
            this.drawPixelGatheringEffect(x, y);
        }
    }
    
    drawPixelPrimitive(x, y) {
        const pixelSize = 2;
        
        // 頭（ピクセル風）
        this.ctx.fillStyle = '#FFE4C4';
        const headShape = [
            [0,1,1,1,1,0],
            [1,1,1,1,1,1],
            [1,1,1,1,1,1],
            [1,1,1,1,1,1],
            [0,1,1,1,1,0]
        ];
        
        for (let row = 0; row < headShape.length; row++) {
            for (let col = 0; col < headShape[0].length; col++) {
                if (headShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize + 9, 
                        y + row * pixelSize + 2, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
        
        // 目（ピクセル風）
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(x + 13, y + 6, pixelSize, pixelSize);  // 左目
        this.ctx.fillRect(x + 19, y + 6, pixelSize, pixelSize);  // 右目
        
        // 体（ピクセル風）
        this.ctx.fillStyle = '#CD853F';
        const bodyShape = [
            [0,1,1,1,1,1,1,0],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1],
            [0,1,1,1,1,1,1,0]
        ];
        
        for (let row = 0; row < bodyShape.length; row++) {
            for (let col = 0; col < bodyShape[0].length; col++) {
                if (bodyShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize + 8, 
                        y + row * pixelSize + 22, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
        
        // 腕（歩行アニメーション付き、ピクセル風）
        if (this.primitive.state === 'walking') {
            const armSwing = Math.sin(this.primitive.animationFrame * 0.2) * 3;
            this.ctx.fillStyle = '#CD853F';
            
            // 左腕
            const leftArmShape = [
                [1,1],
                [1,1],
                [1,1],
                [1,1],
                [1,1]
            ];
            
            for (let row = 0; row < leftArmShape.length; row++) {
                for (let col = 0; col < leftArmShape[0].length; col++) {
                    if (leftArmShape[row][col]) {
                        this.ctx.fillRect(
                            x + col * pixelSize + 2, 
                            y + row * pixelSize + 25 + armSwing, 
                            pixelSize, 
                            pixelSize
                        );
                    }
                }
            }
            
            // 右腕
            const rightArmShape = [
                [1,1],
                [1,1],
                [1,1],
                [1,1],
                [1,1]
            ];
            
            for (let row = 0; row < rightArmShape.length; row++) {
                for (let col = 0; col < rightArmShape[0].length; col++) {
                    if (rightArmShape[row][col]) {
                        this.ctx.fillRect(
                            x + col * pixelSize + 28, 
                            y + row * pixelSize + 25 - armSwing, 
                            pixelSize, 
                            pixelSize
                        );
                    }
                }
            }
        }
        
        // 足（歩行アニメーション付き、ピクセル風）
        if (this.primitive.state === 'walking') {
            const legSwing = Math.sin(this.primitive.animationFrame * 0.2) * 2;
            this.ctx.fillStyle = '#CD853F';
            
            // 左足
            const leftLegShape = [
                [1,1],
                [1,1],
                [1,1],
                [1,1]
            ];
            
            for (let row = 0; row < leftLegShape.length; row++) {
                for (let col = 0; col < leftLegShape[0].length; col++) {
                    if (leftLegShape[row][col]) {
                        this.ctx.fillRect(
                            x + col * pixelSize + 10, 
                            y + row * pixelSize + 50 + legSwing, 
                            pixelSize, 
                            pixelSize
                        );
                    }
                }
            }
            
            // 右足
            const rightLegShape = [
                [1,1],
                [1,1],
                [1,1],
                [1,1]
            ];
            
            for (let row = 0; row < rightLegShape.length; row++) {
                for (let col = 0; col < rightLegShape[0].length; col++) {
                    if (rightLegShape[row][col]) {
                        this.ctx.fillRect(
                            x + col * pixelSize + 20, 
                            y + row * pixelSize + 50 - legSwing, 
                            pixelSize, 
                            pixelSize
                        );
                    }
                }
            }
        }
    }
    
    drawPixelGatheringEffect(x, y) {
        // 収集中のエフェクト（ピクセル風の星）
        this.ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
        const pixelSize = 2;
        
        const starShape = [
            [0,0,1,0,0],
            [0,1,1,1,0],
            [1,1,1,1,1],
            [0,1,1,1,0],
            [0,0,1,0,0]
        ];
        
        for (let row = 0; row < starShape.length; row++) {
            for (let col = 0; col < starShape[0].length; col++) {
                if (starShape[row][col]) {
                    this.ctx.fillRect(
                        x + col * pixelSize + 11, 
                        y + row * pixelSize - 12, 
                        pixelSize, 
                        pixelSize
                    );
                }
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.game = new PrimitiveEvolutionGame();
});
