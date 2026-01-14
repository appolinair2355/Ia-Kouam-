/**
 * ========================================
 * KOUSSOSSOU AI - MAIN JAVASCRIPT
 * ========================================
 * Gestion de l'interface utilisateur et des interactions
 */

// Configuration
const CONFIG = {
    ADMIN_PASSWORD: 'kouame',
    MAX_MESSAGE_LENGTH: 500,
    TYPING_DELAY: 1000,
    MESSAGE_TIMEOUT: 15000,
    API_ENDPOINT: '/api/ask'
};

// État de l'application
const AppState = {
    isTyping: false,
    currentConversation: [],
    stats: {
        totalQuestions: 0,
        totalAnswers: 0,
        successRate: 0
    },
    settings: {
        isAdmin: false,
        activeTab: 'dictionary'
    }
};

// Base de données locale simulée
const LocalDatabase = {
    // Dictionnaire de questions-réponses
    dictionary: {
        'salut': 'Bonjour ! Je suis Kousossou AI, votre assistant intelligent. Comment puis-je vous aider aujourd\'hui ?',
        'bonjour': 'Bonjour ! Bienvenue chez Kousossou AI. Je suis là pour répondre à toutes vos questions.',
        'qui es-tu': 'Je suis Kousossou AI, intelligence artificielle de Sossou Kouamé Appolinaire, développeur web né en 1991 à Divo, résidant à Parakou (Bénin). Je suis conçu pour fournir des réponses intelligentes et précises.',
        'comment ca va': 'Je vais très bien, merci ! Je suis toujours prêt à vous aider. Et vous, comment allez-vous ?',
        'que peux-tu faire': 'Je peux répondre à vos questions sur de nombreux sujets : salutations, religion, histoire, politique, football, médecine, génie civil, et bien plus. Je peux aussi effectuer des analyses et des pronostics.',
        'aide': 'Je suis là pour vous aider ! Posez-moi n\'importe quelle question et je ferai de mon mieux pour y répondre de manière claire et précise.',
        'merci': 'Avec plaisir ! N\'hésitez pas à me poser d\'autres questions si vous en avez.',
        'au revoir': 'Au revoir ! Merci d\'avoir utilisé Kousossou AI. Passez une excellente journée !',
        
        // Religion
        'que dit la bible': 'La Bible est un recueil de textes sacrés pour les chrétiens. Elle contient l\'Ancien et le Nouveau Testament, avec des enseignements sur l\'amour, la foi et la rédemption.',
        'que dit le coran': 'Le Coran est le livre sacré de l\'islam, révélé au prophète Mahomet. Il contient des enseignements sur la foi, la morale et la conduite de vie.',
        
        // Football
        'pronostic football': 'Je peux analyser les statistiques des équipes, leurs performances récentes, les blessures et d\'autres facteurs pour vous donner un pronostic éclairé. De quel match s\'agit-il ?',
        'paris sportif': 'Les paris sportifs nécessitent une analyse approfondie des statistiques. Je peux vous aider à analyser les données, mais rappelez-vous que rien n\'est jamais certain dans le sport.',
        
        // Histoire
        'histoire benin': 'Le Bénin, anciennement Dahomey, a une riche histoire. C\'est le berceau du vodou et a connu plusieurs royaumes puissants comme le royaume du Dahomey. Il a obtenu son indépendance en 1960.',
        'histoire france': 'La France a une histoire riche et complexe, des rois gaulois à la Révolution française, en passant par Napoléon et les deux guerres mondiales. Elle est aujourd\'hui une république démocratique.',
        
        // Santé
        'conseil sante': 'Pour une bonne santé, je recommande une alimentation équilibrée, une activité physique régulière, un sommeil suffisant et la gestion du stress. Consultez toujours un professionnel de santé pour des conseils médicaux.',
        'medecine': 'La médecine est la science qui étudie les maladies et les moyens de les prévenir ou de les guérir. Elle comprend de nombreuses spécialités comme la cardiologie, la neurologie, la pédiatrie, etc.',
        
        // Génie civil
        'genie civil': 'Le génie civil est une discipline qui concoit, construit et entretient les infrastructures comme les bâtiments, les ponts, les routes et les systèmes d\'approvisionnement en eau.',
        'construction': 'La construction implique la planification, le design et l\'assemblage de structures. Elle nécessite des connaissances en architecture, en ingénierie et en gestion de projet.',
        
        // Mathématiques
        'calcul': 'Je peux effectuer des calculs mathématiques, des statistiques et des analyses. Que souhaitez-vous calculer ?',
        'statistiques': 'Les statistiques permettent d\'analyser et d\'interpréter des données. Je peux vous aider avec des calculs de moyenne, médiane, écart-type et d\'autres mesures statistiques.',
        
        // Politique
        'politique': 'La politique est l\'ensemble des activités liées au gouvernement d\'un pays ou d\'une organisation. Elle comprend les idéologies, les partis politiques et les processus décisionnels.',
        'democratie': 'La démocratie est un système de gouvernement où le pouvoir est exercé par le peuple, généralement par l\'intermédiaire d\'élections libres et régulières.',
        
        // Questions sans réponse (pour la démo)
        'quelle est la capitale du japon': 'La capitale du Japon est Tokyo. C\'est la plus grande ville du pays et le centre politique, économique et culturel du Japon.',
        'qui a ecrit les miserables': 'Les Misérables ont été écrits par Victor Hugo, un écrivain français du XIXe siècle. C\'est un roman publié en 1862 qui traite de la rédemption et de la justice sociale.'
    },
    
    // Questions sans réponse
    unansweredQuestions: [
        'Quelle est la recette du tchigan lébéninois ?',
        'Comment fonctionne l\'algorithme de tri rapide ?',
        'Quels sont les meilleurs investissements pour 2024 ?'
    ],
    
    // Clés API
    apiKeys: [
        { key: 'ksai-2024-demo-001', name: 'Application Test', created: new Date(), active: true },
        { key: 'ksai-2024-demo-002', name: 'Site Web Exemple', created: new Date(Date.now() - 86400000), active: true }
    ]
};

