# 🧠 Kousossou AI

**Intelligence Artificielle Conversationnelle Locale**

*Par Sossou Kouamé Appolinaire, développeur web né en 1991 à Divo, résidant à Parakou (Bénin)*

---

## 📋 Table des matières

- [Description](#description)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [API](#api)
- [Déploiement](#déploiement)
- [Dépendances](#dépendances)
- [Sécurité](#sécurité)
- [Contribution](#contribution)
- [Licence](#licence)

---

## 🎯 Description

Kousossou AI est une intelligence artificielle conversationnelle locale, conçue pour :

- ✅ Répondre aux questions des utilisateurs de manière intelligente et précise
- ✅ Effectuer des analyses et des pronostics
- ✅ Fonctionner hors ligne via une base locale
- ✅ Se mettre à jour facilement via interface admin
- ✅ Permettre l'accès à son moteur à d'autres applications via Key API
- ✅ Fournir des réponses fiables et crédibles

---

## ✨ Fonctionnalités

### 🖥️ Interface Utilisateur
- **Zone de conversation moderne** avec bulles de discussion animées
- **Saisie intelligente** avec compteur de caractères et ajustement automatique
- **Design responsive** adapté mobile et desktop
- **Animations fluides** et transitions élégantes
- **Indicateur de frappe** pour une meilleure UX

### 🧠 Moteur de Réponses
- **Recherche locale** avec correspondance exacte et par similarité
- **Analyse sémantique** avec NLP (Natural Language Processing)
- **Calculs mathématiques** et statistiques
- **Recherche web** en secours (google-it)
- **Gestion du temps** et dates
- **Stockage des questions sans réponse**

### 🔐 Administration
- **Accès sécurisé** par mot de passe
- **Gestion du dictionnaire** avec ajout de questions-réponses
- **Traitement des questions sans réponse**
- **Génération de clés API** pour applications externes
- **Statistiques système** en temps réel
- **Logs d'activité** détaillés

### 🔌 API REST
- **Endpoints sécurisés** avec authentification par clé API
- **Documentation complète** de l'API
- **Limitation de débit** pour éviter les abus
- **Format JSON standardisé**
- **Codes d'erreur explicites**

---

## 🏗️ Architecture

### Structure des Fichiers

```
KOUSSOSSOU AI/
├── index.html              # Interface utilisateur principale
├── documentation.html      # Documentation technique
├── style.css              # Design et animations
├── main.js                # Logique client
├── server.js              # Serveur Node.js
├── dictionary.json        # Dictionnaire de questions-réponses
├── unanswered_questions.json  # Questions sans réponse
├── api_keys.json         # Clés API générées
├── render.yaml           # Configuration Render
├── package.json          # Dépendances Node.js
├── requirements.txt      # Liste des dépendances
└── README.md            # Documentation
```

### Flux de Traitement

```
Question Utilisateur
    ↓
Normalisation du texte
    ↓
Recherche locale exacte
    ↓
Recherche par similarité
    ↓
Analyse sémantique (NLP)
    ↓
Calculs/Analyses spéciales
    ↓
Recherche web (si nécessaire)
    ↓
Stockage si sans réponse
    ↓
Réponse à l'utilisateur
```

---

## 🚀 Installation

### Prérequis

- Node.js 16+
- npm ou yarn
- Git (optionnel)

### Installation Locale

```bash
# Cloner le dépôt
git clone https://github.com/kouame/kousossou-ai.git
cd kousossou-ai

# Installer les dépendances
npm install

# Lancer le serveur
npm start

# Le site est accessible sur http://localhost:10000
```

### Installation pour le Développement

```bash
# Installation avec dépendances de développement
npm install --include=dev

# Lancer en mode développement (avec auto-reload)
npm run dev

# Lancer les tests
npm test

# Vérifier la qualité du code
npm run lint
```

---

## ⚙️ Configuration

### Variables d'Environnement

| Variable | Description | Par défaut |
|----------|-------------|------------|
| `PORT` | Port du serveur | `10000` |
| `ADMIN_PASSWORD` | Mot de passe admin | `kouame` |
| `MAX_REQUESTS_PER_MINUTE` | Limite de requêtes/min | `60` |
| `ENABLE_WEB_SEARCH` | Active la recherche web | `true` |
| `NODE_ENV` | Environnement | `development` |

### Fichier .env

Créer un fichier `.env` à la racine :

```env
PORT=10000
ADMIN_PASSWORD=kouame
ENABLE_WEB_SEARCH=true
MAX_REQUESTS_PER_MINUTE=60
NODE_ENV=production
```

---

## 💻 Utilisation

### Interface Web

1. **Accéder au site** : `http://localhost:10000`
2. **Poser une question** : Tapez votre question dans la zone de saisie
3. **Envoyer** : Cliquez sur le bouton ou appuyez sur Entrée
4. **Lire la réponse** : La réponse apparaît dans la zone de conversation

### Paramètres Administrateur

1. **Cliquer sur l'icône ⚙️** en haut à droite
2. **Entrer le mot de passe** : `kouame` (par défaut)
3. **Accéder aux sections** :
   - **Dictionnaire** : Ajouter/modifier des questions-réponses
   - **Questions sans réponse** : Traiter les questions non résolues
   - **Key API** : Gérer les clés d'accès externe
   - **Système** : Consulter les statistiques

### Format du Dictionnaire

```
question=réponse
qui es-tu?=Je suis Kousossou AI
salut=Bonjour ! Comment puis-je vous aider ?
```

---

## 🔌 API

### Endpoint Principal

```http
POST /api/ask
```

### Requête

```json
{
  "question": "Votre question ici",
  "apiKey": "votre-clé-api",
  "context": {}
}
```

### Réponse

```json
{
  "success": true,
  "answer": "Réponse de Kousossou AI",
  "confidence": 0.95,
  "source": "local|web|calculation",
  "processingTime": 150,
  "timestamp": "2026-01-14T10:30:00.000Z"
}
```

### Codes d'Erreur

| Code | Description |
|------|-------------|
| 400 | Requête invalide |
| 401 | Clé API invalide |
| 429 | Trop de requêtes |
| 500 | Erreur serveur |

### Exemples d'Utilisation

#### cURL

```bash
curl -X POST https://kousossou-ai.onrender.com/api/ask \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ksai-votre-cle-api" \
  -d '{
    "question": "Qu\'est-ce que JavaScript ?"
  }'
```

#### JavaScript

```javascript
const response = await fetch('/api/ask', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'ksai-votre-cle-api'
  },
  body: JSON.stringify({
    question: 'Qu\'est-ce que Node.js ?'
  })
});

const data = await response.json();
console.log(data.answer);
```

#### Python

```python
import requests

response = requests.post('https://kousossou-ai.onrender.com/api/ask', 
    headers={'X-API-Key': 'ksai-votre-cle-api'},
    json={'question': 'Qu\'est-ce que Python ?'})

data = response.json()
print(data['answer'])
```

---

## 🚀 Déploiement

### Render.com

1. **Connecter le dépôt Git** à Render.com
2. **Render détectera** automatiquement le fichier `render.yaml`
3. **Configuration automatique** du service sur le port 10000
4. **Déploiement** à chaque push sur la branche principale

### Configuration Render

Le fichier `render.yaml` configure :
- Le type de service (Web)
- La commande de build
- La commande de démarrage
- Les variables d'environnement
- Le health check

### Autres Plateformes

Le projet peut être déployé sur :
- **Vercel** (pour le frontend)
- **Heroku** (pour le backend)
- **DigitalOcean** (serveur complet)
- **AWS/GCP/Azure** (cloud providers)

---

## 📦 Dépendances

### Principales

| Package | Description |
|---------|-------------|
| `express` | Serveur web |
| `natural` | NLP et traitement du langage |
| `string-similarity` | Algorithme de similarité |
| `compromise` | Analyse grammaticale |
| `mathjs` | Calculs mathématiques |
| `google-it` | Recherche web |
| `chrono-node` | Compréhension temporelle |
| `lodash` | Manipulation de données |

### Développement

- `nodemon` : Redémarrage automatique
- `jest` : Tests unitaires
- `supertest` : Tests d'intégration
- `eslint` : Qualité du code

---

## 🔒 Sécurité

### Mesures Implémentées

- ✅ **Authentification admin** par mot de passe
- ✅ **Clés API** pour les applications externes
- ✅ **Validation des entrées** et nettoyage des données
- ✅ **Limitation de débit** (rate limiting)
- ✅ **Pas de données externes** - tout reste local
- ✅ **HTTPS recommandé** en production
- ✅ **CORS configuré** pour les origines autorisées

### Bonnes Pratiques

- Changer le mot de passe admin par défaut
- Utiliser HTTPS en production
- Limiter les origines CORS autorisées
- Surveiller les logs régulièrement
- Sauvegarder les données périodiquement

---

## 🤝 Contribution

Les contributions sont les bienvenues !

### Comment Contribuer

1. **Fork** le projet
2. **Créer une branche** pour votre fonctionnalité
3. **Commiter** vos changements
4. **Pusher** vers la branche
5. **Ouvrir une Pull Request**

### Types de Contributions

- 🐛 Corrections de bugs
- ✨ Nouvelles fonctionnalités
- 📚 Amélioration de la documentation
- 🧪 Ajout de tests
- 🎨 Améliorations UI/UX
- 🔧 Optimisations de performance

---

## 📄 Licence

Ce projet est sous licence **MIT**.

---

## 👨‍💻 Auteur

**Sossou Kouamé Appolinaire**

- 🏠 Résidant à Parakou, Bénin
- 🎂 Né en 1991 à Divo
- 💼 Développeur web
- 📧 Contact: kouame@appolinaire.dev

---

## 🙏 Remerciements

- Merci à tous les contributeurs open source des bibliothèques utilisées
- Merci à la communauté Node.js et JavaScript
- Merci pour le support et les retours d'expérience

---

## 📊 Statistiques du Projet

- **Langage**: JavaScript (Node.js)
- **Lignes de code**: ~3000+
- **Dépendances**: 12 principales
- **Tests**: En cours d'implémentation
- **Documentation**: Complète
- **Licence**: MIT

---

## 🌟 Montrez votre soutien

Si ce projet vous est utile, n'hésitez pas à :

- ⭐ Donner une étoile sur GitHub
- 🍴 Fork le projet
- 🐛 Signaler des bugs
- 💡 Suggérer des améliorations
- 📣 Partager avec d'autres

---

**Made with ❤️ in Benin by Sossou Kouamé Appolinaire**