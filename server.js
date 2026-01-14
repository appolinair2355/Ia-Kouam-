/**
 * ========================================
 * KOUSSOSSOU AI - SERVER
 * ========================================
 * Serveur Node.js avec Express pour le moteur de réponses
 */

const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const natural = require('natural');
const stringSimilarity = require('string-similarity');
const compromise = require('compromise');
const math = require('mathjs');
const chrono = require('chrono-node');
const _ = require('lodash');

// Configuration
const CONFIG = {
    PORT: process.env.PORT || 10000,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'kouame',
    MAX_REQUESTS_PER_MINUTE: 60,
    ENABLE_WEB_SEARCH: process.env.ENABLE_WEB_SEARCH !== 'false',
    DATA_DIR: path.join(__dirname, 'data'),
    LOG_FILE: path.join(__dirname, 'logs', 'requests.log')
};

// Initialisation de l'application Express
const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// CORS pour les applications externes
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});

// ========================================
// GESTIONNAIRE DE DONNÉES
// ========================================

class DataManager {
    constructor() {
        this.dictionary = new Map();
        this.unansweredQuestions = [];
        this.apiKeys = new Map();
        this.stats = {
            totalQuestions: 0,
            totalAnswers: 0,
            lastUpdate: new Date()
        };
        this.loadData();
    }

    // Charger les données depuis les fichiers
    async loadData() {
        try {
            // Créer le répertoire de données s'il n'existe pas
            await fs.mkdir(CONFIG.DATA_DIR, { recursive: true });
            await fs.mkdir(path.dirname(CONFIG.LOG_FILE), { recursive: true });

            // Charger le dictionnaire
            const dictPath = path.join(CONFIG.DATA_DIR, 'dictionary.json');
            try {
                const dictData = await fs.readFile(dictPath, 'utf8');
                const dict = JSON.parse(dictData);
                this.dictionary = new Map(Object.entries(dict));
            } catch (error) {
                console.log('Création du dictionnaire par défaut');
                await this.createDefaultDictionary();
            }

            // Charger les questions sans réponse
            const unansweredPath = path.join(CONFIG.DATA_DIR, 'unanswered_questions.json');
            try {
                const unansweredData = await fs.readFile(unansweredPath, 'utf8');
                this.unansweredQuestions = JSON.parse(unansweredData);
            } catch (error) {
                this.unansweredQuestions = [];
            }

            // Charger les clés API
            const apiKeysPath = path.join(CONFIG.DATA_DIR, 'api_keys.json');
            try {
                const apiKeysData = await fs.readFile(apiKeysPath, 'utf8');
                const apiKeys = JSON.parse(apiKeysData);
                this.apiKeys = new Map(apiKeys.map(key => [key.key, key]));
            } catch (error) {
                this.apiKeys = new Map();
            }

            // Charger les statistiques
            const statsPath = path.join(CONFIG.DATA_DIR, 'stats.json');
            try {
                const statsData = await fs.readFile(statsPath, 'utf8');
                this.stats = { ...this.stats, ...JSON.parse(statsData) };
            } catch (error) {
                // Utiliser les statistiques par défaut
            }

        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        }
    }