// ========================================
// UTILITAIRES
// ========================================

const Utils = {
    // Normaliser le texte pour la comparaison
    normalizeText(text) {
        return text.toLowerCase()
                  .trim()
                  .replace(/[.,!?;:()]/g, '')
                  .replace(/\s+/g, ' ');
    },
    
    // Calculer la similarité entre deux chaînes (algorithme simple)
    calculateSimilarity(str1, str2) {
        const s1 = this.normalizeText(str1);
        const s2 = this.normalizeText(str2);
        
        if (s1 === s2) return 1;
        
        // Calcul de la distance de Levenshtein simplifiée
        const longer = s1.length > s2.length ? s1 : s2;
        const shorter = s1.length > s2.length ? s2 : s1;
        
        if (longer.length === 0) return 1;
        
        const distance = this.levenshteinDistance(longer, shorter);
        return (longer.length - distance) / longer.length;
    },
    
    // Distance de Levenshtein
    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    },
    
    // Formater la date
    formatDate(date) {
        return new Intl.DateTimeFormat('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            day: '2-digit',
            month: '2-digit'
        }).format(date);
    },
    
    // Générer une clé API aléatoire
    generateApiKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = 'ksai-';
        for (let i = 0; i < 16; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },
    
    // Debounce function
    debounce(func, wait) {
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
};

// ========================================
// GESTIONNAIRE D'INTERFACE
// ========================================

