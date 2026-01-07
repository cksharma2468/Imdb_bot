# Use official Node image
FROM node:18-alpine

# Create app directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY . .

# Set NODE_ENV
ENV NODE_ENV=production

# The bot uses polling, so no port exposure strictly required,
# but some platforms expect a port; you can still set one if needed:
ENV PORT=3000

# Start the bot
CMD ["npm", "start"]