    // Créer un dictionnaire par défaut
    async createDefaultDictionary() {
        const defaultDictionary = {
            "salut": "Bonjour ! Je suis Kousossou AI, votre assistant intelligent. Comment puis-je vous aider aujourd'hui ?",
            "bonjour": "Bonjour ! Bienvenue chez Kousossou AI. Je suis là pour répondre à toutes vos questions.",
            "qui es-tu": "Je suis Kousossou AI, intelligence artificielle de Sossou Kouamé Appolinaire, développeur web né en 1991 à Divo, résidant à Parakou (Bénin).",
            "que peux-tu faire": "Je peux répondre à vos questions sur de nombreux sujets : salutations, religion, histoire, politique, football, médecine, génie civil, et bien plus.",
            "histoire benin": "Le Bénin, anciennement Dahomey, a une riche histoire. C'est le berceau du vodou et a connu plusieurs royaumes puissants. Il a obtenu son indépendance en 1960.",
            "pronostic football": "Je peux analyser les statistiques des équipes, leurs performances récentes et d'autres facteurs pour vous donner un pronostic éclairé.",
            "javascript": "JavaScript est un langage de programmation essentiel pour le développement web moderne, permettant de créer des contenus interactifs.",
            "node.js": "Node.js est un environnement d'exécution JavaScript côté serveur, très populaire pour le développement backend.",
            "intelligence artificielle": "L'IA est une branche de l'informatique qui vise à créer des machines capables de simuler l'intelligence humaine.",
            "blockchain": "La blockchain est une technologie de stockage décentralisée qui fonctionne sans organe de contrôle centralisé."
        };

        this.dictionary = new Map(Object.entries(defaultDictionary));
        await this.saveDictionary();
    }

    // Sauvegarder le dictionnaire
    async saveDictionary() {
        const dictPath = path.join(CONFIG.DATA_DIR, 'dictionary.json');
        const dictObject = Object.fromEntries(this.dictionary);
        await fs.writeFile(dictPath, JSON.stringify(dictObject, null, 2));
    }

    // Sauvegarder les questions sans réponse
    async saveUnansweredQuestions() {
        const unansweredPath = path.join(CONFIG.DATA_DIR, 'unanswered_questions.json');
        await fs.writeFile(unansweredPath, JSON.stringify(this.unansweredQuestions, null, 2));
    }

    // Sauvegarder les clés API
    async saveApiKeys() {
        const apiKeysPath = path.join(CONFIG.DATA_DIR, 'api_keys.json');
        const apiKeysArray = Array.from(this.apiKeys.values());
        await fs.writeFile(apiKeysPath, JSON.stringify(apiKeysArray, null, 2));
    }

    // Sauvegarder les statistiques
    async saveStats() {
        const statsPath = path.join(CONFIG.DATA_DIR, 'stats.json');
        await fs.writeFile(statsPath, JSON.stringify(this.stats, null, 2));
    }

    // Ajouter une entrée au dictionnaire
    addToDictionary(question, answer) {
        const normalizedQuestion = this.normalizeText(question);
        this.dictionary.set(normalizedQuestion, answer);
        this.saveDictionary();
    }

    // Ajouter une question sans réponse
    addUnansweredQuestion(question) {
        if (!this.unansweredQuestions.includes(question)) {
            this.unansweredQuestions.push(question);
            this.saveUnansweredQuestions();
        }
    }

    // Normaliser le texte
    normalizeText(text) {
        return text.toLowerCase()
                  .trim()
                  .replace(/[.,!?;:()]/g, '')
                  .replace(/\s+/g, ' ');
    }

    // Rechercher dans le dictionnaire
    searchDictionary(question) {
        const normalized = this.normalizeText(question);
        
        // Recherche exacte
        if (this.dictionary.has(normalized)) {
            return {
                found: true,
                answer: this.dictionary.get(normalized),
                confidence: 1.0,
                method: 'exact'
            };
        }

        // Recherche par similarité
        const keys = Array.from(this.dictionary.keys());
        const matches = stringSimilarity.findBestMatch(normalized, keys);
        
        if (matches.bestMatch.rating > 0.7) {
            return {
                found: true,
                answer: this.dictionary.get(matches.bestMatch.target),
                confidence: matches.bestMatch.rating,
                method: 'similarity'
            };
        }

        return {
            found: false,
            confidence: 0,
            method: 'none'
        };
    }

    // Générer une clé API
    generateApiKey(name) {
        const key = 'ksai-' + Math.random().toString(36).substr(2, 16) + '-' + Date.now().toString(36);
        const apiKey = {
            key,
            name,
            created: new Date(),
            lastUsed: null,
            usageCount: 0,
            active: true
        };
        
        this.apiKeys.set(key, apiKey);
        this.saveApiKeys();
        return key;
    }

