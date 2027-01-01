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

## ✨ Points forts

- **⚡ Rapide & stable** : plus de 270 commandes prêtes à l'emploi.
- **🔓 Vue Unique & Anti-Delete** : récupération automatique des messages supprimés et vues uniques (`vv`, `antivv`).
- **📥 Téléchargements** : TikTok, YouTube, Instagram, Facebook, X/Twitter, Spotify, Pinterest.
- **🎨 Multi-langue** : `fr`, `en`, `es`, `de`, `pt`, `ht`.

---

## 🚀 Déploiement Rapide

### 🧬 Étape 1 : Préparation
Connectez votre numéro WhatsApp pour recevoir automatiquement votre lien de configuration (plus besoin de copier-coller de longues variables).

<p align="center">
  <a href="https://menma-md-web.koyeb.app/">
    <img src="https://img.shields.io/badge/Connecter_mon_Numéro-1E232E?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Connecter mon numéro">
  </a>
</p>

### 📦 Variable d'environnement (`.env`)

| Variable | Description |
|---|---|
| `NUMERO_OWNER` | Votre numéro WhatsApp (ex. `224XXXXXXXXX`) |

> Votre `SESSION_ID` et vos réglages (nom du bot, stickers, etc.) sont récupérés automatiquement au démarrage depuis votre configuration enregistrée.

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