const UI = {
    // Éléments DOM
    elements: {
        messageInput: null,
        sendBtn: null,
        chatMessages: null,
        welcomeScreen: null,
        typingIndicator: null,
        charCount: null,
        settingsBtn: null,
        settingsModal: null,
        passwordScreen: null,
        adminDashboard: null,
        passwordInput: null,
        validatePassword: null,
        passwordError: null,
        closeSettings: null,
        tabBtns: null,
        tabContents: null
    },
    
    // Initialiser les références DOM
    initElements() {
        this.elements = {
            messageInput: document.getElementById('messageInput'),
            sendBtn: document.getElementById('sendBtn'),
            chatMessages: document.getElementById('chatMessages'),
            welcomeScreen: document.getElementById('welcomeScreen'),
            typingIndicator: document.getElementById('typingIndicator'),
            charCount: document.getElementById('charCount'),
            settingsBtn: document.getElementById('settingsBtn'),
            settingsModal: document.getElementById('settingsModal'),
            passwordScreen: document.getElementById('passwordScreen'),
            adminDashboard: document.getElementById('adminDashboard'),
            passwordInput: document.getElementById('passwordInput'),
            validatePassword: document.getElementById('validatePassword'),
            passwordError: document.getElementById('passwordError'),
            closeSettings: document.getElementById('closeSettings'),
            tabBtns: document.querySelectorAll('.tab-btn'),
            tabContents: document.querySelectorAll('.tab-content')
        };
    },
    
    // Afficher un message
    showMessage(content, isUser = false, timestamp = new Date()) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user' : 'ai'}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = isUser ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.innerHTML = `
            <div class="message-text">${this.formatMessage(content)}</div>
            <div class="message-time">${Utils.formatDate(timestamp)}</div>
        `;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Masquer l'écran de bienvenue après le premier message
        if (this.elements.welcomeScreen.style.display !== 'none') {
            this.elements.welcomeScreen.style.display = 'none';
        }
    },
    
    // Formater le message (pour les liens, etc.)
    formatMessage(text) {
        // Convertir les URLs en liens
        return text.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" class="message-link">$1</a>');
    },
    
    // Afficher l'indicateur de frappe
    showTypingIndicator() {
        this.elements.typingIndicator.style.display = 'flex';
        this.scrollToBottom();
    },
    
    // Masquer l'indicateur de frappe
    hideTypingIndicator() {
        this.elements.typingIndicator.style.display = 'none';
    },
    
    // Faire défiler vers le bas
    scrollToBottom() {
        this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
    },
    
    // Afficher une notification toast
    showToast(message, type = 'info', duration = 3000) {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        toast.innerHTML = `
            <i class="fas ${iconMap[type]}"></i>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        toastContainer.appendChild(toast);
        
        // Supprimer automatiquement après la durée
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'toastSlideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
    },
    
    // Ouvrir le modal des paramètres
    openSettings() {
        this.elements.settingsModal.style.display = 'flex';
        this.elements.passwordInput.focus();
    },
    
    // Fermer le modal des paramètres
    closeSettings() {
        this.elements.settingsModal.style.display = 'none';
        this.elements.passwordScreen.style.display = 'block';
        this.elements.adminDashboard.style.display = 'none';
        this.elements.passwordInput.value = '';
        this.elements.passwordError.style.display = 'none';
        AppState.settings.isAdmin = false;
    },
    
    // Afficher le tableau de bord admin
    showAdminDashboard() {
        this.elements.passwordScreen.style.display = 'none';
        this.elements.adminDashboard.style.display = 'flex';
        this.updateAdminStats();
        this.loadUnansweredQuestions();
        this.loadApiKeys();
    },
    
    // Mettre à jour les statistiques admin
    updateAdminStats() {
        document.getElementById('totalQuestions').textContent = AppState.stats.totalQuestions;
        document.getElementById('totalAnswers').textContent = AppState.stats.totalAnswers;
        document.getElementById('successRate').textContent = 
            AppState.stats.totalQuestions > 0 ? 
            Math.round((AppState.stats.totalAnswers / AppState.stats.totalQuestions) * 100) + '%' : '0%';
    }
};

// ========================================
// MOTEUR DE RÉPONSES
// ========================================