    // Valider une clé API
    validateApiKey(key) {
        const apiKey = this.apiKeys.get(key);
        return apiKey && apiKey.active;
    }

    // Mettre à jour l'utilisation d'une clé API
    updateApiKeyUsage(key) {
        const apiKey = this.apiKeys.get(key);
        if (apiKey) {
            apiKey.lastUsed = new Date();
            apiKey.usageCount++;
            this.saveApiKeys();
        }
    }
}

// ========================================
// MOTEUR DE RÉPONSES
// ========================================

class ResponseEngine {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.nlp = natural;
    }

    // Traiter une question et générer une réponse
    async processQuestion(question, context = {}) {
        const startTime = Date.now();
        
        try {
            // 1. Recherche dans le dictionnaire local
            const dictResult = this.dataManager.searchDictionary(question);
            if (dictResult.found) {
                return this.createResponse({
                    answer: dictResult.answer,
                    confidence: dictResult.confidence,
                    source: dictResult.method,
                    processingTime: Date.now() - startTime
                });
            }

            // 2. Analyse sémantique avec NLP
            const nlpResponse = this.analyzeWithNLP(question);
            if (nlpResponse) {
                return this.createResponse({
                    answer: nlpResponse,
                    confidence: 0.8,
                    source: 'nlp',
                    processingTime: Date.now() - startTime
                });
            }

            // 3. Calculs mathématiques
            const mathResponse = this.handleMathQuestion(question);
            if (mathResponse) {
                return this.createResponse({
                    answer: mathResponse,
                    confidence: 0.95,
                    source: 'calculation',
                    processingTime: Date.now() - startTime
                });
            }

            // 4. Questions temporelles
            const timeResponse = this.handleTimeQuestion(question);
            if (timeResponse) {
                return this.createResponse({
                    answer: timeResponse,
                    confidence: 0.9,
                    source: 'time',
                    processingTime: Date.now() - startTime
                });
            }

            // 5. Recherche web (si activée)
            if (CONFIG.ENABLE_WEB_SEARCH) {
                const webResponse = await this.performWebSearch(question);
                if (webResponse) {
                    return this.createResponse({
                        answer: webResponse,
                        confidence: 0.6,
                        source: 'web',
                        processingTime: Date.now() - startTime
                    });
                }
            }

            // 6. Stocker la question sans réponse
            this.dataManager.addUnansweredQuestion(question);

            // Réponse par défaut
            return this.createResponse({
                answer: "Je suis désolé, je n'ai pas trouvé de réponse à votre question. Elle a été enregistrée et sera traitée par l'administrateur.",
                confidence: 0,
                source: 'none',
                processingTime: Date.now() - startTime
            });

        } catch (error) {
            console.error('Erreur lors du traitement de la question:', error);
            return this.createResponse({
                answer: "Une erreur s'est produite lors du traitement de votre question. Veuillez réessayer.",
                confidence: 0,
                source: 'error',
                processingTime: Date.now() - startTime
            });
        }
    }

    // Créer une réponse structurée
    createResponse(data) {
        return {
            success: data.confidence > 0,
            answer: data.answer,
            confidence: data.confidence,
            source: data.source,
            processingTime: data.processingTime,
            timestamp: new Date().toISOString()
        };
    }

    // Analyse NLP
    analyzeWithNLP(question) {
        const doc = compromise(question);
        
        // Détection de l'intention
        if (doc.has('who')) {
            return this.handleWhoQuestion(doc);
        }
        
        if (doc.has('what')) {
            return this.handleWhatQuestion(doc);
        }
        
        if (doc.has('when')) {
            return this.handleWhenQuestion(doc);
        }
        
        if (doc.has('where')) {
            return this.handleWhereQuestion(doc);
        }
        
        if (doc.has('why')) {
            return this.handleWhyQuestion(doc);
        }
        
        if (doc.has('how')) {
            return this.handleHowQuestion(doc);
        }

        return null;
    }

    // Gestion des questions "Who"
    handleWhoQuestion(doc) {
        const subjects = doc.match('#Person').out('array');
        if (subjects.length > 0) {
            return `Je ne dispose pas d'informations spécifiques sur ${subjects[0]}. Pourriez-vous préciser votre question ?`;
        }
        return null;
    }

    // Gestion des questions "What"
    handleWhatQuestion(doc) {
        const topics = doc.nouns().out('array');
        if (topics.length > 0) {
            return `Je peux vous parler de ${topics[0]}, mais j'aurais besoin d'une question plus précise pour vous répondre de manière utile.`;
        }
        return null;
    }

    // Gestion des questions "When"
    handleWhenQuestion(doc) {
        const dates = doc.dates().out('array');
        if (dates.length > 0) {
            return `Je ne dispose pas d'informations temporelles précises sur ${dates[0]}. Pouvez-vous préciser ?`;
        }
        return null;
    }

    // Gestion des questions "Where"
    handleWhereQuestion(doc) {
        const places = doc.places().out('array');
        if (places.length > 0) {
            return `Je ne connais pas l'emplacement exact de ${places[0]}. Pourriez-vous préciser votre question ?`;
        }
        return null;
    }

    // Gestion des questions "Why"
    handleWhyQuestion(doc) {
        return 'Pour répondre à votre question "pourquoi", j\'aurais besoin de plus de contexte. Pouvez-vous préciser ?';
    }

    // Gestion des questions "How"
    handleHowQuestion(doc) {
        return 'Je peux vous expliquer comment faire quelque chose, mais j\'aurais besoin de plus de détails sur ce que vous souhaitez accomplir.';
    }

    // Gestion des calculs mathématiques
    handleMathQuestion(question) {
        // Recherche d'expressions mathématiques
        const mathPatterns = [
            /(\d+)\s*\+\s*(\d+)/,
            /(\d+)\s*-\s*(\d+)/,
            /(\d+)\s*\*\s*(\d+)/,
            /(\d+)\s*×\s*(\d+)/,
            /(\d+)\s*x\s*(\d+)/,
            /(\d+)\s*\/\s*(\d+)/,
            /(\d+)\s*divisé\s+par\s+(\d+)/i,
            /combien\s+font\s+(\d+)\s+plus\s+(\d+)/i,
            /combien\s+font\s+(\d+)\s+moins\s+(\d+)/i,
            /combien\s+font\s+(\d+)\s+fois\s+(\d+)/i
        ];

        for (const pattern of mathPatterns) {
            const match = question.match(pattern);
            if (match) {
                const num1 = parseInt(match[1]);
                const num2 = parseInt(match[2]);
                
                if (pattern.source.includes('+') || pattern.source.includes('plus')) {
                    return `Le résultat de ${num1} + ${num2} est ${num1 + num2}.`;
                } else if (pattern.source.includes('-') || pattern.source.includes('moins')) {
                    return `Le résultat de ${num1} - ${num2} est ${num1 - num2}.`;
                } else if (pattern.source.includes('*') || pattern.source.includes('×') || pattern.source.includes('x') || pattern.source.includes('fois')) {
                    return `Le résultat de ${num1} × ${num2} est ${num1 * num2}.`;
                } else if (pattern.source.includes('/') || pattern.source.includes('divisé')) {
                    return num2 !== 0 ? 
                        `Le résultat de ${num1} ÷ ${num2} est ${(num1 / num2).toFixed(2)}.` :
                        'La division par zéro est impossible.';
                }
            }
        }

        // Évaluation d'expressions mathématiques complexes
        if (question.includes('calcul') || question.includes('calcule')) {
            const expression = question.replace(/[^\d+\-*/().\s]/g, '');
            if (expression.trim()) {
                try {
                    const result = math.evaluate(expression);
                    return `Le résultat du calcul est ${result}.`;
                } catch (error) {
                    // Ignorer les erreurs et continuer
                }
            }
        }

        return null;
    }

    // Gestion des questions temporelles
    handleTimeQuestion(question) {
        const lower = question.toLowerCase();
        
        if (lower.includes('heure')) {
            const now = new Date();
            return `Il est actuellement ${now.toLocaleTimeString('fr-FR')}.`;
        }
        
        if (lower.includes('date') || lower.includes('jour') || lower.includes('on est')) {
            const now = new Date();
            return `Nous sommes le ${now.toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            })}.`;
        }

        // Analyse avec chrono-node pour les dates complexes
        const results = chrono.parse(question);
        if (results.length > 0) {
            const date = results[0].start.date();
            return `Cela correspond à la date du ${date.toLocaleDateString('fr-FR')}.`;
        }

        return null;
    }

    // Recherche web (simulation)
    async performWebSearch(query) {
        // Dans une implémentation réelle, utiliser google-it ou une API
        // Pour cette démo, retourner des réponses prédéfinies
        
        const webResponses = {
            'react': 'React est une bibliothèque JavaScript pour créer des interfaces utilisateur, développée par Facebook. Elle permet de créer des composants réutilisables et gère efficacement le rendu de l\'interface.',
            'vue.js': 'Vue.js est un framework JavaScript progressif pour construire des interfaces utilisateur. Il est conçu pour être adoptable de manière incrémentale et facile à apprendre.',
            'python': 'Python est un langage de programmation interprété, de haut niveau et généraliste. Il est populaire pour son code lisible et sa vaste écosystème de bibliothèques.',
            'docker': 'Docker est une plateforme de conteneurisation qui permet de développer, d\'expédier et d\'exécuter des applications dans des conteneurs légers et portables.',
            'kubernetes': 'Kubernetes est une plateforme open source pour automatiser le déploiement, la mise à l\'échelle et la gestion des applications conteneurisées.'
        };

        const lowerQuery = query.toLowerCase();
        for (const [key, value] of Object.entries(webResponses)) {
            if (lowerQuery.includes(key)) {
                return value + '\n\n(Source: Recherche web)';
            }
        }

        return null;
    }
}

