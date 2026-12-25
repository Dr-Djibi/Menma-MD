# ⚡ 𝙼𝙴𝙽𝙼𝙰-𝙼𝙳

<p align="center">
    <img alt="Menma-MD Banner" src="https://files.catbox.moe/oh71s4.jpg">
</p>

<p align="center">
    <b>Le Bot WhatsApp Multi-Device v2 : Rapide, Fiable, Isolé & Intelligent.</b>
</p>

<p align="center">
    <a href="https://github.com/Dr-Djibi/Menma-MD">
        <img src="https://img.shields.io/github/stars/Dr-Djibi/Menma-MD?style=for-the-badge&color=gold" alt="Stars" />
    </a>
    <a href="https://github.com/Dr-Djibi/Menma-MD/network/members">
        <img src="https://img.shields.io/github/forks/Dr-Djibi/Menma-MD?style=for-the-badge&color=white" alt="Forks" />
    </a>
    <a href="https://opensource.org/licenses/MIT">
        <img src="https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge" alt="MIT License" />
    </a>
    <a href="https://img.shields.io/badge/Baileys-7.2.4-25D366?style=for-the-badge&logo=whatsapp&logoColor=white">
        <img src="https://img.shields.io/badge/Baileys-7.2.4-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Baileys 7.2.4" />
    </a>
</p>

---

## ✨ Points forts (Architecture v2)

- **⚡ Ultra-rapide** : registre de commandes $O(1)$ (**277 commandes, 0 conflit**), caches RAM *write-through* DB (0 requête DB sur le chemin critique) et traitement parallèle des batchs.
- **🎯 Identité fiable (Baileys `7.2.4`)** : sérialiseur universel + résolution unique `LID / PN / fromMe` — l'antidelete distingue exactement **qui a envoyé** et **qui a supprimé**.
- **🔓 Vue Unique & Anti-VV auto** : `vv`, `vv2` et `antivv <off|all|pm|gc|here>` (capture automatique avec fallback cache).
- **🔗 Multi-Sessions isolées** : connectez plusieurs comptes via `connectsession` (limite `MAX_CONNECTED_SESSIONS`, réglages isolés par instance via `mybot`, restauration auto au démarrage).
- **📥 Downloaders résilients** : TikTok, YouTube, Instagram, **Facebook (API DLX + 4 fallbacks directs)**, Twitter/X, Threads, Spotify, Pinterest + `autodownload`.
- **🎨 UI & i18n unifiés** : cartes, sections, listes et statuts pilotés par le thème actif + support multilingue par groupe/chat (`fr`, `en`, `es`, `de`, `pt`, `ht`).

---

## 🚀 Déploiement Rapide

### 🧬 Étape 1 : Préparation
Générez votre Session-ID et configurez vos variables d'environnement.

<p align="center">
  <a href="https://menma-md-web.koyeb.app/">
    <img src="https://img.shields.io/badge/Obtenir_SESSION_ID-1E232E?style=for-the-badge&logo=key&logoColor=white" alt="Obtenir Session-ID">
  </a>
  <br>
  <a href="https://menma-md-web.koyeb.app/env.html">
    <img src="https://img.shields.io/badge/Générateur_de_Variables_Env-1E232E?style=for-the-badge&logo=dotenv&logoColor=white" alt="Générateur de Env">
  </a>
</p>

### 📦 Variables utiles (`.env`)

| Variable | Défaut | Description |
|---|---|---|
| `SESSION_ID` | — | Session WhatsApp (`Menma_md_...`) |
| `OWNER` | — | Numéro(s) propriétaire(s) |
| `PREFIX` | `.` | Préfixe des commandes |
| `MODE` | `private` | `public` ou `private` |
| `DATABASE_URL` | *(SQLite local)* | URL PostgreSQL (Supabase / Koyeb / Render) |
| `MAX_CONNECTED_SESSIONS` | `5` | Limite maximale de sous-bots isolés |
| `MENMA_DLX_URL` | `https://menma-dlx.vercel.app/api/download` | Endpoint API de téléchargement |

---

### 📦 Méthodes de Déploiement

- #### <img src="https://img.shields.io/badge/Koyeb-grey?style=for-the-badge&logo=koyeb&logoColor=white" height="28" />
  [![Deploy to Koyeb](https://www.koyeb.com/static/images/deploy/button.svg)](https://app.koyeb.com/deploy?type=git&name=menma-md&repository=https%3A%2F%2Fgithub.com%2FDr-Djibi%2FDeploie-menma-md&branch=main&builder=dockerfile&instance_type=free)

- #### <img src="https://img.shields.io/badge/Render-grey?style=for-the-badge&logo=render&logoColor=white" height="28" />
  [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://bitbucket.org/dr-djibi/public_dockerfile_menma)

- #### <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" height="28" />
  ```bash
  docker build -t menma-md .
  docker run -d --name menma-md --env-file .env -p 3000:3000 -v $(pwd)/data:/app/data menma-md
  ```

- #### <img src="https://img.shields.io/badge/Panel-grey?style=for-the-badge&logo=windows-terminal&logoColor=white" height="28" />
  [![Télécharger Menma-MD (ZIP)](https://img.shields.io/badge/Télécharger_Menma_MD_(ZIP)-1E232E?style=for-the-badge&logo=windows-terminal&logoColor=white)](https://github.com/Dr-Djibi/Menma-MD/archive/refs/heads/main.zip)
  - Extrayez l'archive et importez les fichiers sur votre Panel (Node.js ≥ 20 + `ffmpeg`).
  - Configurez `.env` (ou les variables d'environnement dans **Startup**).
  - Démarrez avec `npm start` ou `node index.js`.

---

## 👨‍💻 Développeur & Communauté

- **Auteur** : [Dr Djibi](https://github.com/Dr-Djibi)
- **Support** : Rejoignez notre communauté via la commande `support`.

### 🙌 Remerciements
Un immense merci à ceux qui ont contribué de près ou de loin à ce projet :
- **Ainz** : Le développeur talentueux de OVL.
- **Haibo** : Le goat.
- **SLG-DEV** & **Nathan Harmone** : Pour leur aide et leur soutien précieux.

---

## 📄 Licence
Ce projet est sous licence **MIT**. Voir le fichier [LICENSE](./LICENSE) pour plus de détails.

<p align="center">
    <b>Propulsé par la Passion & le Code ⚡</b>
</p>