const ResponseEngine = {
    // Traiter une question et générer une réponse
    async processQuestion(question) {
        const normalizedQuestion = Utils.normalizeText(question);
        
        // 1. Recherche exacte
        const exactMatch = this.findExactMatch(normalizedQuestion);
        if (exactMatch) {
            return {
                answer: exactMatch,
                confidence: 1,
                source: 'local'
            };
        }
        
        // 2. Recherche par similarité
        const similarMatch = this.findSimilarMatch(normalizedQuestion);
        if (similarMatch.confidence > 0.7) {
            return {
                answer: similarMatch.answer,
                confidence: similarMatch.confidence,
                source: 'similarity'
            };
        }
        
        // 3. Analyse spéciale pour certains types de questions
        const specialResponse = this.handleSpecialQuestions(question);
        if (specialResponse) {
            return {
                answer: specialResponse,
                confidence: 0.8,
                source: 'analysis'
            };
        }
        
        // 4. Recherche web simulée (dans une vraie implémentation, utiliser google-it)
        const webResponse = await this.simulateWebSearch(question);
        if (webResponse) {
            return {
                answer: webResponse,
                confidence: 0.6,
                source: 'web'
            };
        }
        
        // 5. Stocker la question sans réponse
        this.storeUnansweredQuestion(question);
        
        return {
            answer: 'Je suis désolé, je n\'ai pas trouvé de réponse à votre question. Elle a été enregistrée et sera traitée par l\'administrateur.',
            confidence: 0,
            source: 'none'
        };
    },
    
    // Recherche exacte dans le dictionnaire
    findExactMatch(question) {
        // Recherche directe
        if (LocalDatabase.dictionary[question]) {
            return LocalDatabase.dictionary[question];
        }
        
        // Recherche avec variations
        const variations = [
            question,
            question + '?',
            question + '!',
            question.replace(/\s+/g, '')
        ];
        
        for (const variation of variations) {
            if (LocalDatabase.dictionary[variation]) {
                return LocalDatabase.dictionary[variation];
            }
        }
        
        return null;
    },
    
    // Recherche par similarité
    findSimilarMatch(question) {
        let bestMatch = { answer: null, confidence: 0 };
        
        for (const [key, value] of Object.entries(LocalDatabase.dictionary)) {
            const confidence = Utils.calculateSimilarity(question, key);
            if (confidence > bestMatch.confidence && confidence > 0.6) {
                bestMatch = { answer: value, confidence };
            }
        }
        
        return bestMatch;
    },
    
    // Gérer les questions spéciales
    handleSpecialQuestions(question) {
        const lowerQuestion = question.toLowerCase();
        
        // Calculs mathématiques
        if (lowerQuestion.includes('calcul') || lowerQuestion.includes('combien font')) {
            const numbers = question.match(/\d+/g);
            if (numbers && numbers.length >= 2) {
                const num1 = parseInt(numbers[0]);
                const num2 = parseInt(numbers[1]);
                
                if (lowerQuestion.includes('+') || lowerQuestion.includes('plus')) {
                    return `Le résultat de ${num1} + ${num2} est ${num1 + num2}.`;
                } else if (lowerQuestion.includes('-') || lowerQuestion.includes('moins')) {
                    return `Le résultat de ${num1} - ${num2} est ${num1 - num2}.`;
                } else if (lowerQuestion.includes('*') || lowerQuestion.includes('fois')) {
                    return `Le résultat de ${num1} × ${num2} est ${num1 * num2}.`;
                } else if (lowerQuestion.includes('/') || lowerQuestion.includes('divisé')) {
                    return num2 !== 0 ? `Le résultat de ${num1} ÷ ${num2} est ${(num1 / num2).toFixed(2)}.` : 'Division par zéro impossible.';
                }
            }
        }
        
        // Questions sur le temps
        if (lowerQuestion.includes('heure')) {
            const now = new Date();
            return `Il est actuellement ${now.toLocaleTimeString('fr-FR')}.`;
        }
        
        if (lowerQuestion.includes('date') || lowerQuestion.includes('jour')) {
            const now = new Date();
            return `Nous sommes le ${now.toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            })}.`;
        }
        
        // Questions sur l'IA
        if (lowerQuestion.includes('comment fonctionnes-tu')) {
            return 'Je fonctionne grâce à un dictionnaire de questions-réponses, des algorithmes de similarité et des capacités d\'analyse. Je peux aussi effectuer des recherches web si nécessaire.';
        }
        
        return null;
    },
    
    // Simuler une recherche web (dans une vraie implémentation, utiliser google-it)
    async simulateWebSearch(question) {
        // Simulation de recherche web
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const webResponses = {
            'javascript': 'JavaScript est un langage de programmation qui permet de créer des contenus interactifs sur les sites web. Il est exécuté côté client et est essentiel pour le développement web moderne.',
            'node.js': 'Node.js est un environnement d\'exécution JavaScript côté serveur. Il permet d\'exécuter du JavaScript en dehors du navigateur et est très populaire pour le développement backend.',
            'intelligence artificielle': 'L\'intelligence artificielle est une branche de l\'informatique qui vise à créer des machines capables de simuler l\'intelligence humaine, notamment l\'apprentissage et la résolution de problèmes.'
        };
        
        const lowerQuestion = question.toLowerCase();
        for (const [key, value] of Object.entries(webResponses)) {
            if (lowerQuestion.includes(key)) {
                return value + '\n\n(Source: Recherche web)';
            }
        }
        
        return null;
    },
    
    // Stocker une question sans réponse
    storeUnansweredQuestion(question) {
        if (!LocalDatabase.unansweredQuestions.includes(question)) {
            LocalDatabase.unansweredQuestions.push(question);
        }
    }
};

