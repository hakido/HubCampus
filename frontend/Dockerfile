# ---------------------------------
# FRONTEND BUILD STAGE
# ---------------------------------
FROM node:18-alpine AS builder

WORKDIR /app

# Copy only package files first (cache friendly)
COPY package.json package-lock.json ./
RUN npm install

# Copy the entire project
COPY . .

# Build React/Vite frontend
RUN npm run build


# ---------------------------------
# NGINX SERVE STAGE (YOUR EXISTING SETUP)
# ---------------------------------
FROM nginx:alpine

# Copy your existing nginx.conf EXACTLY as-is
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Copy build output to Nginx html folder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
