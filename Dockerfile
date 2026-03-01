# Use specific version for reproducibility, not just "node:18"
FROM node:18-alpine

# Create a non-root user to run the app — security best practice
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy package files first — lets Docker cache this layer
# so npm install only re-runs when dependencies change, not on every code change
COPY package*.json ./

RUN npm install --omit=dev

# Copy source code
COPY . .

# Switch to non-root user before running the app
USER appuser

EXPOSE 5000

CMD ["npm", "start"]