// ========================================
// GESTIONNAIRE DE REQUÊTES API
// ========================================

class ApiManager {
    constructor(dataManager, responseEngine) {
        this.dataManager = dataManager;
        this.responseEngine = responseEngine;
        this.requestCounts = new Map();
    }

    // Middleware de limitation de débit
    rateLimit(req, res, next) {
        const clientId = req.ip || req.connection.remoteAddress;
        const now = Date.now();
        const windowStart = now - 60000; // 1 minute

        // Nettoyer les anciennes entrées
        for (const [id, counts] of this.requestCounts.entries()) {
            counts.timestamps = counts.timestamps.filter(time => time > windowStart);
            if (counts.timestamps.length === 0) {
                this.requestCounts.delete(id);
            }
        }

        // Vérifier la limite pour ce client
        if (!this.requestCounts.has(clientId)) {
            this.requestCounts.set(clientId, { timestamps: [] });
        }

        const clientData = this.requestCounts.get(clientId);
        if (clientData.timestamps.length >= CONFIG.MAX_REQUESTS_PER_MINUTE) {
            return res.status(429).json({
                success: false,
                error: 'Trop de requêtes. Veuillez réessayer plus tard.',
                retryAfter: 60
            });
        }

        clientData.timestamps.push(now);
        next();
    }

