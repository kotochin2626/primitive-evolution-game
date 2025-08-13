// 敵クラス
class Enemy {
    constructor(type, level = 1) {
        this.type = type;
        this.level = level;
        this.name = this.generateName(type, level);
        
        // 基本ステータス
        this.maxHp = this.calculateHp(type, level);
        this.hp = this.maxHp;
        this.attack = this.calculateAttack(type, level);
        this.defense = this.calculateDefense(type, level);
        this.exp = this.calculateExp(type, level);
        this.gold = this.calculateGold(type, level);
        
        // 戦闘関連
        this.attackSpeed = this.calculateAttackSpeed(type);
        this.lastAttackTime = 0;
        this.isAlive = true;
        
        // ドロップアイテム
        this.dropItems = this.generateDropItems(type, level);
        this.dropRates = this.generateDropRates(type);
        
        // 特殊能力
        this.abilities = this.generateAbilities(type, level);
        
        // 戦闘AI
        this.aiPattern = this.generateAIPattern(type);
        this.aiCooldown = 0;
    }
    
    // 敵の名前を生成
    generateName(type, level) {
        const prefixes = {
            'goblin': ['弱い', '普通の', '強い', 'エリート', '伝説の'],
            'orc': ['若い', '戦士', '隊長', '将軍', '王'],
            'dragon': ['幼い', '若い', '成体', '古い', '太古の'],
            'slime': ['小さな', '普通の', '大きな', '巨大な', '伝説の'],
            'skeleton': ['弱い', '普通の', '強い', 'エリート', '伝説の']
        };
        
        const names = {
            'goblin': 'ゴブリン',
            'orc': 'オーク',
            'dragon': 'ドラゴン',
            'slime': 'スライム',
            'skeleton': 'スケルトン'
        };
        
        const prefixIndex = Math.min(Math.floor(level / 10), prefixes[type].length - 1);
        return `${prefixes[type][prefixIndex]}${names[type]}`;
    }
    
    // HPを計算
    calculateHp(type, level) {
        const baseHp = {
            'goblin': 50,
            'orc': 80,
            'dragon': 200,
            'slime': 30,
            'skeleton': 60
        };
        
        return Math.floor(baseHp[type] * (1 + (level - 1) * 0.3));
    }
    
    // 攻撃力を計算
    calculateAttack(type, level) {
        const baseAttack = {
            'goblin': 15,
            'orc': 25,
            'dragon': 60,
            'slime': 10,
            'slime': 10,
            'skeleton': 20
        };
        
        return Math.floor(baseAttack[type] * (1 + (level - 1) * 0.2));
    }
    
    // 防御力を計算
    calculateDefense(type, level) {
        const baseDefense = {
            'goblin': 8,
            'orc': 15,
            'dragon': 40,
            'slime': 5,
            'skeleton': 12
        };
        
        return Math.floor(baseDefense[type] * (1 + (level - 1) * 0.15));
    }
    
    // 経験値を計算
    calculateExp(type, level) {
        const baseExp = {
            'goblin': 20,
            'orc': 35,
            'dragon': 100,
            'slime': 15,
            'skeleton': 25
        };
        
        return Math.floor(baseExp[type] * (1 + (level - 1) * 0.5));
    }
    
    // 金を計算
    calculateGold(type, level) {
        const baseGold = {
            'goblin': 10,
            'orc': 20,
            'dragon': 100,
            'slime': 5,
            'skeleton': 15
        };
        
        return Math.floor(baseGold[type] * (1 + (level - 1) * 0.3));
    }
    
    // 攻撃速度を計算
    calculateAttackSpeed(type) {
        const speeds = {
            'goblin': 2000,    // 2秒
            'orc': 2500,       // 2.5秒
            'dragon': 3000,    // 3秒
            'slime': 1500,     // 1.5秒
            'skeleton': 2200   // 2.2秒
        };
        
        return speeds[type];
    }
    
    // ドロップアイテムを生成
    generateDropItems(type, level) {
        const commonItems = [
            { name: '薬草', type: 'consumable', effects: { hp: 20 } },
            { name: '経験値の書', type: 'consumable', effects: { exp: 10 } }
        ];
        
        const rareItems = [
            { name: '鉄の剣', type: 'equipment', slot: 'weapon', attack: 15, defense: 0 },
            { name: '革の鎧', type: 'equipment', slot: 'armor', attack: 0, defense: 10 }
        ];
        
        const legendaryItems = [
            { name: '伝説の剣', type: 'equipment', slot: 'weapon', attack: 50, defense: 0 },
            { name: '神聖な鎧', type: 'equipment', slot: 'armor', attack: 0, defense: 40 }
        ];
        
        let items = [...commonItems];
        
        // レベルに応じてレアアイテムを追加
        if (level >= 5) {
            items.push(...rareItems);
        }
        
        // レベルに応じてレジェンダリーアイテムを追加
        if (level >= 20) {
            items.push(...legendaryItems);
        }
        
        return items;
    }
    
    // ドロップ率を生成
    generateDropRates(type) {
        return {
            common: 0.8,      // 80%
            rare: 0.3,        // 30%
            legendary: 0.05   // 5%
        };
    }
    