// ========================================
// ADMINISTRATION
// ========================================

const Admin = {
    // Vérifier le mot de passe
    checkPassword(password) {
        return password === CONFIG.ADMIN_PASSWORD;
    },
    
    // Mettre à jour le dictionnaire
    updateDictionary(text) {
        const lines = text.split('\n').filter(line => line.trim());
        let addedCount = 0;
        let existingCount = 0;
        
        lines.forEach(line => {
            const [question, ...answerParts] = line.split('=');
            if (question && answerParts.length > 0) {
                const answer = answerParts.join('=').trim();
                const normalizedQuestion = Utils.normalizeText(question);
                
                if (LocalDatabase.dictionary[normalizedQuestion]) {
                    existingCount++;
                } else {
                    LocalDatabase.dictionary[normalizedQuestion] = answer;
                    addedCount++;
                }
            }
        });
        
        // Mettre à jour l'affichage
        document.getElementById('addedCount').textContent = addedCount;
        document.getElementById('existingCount').textContent = existingCount;
        
        return { addedCount, existingCount };
    },
    
    // Charger les questions sans réponse
    loadUnansweredQuestions() {
        const container = document.getElementById('unansweredList');
        container.innerHTML = '';
        
        LocalDatabase.unansweredQuestions.forEach((question, index) => {
            const item = document.createElement('div');
            item.className = 'unanswered-item';
            item.innerHTML = `
                <div class="question-text">${question}</div>
                <div class="question-actions">
                    <button class="btn-secondary" onclick="Admin.answerQuestion(${index})">
                        <i class="fas fa-reply"></i> Répondre
                    </button>
                    <button class="btn-danger" onclick="Admin.deleteQuestion(${index})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    },
    
    // Répondre à une question sans réponse
    answerQuestion(index) {
        const question = LocalDatabase.unansweredQuestions[index];
        const answer = prompt(`Répondre à: "${question}"`);
        
        if (answer && answer.trim()) {
            const normalizedQuestion = Utils.normalizeText(question);
            LocalDatabase.dictionary[normalizedQuestion] = answer.trim();
            LocalDatabase.unansweredQuestions.splice(index, 1);
            
            UI.showToast('Réponse ajoutée au dictionnaire', 'success');
            this.loadUnansweredQuestions();
        }
    },
    
    // Supprimer une question sans réponse
    deleteQuestion(index) {
        if (confirm('Supprimer cette question ?')) {
            LocalDatabase.unansweredQuestions.splice(index, 1);
            UI.showToast('Question supprimée', 'info');
            this.loadUnansweredQuestions();
        }
    },
    
    // Générer une clé API
    generateApiKey() {
        const name = prompt('Nom de l\'application :');
        if (name && name.trim()) {
            const newKey = {
                key: Utils.generateApiKey(),
                name: name.trim(),
                created: new Date(),
                active: true
            };
            
            LocalDatabase.apiKeys.push(newKey);
            UI.showToast('Clé API générée avec succès', 'success');
            this.loadApiKeys();
        }
    },
    
    // Révoquer toutes les clés API
    revokeAllKeys() {
        if (confirm('Révoquer toutes les clés API ?')) {
            LocalDatabase.apiKeys = [];
            UI.showToast('Toutes les clés ont été révoquées', 'warning');
            this.loadApiKeys();
        }
    },
    
    // Charger les clés API
    loadApiKeys() {
        const container = document.getElementById('apiKeysList');
        container.innerHTML = '';
        
        if (LocalDatabase.apiKeys.length === 0) {
            container.innerHTML = '<p class="no-items">Aucune clé API générée</p>';
            return;
        }
        
        LocalDatabase.apiKeys.forEach((apiKey, index) => {
            const item = document.createElement('div');
            item.className = 'api-key-item';
            item.innerHTML = `
                <div class="key-info">
                    <div class="key-name">${apiKey.name}</div>
                    <div class="key-value">${apiKey.key}</div>
                    <div class="key-date">Créée le ${Utils.formatDate(apiKey.created)}</div>
                </div>
                <div class="key-actions">
                    <button class="btn-secondary" onclick="navigator.clipboard.writeText('${apiKey.key}')">
                        <i class="fas fa-copy"></i> Copier
                    </button>
                    <button class="btn-danger" onclick="Admin.revokeApiKey(${index})">
                        <i class="fas fa-trash"></i> Révoquer
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    },
    
    // Révoquer une clé API spécifique
    revokeApiKey(index) {
        if (confirm('Révoquer cette clé API ?')) {
            LocalDatabase.apiKeys.splice(index, 1);
            UI.showToast('Clé API révoquée', 'info');
            this.loadApiKeys();
        }
    }
};

// ========================================
// GESTIONNAIRE D'ÉVÉNEMENTS
// ========================================

const EventManager = {
    // Initialiser tous les événements
    init() {
        // Événements de saisie
        UI.elements.messageInput.addEventListener('input', this.handleInput.bind(this));
        UI.elements.messageInput.addEventListener('keydown', this.handleKeydown.bind(this));
        UI.elements.sendBtn.addEventListener('click', this.sendMessage.bind(this));
        
        // Événements des paramètres
        UI.elements.settingsBtn.addEventListener('click', () => UI.openSettings());
        UI.elements.closeSettings.addEventListener('click', () => UI.closeSettings());
        UI.elements.validatePassword.addEventListener('click', this.validatePassword.bind(this));
        
        // Validation du mot de passe avec Enter
        UI.elements.passwordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.validatePassword();
        });
        
        // Fermer le modal en cliquant à l'extérieur
        UI.elements.settingsModal.addEventListener('click', (e) => {
            if (e.target === UI.elements.settingsModal) {
                UI.closeSettings();
            }
        });
        
        // Onglets admin
        UI.elements.tabBtns.forEach(btn => {
            btn.addEventListener('click', this.switchTab.bind(this));
        });
        
        // Actions admin
        document.getElementById('updateDictionary')?.addEventListener('click', this.updateDictionary.bind(this));
        document.getElementById('clearDictionaryInput')?.addEventListener('click', this.clearDictionaryInput.bind(this));
        document.getElementById('generateApiKey')?.addEventListener('click', () => Admin.generateApiKey());
        document.getElementById('revokeAllKeys')?.addEventListener('click', () => Admin.revokeAllKeys());
        
        // Toggle mot de passe visible
        document.getElementById('togglePassword')?.addEventListener('click', this.togglePasswordVisibility.bind(this));
        
        // Empêcher la fermeture accidentelle avec des données non sauvegardées
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    },
    
    // Gérer la saisie de texte
    handleInput() {
        const input = UI.elements.messageInput;
        const length = input.value.length;
        
        // Mettre à jour le compteur de caractères
        UI.elements.charCount.textContent = `${length}/${CONFIG.MAX_MESSAGE_LENGTH}`;
        
        // Activer/désactiver le bouton d'envoi
        UI.elements.sendBtn.disabled = length === 0 || length > CONFIG.MAX_MESSAGE_LENGTH;
        
        // Ajuster la hauteur du textarea
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        
        // Changer la couleur si limite approchée
        if (length > CONFIG.MAX_MESSAGE_LENGTH * 0.9) {
            UI.elements.charCount.style.color = 'var(--danger-color)';
        } else if (length > CONFIG.MAX_MESSAGE_LENGTH * 0.7) {
            UI.elements.charCount.style.color = 'var(--warning-color)';
        } else {
            UI.elements.charCount.style.color = 'var(--text-muted)';
        }
    },
    
    // Gérer les touches clavier
    handleKeydown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.sendMessage();
        }
    },
    
    // Envoyer un message
    async sendMessage() {
        const question = UI.elements.messageInput.value.trim();
        if (!question || AppState.isTyping) return;
        
        // Réinitialiser l'input
        UI.elements.messageInput.value = '';
        UI.elements.charCount.textContent = `0/${CONFIG.MAX_MESSAGE_LENGTH}`;
        UI.elements.sendBtn.disabled = true;
        UI.elements.messageInput.style.height = 'auto';
        
        // Afficher le message de l'utilisateur
        UI.showMessage(question, true);
        AppState.stats.totalQuestions++;
        AppState.currentConversation.push({ question, timestamp: new Date() });
        
        // Afficher l'indicateur de frappe
        UI.showTypingIndicator();
        AppState.isTyping = true;
        
        // Simuler le temps de traitement
        await new Promise(resolve => setTimeout(resolve, CONFIG.TYPING_DELAY));
        
        // Traiter la question et obtenir une réponse
        const response = await ResponseEngine.processQuestion(question);
        
        // Masquer l'indicateur de frappe
        UI.hideTypingIndicator();
        AppState.isTyping = false;
        
        // Afficher la réponse
        UI.showMessage(response.answer, false);
        AppState.stats.totalAnswers++;
        AppState.currentConversation.push({ 
            answer: response.answer, 
            confidence: response.confidence,
            source: response.source,
            timestamp: new Date() 
        });
        
        // Mettre à jour les statistiques
        this.updateStats();
    },
    
    // Valider le mot de passe admin
    validatePassword() {
        const password = UI.elements.passwordInput.value;
        
        if (Admin.checkPassword(password)) {
            AppState.settings.isAdmin = true;
            UI.showAdminDashboard();
            UI.showToast('Connexion administrateur réussie', 'success');
        } else {
            UI.elements.passwordError.style.display = 'flex';
            UI.elements.passwordInput.focus();
            UI.showToast('Mot de passe incorrect', 'error');
        }
    },
    
    // Basculer entre les onglets admin
    switchTab(e) {
        const tabName = e.target.dataset.tab;
        
        // Mettre à jour les boutons d'onglet
        UI.elements.tabBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        // Mettre à jour les contenus
        UI.elements.tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        AppState.settings.activeTab = tabName;
        
        // Charger les données spécifiques à l'onglet
        switch (tabName) {
            case 'unanswered':
                Admin.loadUnansweredQuestions();
                break;
            case 'api-keys':
                Admin.loadApiKeys();
                break;
        }
    },
    
    // Mettre à jour le dictionnaire
    updateDictionary() {
        const text = document.getElementById('dictionaryInput').value;
        if (!text.trim()) {
            UI.showToast('Veuillez entrer des questions-réponses', 'warning');
            return;
        }
        
        const result = Admin.updateDictionary(text);
        UI.showToast(`${result.addedCount} questions ajoutées, ${result.existingCount} existantes`, 'success');
    },
    
    // Effacer l'input du dictionnaire
    clearDictionaryInput() {
        document.getElementById('dictionaryInput').value = '';
        document.getElementById('addedCount').textContent = '0';
        document.getElementById('existingCount').textContent = '0';
    },
    
    // Basculer la visibilité du mot de passe
    togglePasswordVisibility() {
        const input = UI.elements.passwordInput;
        const toggle = document.getElementById('togglePassword');
        
        if (input.type === 'password') {
            input.type = 'text';
            toggle.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
            input.type = 'password';
            toggle.innerHTML = '<i class="fas fa-eye"></i>';
        }
    },
    
    // Mettre à jour les statistiques
    updateStats() {
        AppState.stats.successRate = AppState.stats.totalQuestions > 0 ? 
            (AppState.stats.totalAnswers / AppState.stats.totalQuestions) * 100 : 0;
        
        // Sauvegarder dans localStorage
        localStorage.setItem('kousossou-stats', JSON.stringify(AppState.stats));
    },
    
    // Gérer la fermeture de la page
    handleBeforeUnload(e) {
        const dictionaryInput = document.getElementById('dictionaryInput');
        if (dictionaryInput && dictionaryInput.value.trim()) {
            e.preventDefault();
            e.returnValue = '';
        }
    }
};