    // Middleware d'authentification API
    authenticateApiKey(req, res, next) {
        const apiKey = req.headers['x-api-key'] || req.query.apiKey || req.body.apiKey;
        
        if (!apiKey) {
            return res.status(401).json({
                success: false,
                error: 'Clé API manquante'
            });
        }

        if (!this.dataManager.validateApiKey(apiKey)) {
            return res.status(401).json({
                success: false,
                error: 'Clé API invalide ou inactive'
            });
        }

        // Mettre à jour l'utilisation de la clé
        this.dataManager.updateApiKeyUsage(apiKey);
        req.apiKey = apiKey;
        next();
    }

    // Endpoint principal pour poser une question
    async handleAskQuestion(req, res) {
        const { question, context = {} } = req.body;

        if (!question || typeof question !== 'string' || question.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Question manquante ou invalide'
            });
        }

        if (question.length > 1000) {
            return res.status(400).json({
                success: false,
                error: 'Question trop longue (max 1000 caractères)'
            });
        }

        try {
            // Traiter la question
            const response = await this.responseEngine.processQuestion(question, context);

            // Mettre à jour les statistiques
            this.dataManager.stats.totalQuestions++;
            if (response.success) {
                this.dataManager.stats.totalAnswers++;
            }
            this.dataManager.stats.lastUpdate = new Date();
            await this.dataManager.saveStats();

            // Log de la requête
            await this.logRequest(req, response);

            res.json(response);

        } catch (error) {
            console.error('Erreur lors du traitement de la question:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur interne du serveur'
            });
        }
    }

    // Endpoint pour générer une clé API
    async handleGenerateApiKey(req, res) {
        const { name } = req.body;
        
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Nom de l\'application manquant'
            });
        }

        try {
            const key = this.dataManager.generateApiKey(name.trim());
            res.json({
                success: true,
                key,
                message: 'Clé API générée avec succès'
            });
        } catch (error) {
            console.error('Erreur lors de la génération de la clé API:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur lors de la génération de la clé'
            });
        }
    }

    // Endpoint pour révoquer une clé API
    async handleRevokeApiKey(req, res) {
        const { key } = req.body;
        
        if (!key) {
            return res.status(400).json({
                success: false,
                error: 'Clé API manquante'
            });
        }

        if (this.dataManager.apiKeys.has(key)) {
            this.dataManager.apiKeys.delete(key);
            await this.dataManager.saveApiKeys();
            res.json({
                success: true,
                message: 'Clé API révoquée avec succès'
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'Clé API non trouvée'
            });
        }
    }

    // Endpoint pour obtenir les statistiques
    async handleGetStats(req, res) {
        res.json({
            success: true,
            stats: {
                totalQuestions: this.dataManager.stats.totalQuestions,
                totalAnswers: this.dataManager.stats.totalAnswers,
                successRate: this.dataManager.stats.totalQuestions > 0 ? 
                    (this.dataManager.stats.totalAnswers / this.dataManager.stats.totalQuestions) * 100 : 0,
                dictionarySize: this.dataManager.dictionary.size,
                unansweredQuestions: this.dataManager.unansweredQuestions.length,
                activeApiKeys: Array.from(this.dataManager.apiKeys.values()).filter(key => key.active).length,
                lastUpdate: this.dataManager.stats.lastUpdate
            }
        });
    }

    // Logger les requêtes
    async logRequest(req, response) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            ip: req.ip || req.connection.remoteAddress,
            userAgent: req.headers['user-agent'],
            question: req.body.question,
            response: {
                success: response.success,
                confidence: response.confidence,
                source: response.source,
                processingTime: response.processingTime
            },
            apiKey: req.apiKey || null
        };

        try {
            const logLine = JSON.stringify(logEntry) + '\n';
            await fs.appendFile(CONFIG.LOG_FILE, logLine);
        } catch (error) {
            console.error('Erreur lors de l\'écriture du log:', error);
        }
    }
}