    // 特殊能力を生成
    generateAbilities(type, level) {
        const abilities = [];
        
        if (type === 'dragon' && level >= 10) {
            abilities.push({
                name: '火炎ブレス',
                damage: Math.floor(this.attack * 1.5),
                cooldown: 10000, // 10秒
                lastUsed: 0
            });
        }
        
        if (type === 'orc' && level >= 5) {
            abilities.push({
                name: '強撃',
                damage: Math.floor(this.attack * 1.3),
                cooldown: 5000, // 5秒
                lastUsed: 0
            });
        }
        
        if (type === 'slime' && level >= 8) {
            abilities.push({
                name: '分裂',
                effect: 'split',
                cooldown: 15000, // 15秒
                lastUsed: 0
            });
        }
        
        return abilities;
    }
    
    // AIパターンを生成
    generateAIPattern(type) {
        const patterns = {
            'goblin': 'aggressive',    // 積極的
            'orc': 'balanced',         // バランス型
            'dragon': 'defensive',     // 防御的
            'slime': 'passive',        // 受動的
            'skeleton': 'aggressive'   // 積極的
        };
        
        return patterns[type];
    }
    
    // ダメージを受ける
    takeDamage(damage) {
        const actualDamage = Math.max(1, damage - this.defense);
        this.hp = Math.max(0, this.hp - actualDamage);
        
        if (this.hp <= 0) {
            this.die();
        }
        
        return actualDamage;
    }
    
    // 死亡
    die() {
        this.isAlive = false;
        this.hp = 0;
    }
    
    // 攻撃可能かチェック
    canAttack() {
        const now = Date.now();
        return now - this.lastAttackTime >= this.attackSpeed;
    }
    
    // 通常攻撃
    attackPlayer(player) {
        if (!this.canAttack()) return false;
        
        const damage = this.attack;
        const actualDamage = player.takeDamage(damage);
        
        this.lastAttackTime = Date.now();
        
        Utility.log(`⚔️ ${this.name}の攻撃！ ${actualDamage}ダメージ！`, 'warning');
        
        return actualDamage;
    }
    
    // 特殊能力を使用
    useAbility(player) {
        const now = Date.now();
        
        for (const ability of this.abilities) {
            if (now - ability.lastUsed >= ability.cooldown) {
                ability.lastUsed = now;
                
                if (ability.name === '火炎ブレス') {
                    const damage = ability.damage;
                    const actualDamage = player.takeDamage(damage);
                    Utility.log(`🔥 ${this.name}の${ability.name}！ ${actualDamage}ダメージ！`, 'error');
                    return actualDamage;
                } else if (ability.name === '強撃') {
                    const damage = ability.damage;
                    const actualDamage = player.takeDamage(damage);
                    Utility.log(`💥 ${this.name}の${ability.name}！ ${actualDamage}ダメージ！`, 'error');
                    return actualDamage;
                } else if (ability.name === '分裂') {
                    Utility.log(`🔄 ${this.name}が分裂しました！`, 'warning');
                    // 分裂効果の実装（新しい敵を生成するなど）
                    return 0;
                }
            }
        }
        
        return 0;
    }
    
    // AIによる行動決定
    decideAction(player) {
        const now = Date.now();
        
        // 特殊能力の使用を優先
        if (this.abilities.length > 0) {
            const abilityDamage = this.useAbility(player);
            if (abilityDamage > 0) return;
        }
        
        // 通常攻撃
        if (this.canAttack()) {
            this.attackPlayer(player);
        }
    }
    
    // ドロップアイテムを決定
    getDropItem() {
        const rand = Math.random();
        
        if (rand < this.dropRates.legendary) {
            // レジェンダリーアイテム
            const legendaryItems = this.dropItems.filter(item => 
                item.name.includes('伝説') || item.name.includes('神聖')
            );
            return legendaryItems.length > 0 ? Utility.randomChoice(legendaryItems) : null;
        } else if (rand < this.dropRates.rare) {
            // レアアイテム
            const rareItems = this.dropItems.filter(item => 
                item.type === 'equipment' && !item.name.includes('伝説') && !item.name.includes('神聖')
            );
            return rareItems.length > 0 ? Utility.randomChoice(rareItems) : null;
        } else if (rand < this.dropRates.common) {
            // コモンアイテム
            const commonItems = this.dropItems.filter(item => item.type === 'consumable');
            return commonItems.length > 0 ? Utility.randomChoice(commonItems) : null;
        }
        
        return null;
    }
    
    // 戦闘報酬を取得
    getRewards() {
        return {
            exp: this.exp,
            gold: this.gold,
            item: this.getDropItem()
        };
    }
    
    // 敵の情報を取得
    getInfo() {
        return {
            name: this.name,
            level: this.level,
            hp: this.hp,
            maxHp: this.maxHp,
            attack: this.attack,
            defense: this.defense,
            type: this.type,
            isAlive: this.isAlive
        };
    }
    
    // 敵の状態を更新
    update(deltaTime) {
        // AIのクールダウンを更新
        if (this.aiCooldown > 0) {
            this.aiCooldown -= deltaTime;
        }
        
        // 自動回復（一部の敵のみ）
        if (this.type === 'dragon' && this.hp < this.maxHp) {
            this.hp = Math.min(this.maxHp, this.hp + 1);
        }
    }
}

// 敵の種類の定数
Enemy.TYPES = {
    GOBLIN: 'goblin',
    ORC: 'orc',
    DRAGON: 'dragon',
    SLIME: 'slime',
    SKELETON: 'skeleton'
};
