FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-venv \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN python3 -m venv /app/local-stt/.venv \
  && /app/local-stt/.venv/bin/pip install --no-cache-dir -r /app/local-stt/requirements.txt
RUN npm run build
ENV LOCAL_STT_PYTHON=/app/local-stt/.venv/bin/python
CMD ["npm", "start"]
