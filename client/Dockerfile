# ---------- Stage 1: Build ----------
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    COPY package*.json ./
    RUN npm install
    
    COPY . .
    RUN npm run build
    
    
    FROM nginx:alpine
    
    RUN rm -rf /usr/share/nginx/html/*
    
    COPY --from=builder /app/dist /usr/share/nginx/html
    
    EXPOSE 8080
    
    RUN sed -i 's/listen       80;/listen 8080;/g' /etc/nginx/conf.d/default.conf
    
    CMD ["nginx", "-g", "daemon off;"]