// ========================================
// ROUTES
// ========================================

// Initialisation
const dataManager = new DataManager();
const responseEngine = new ResponseEngine(dataManager);
const apiManager = new ApiManager(dataManager, responseEngine);

// Page principale
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Documentation
app.get('/documentation', (req, res) => {
    res.sendFile(path.join(__dirname, 'documentation.html'));
});

// API Routes
app.post('/api/ask', 
    apiManager.rateLimit.bind(apiManager),
    apiManager.authenticateApiKey.bind(apiManager),
    apiManager.handleAskQuestion.bind(apiManager)
);

app.post('/api/generate-key', 
    apiManager.rateLimit.bind(apiManager),
    apiManager.handleGenerateApiKey.bind(apiManager)
);

app.post('/api/revoke-key', 
    apiManager.rateLimit.bind(apiManager),
    apiManager.handleRevokeApiKey.bind(apiManager)
);

app.get('/api/stats', 
    apiManager.rateLimit.bind(apiManager),
    apiManager.handleGetStats.bind(apiManager)
);

// Routes d'administration (sans authentification pour la démo)
app.post('/admin/update-dictionary', async (req, res) => {
    const { entries } = req.body;
    
    if (!entries || !Array.isArray(entries)) {
        return res.status(400).json({ success: false, error: 'Données invalides' });
    }

    let added = 0, updated = 0;
    
    for (const entry of entries) {
        if (entry.question && entry.answer) {
            const exists = dataManager.dictionary.has(dataManager.normalizeText(entry.question));
            dataManager.addToDictionary(entry.question, entry.answer);
            
            if (exists) updated++;
            else added++;
        }
    }

    res.json({ success: true, added, updated });
});