// ========================================
// INITIALISATION
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les éléments UI
    UI.initElements();
    
    // Charger les statistiques sauvegardées
    const savedStats = localStorage.getItem('kousossou-stats');
    if (savedStats) {
        AppState.stats = { ...AppState.stats, ...JSON.parse(savedStats) };
    }
    
    // Initialiser les événements
    EventManager.init();
    
    // Afficher le message de bienvenue après un court délai
    setTimeout(() => {
        if (AppState.currentConversation.length === 0) {
            UI.showMessage('Bonjour ! Je suis Kousossou AI, votre assistant intelligent. Je suis prêt à répondre à toutes vos questions. Que souhaitez-vous savoir ?', false);
        }
    }, 1000);
    
    console.log('Kousossou AI initialisé avec succès !');
});

// ========================================
// STYLES ADDITIONNELS (injectés dynamiquement)
// ========================================

const additionalStyles = `
    .message-link {
        color: var(--primary-color);
        text-decoration: underline;
    }
    
    .unanswered-item {
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-md);
        padding: var(--space-lg);
        margin-bottom: var(--space-md);
        transition: all var(--transition-fast);
    }
    
    .unanswered-item:hover {
        border-color: var(--border-hover);
        box-shadow: var(--shadow-sm);
    }
    
    .question-text {
        font-weight: 500;
        color: var(--text-primary);
        margin-bottom: var(--space-md);
    }
    
    .question-actions {
        display: flex;
        gap: var(--space-sm);
    }
    
    .api-key-item {
        background: var(--bg-secondary);
        border: 1px solid var(--border-color);
        border-radius: var(--radius-md);
        padding: var(--space-lg);
        margin-bottom: var(--space-md);
    }
    
    .key-info {
        margin-bottom: var(--space-md);
    }
    
    .key-name {
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: var(--space-xs);
    }
    
    .key-value {
        font-family: 'Courier New', monospace;
        font-size: var(--font-size-sm);
        color: var(--primary-color);
        background: var(--bg-tertiary);
        padding: var(--space-xs) var(--space-sm);
        border-radius: var(--radius-sm);
        margin-bottom: var(--space-xs);
    }
    
    .key-date {
        font-size: var(--font-size-xs);
        color: var(--text-muted);
    }
    
    .key-actions {
        display: flex;
        gap: var(--space-sm);
    }
    
    .no-items {
        text-align: center;
        color: var(--text-muted);
        font-style: italic;
        padding: var(--space-xl);
    }
    
    @keyframes toastSlideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;

// Injecter les styles additionnels
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);