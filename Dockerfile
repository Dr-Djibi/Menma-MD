FROM node:20-slim

# Dépendances système : ffmpeg (audio/vidéo/stickers), libwebp, ca-certificates, git
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libwebp-dev \
    ca-certificates \
    curl \
    git \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copier d'abord les manifests pour optimiser le cache Docker
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copier le code du bot
COPY . .

# Créer les répertoires persistants / temporaires
RUN mkdir -p /app/data /app/temp /app/auth

ENV NODE_ENV=production \
    PORT=3000 \
    MAX_CONNECTED_SESSIONS=5

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=45s --retries=3 \
    CMD curl -fsS http://localhost:${PORT}/health || exit 1

CMD ["npm", "start"]
