# 1. Usamos Node para construir la app
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2. Usamos Nginx para servir la app ya construida
FROM nginx:alpine
# Vite por defecto construye en la carpeta 'dist'
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]