app.get('/admin/unanswered-questions', (req, res) => {
    res.json({
        success: true,
        questions: dataManager.unansweredQuestions
    });
});

app.post('/admin/answer-question', async (req, res) => {
    const { question, answer } = req.body;
    
    if (!question || !answer) {
        return res.status(400).json({ success: false, error: 'Question ou réponse manquante' });
    }

    // Ajouter au dictionnaire
    dataManager.addToDictionary(question, answer);
    
    // Retirer des questions sans réponse
    const index = dataManager.unansweredQuestions.indexOf(question);
    if (index > -1) {
        dataManager.unansweredQuestions.splice(index, 1);
        await dataManager.saveUnansweredQuestions();
    }

    res.json({ success: true });
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint non trouvé'
    });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
    console.error('Erreur non gérée:', err);
    res.status(500).json({
        success: false,
        error: 'Erreur interne du serveur'
    });
});

// ========================================
// DÉMARRAGE DU SERVEUR
// ========================================

async function startServer() {
    try {
        // S'assurer que les données sont chargées
        await dataManager.loadData();
        
        // Démarrer le serveur
        const server = app.listen(CONFIG.PORT, () => {
            console.log(`========================================`);
            console.log(`Kousossou AI Server démarré`);
            console.log(`Port: ${CONFIG.PORT}`);
            console.log(`Admin Password: ${CONFIG.ADMIN_PASSWORD}`);
            console.log(`Web Search: ${CONFIG.ENABLE_WEB_SEARCH ? 'Activé' : 'Désactivé'}`);
            console.log(`========================================`);
        });

        // Gestion de l'arrêt gracieux
        process.on('SIGTERM', () => {
            console.log('SIGTERM reçu, arrêt du serveur...');
            server.close(() => {
                console.log('Serveur arrêté');
                process.exit(0);
            });
        });

        process.on('SIGINT', () => {
            console.log('SIGINT reçu, arrêt du serveur...');
            server.close(() => {
                console.log('Serveur arrêté');
                process.exit(0);
            });
        });

    } catch (error) {
        console.error('Erreur lors du démarrage:', error);
        process.exit(1);
    }
}

// Démarrer le serveur
startServer();

// Export pour les tests
module.exports = { app, dataManager, responseEngine };