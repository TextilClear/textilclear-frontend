# TextilClear — Frontend Web Application

Aplicación web SPA en **Angular + TypeScript** para la plataforma **TextilClear** (Trabajo Final — Arquitectura de Aplicaciones Web, UPC — Grupo 04).

## Stack Tecnológico
- **Angular** (`@angular/build:application`)
- **TypeScript** & **SCSS**
- **Despliegue**: Vercel (`vercel.json` incluido con rewrites SPA)

## Ejecución Local
```bash
npm install
npm start
```
Disponible en `http://localhost:4200`.

## Despliegue en Vercel
1. Importar el repositorio `TextilClear/textilclear-frontend` en [Vercel](https://vercel.com).
2. Vercel detectará automáticamente `vercel.json` (`npm run build` -> `dist/frontend/browser`).
3. Asegurarse de apuntar `API_URL` en `src/app/core/services/auth.service.ts` a la URL pública del backend.
