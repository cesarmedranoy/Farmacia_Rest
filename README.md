# Farmacia API - Evaluacion 02

API REST segura para la gestion de una farmacia, desarrollada con **Node.js, Express, Sequelize, PostgreSQL y JWT**.

Permite gestionar medicamentos, laboratorios, compras y ventas, con autenticacion por token y control de acceso basado en roles (ADMIN, VENDEDOR, ALMACEN).

## Tecnologias

- Node.js + Express
- Sequelize (ORM)
- PostgreSQL (pg)
- JSON Web Tokens (jsonwebtoken)
- bcryptjs (encriptacion de contrasenas)
- dotenv (variables de entorno)
- cors

## Estructura del proyecto

```
farmacia-api/
├── app/
│   ├── config/
│   │   └── db.config.js          # Configuracion de PostgreSQL
│   ├── models/                   # Modelos Sequelize + asociaciones
│   │   ├── index.js
│   │   ├── role.model.js
│   │   ├── user.model.js
│   │   ├── laboratorio.model.js
│   │   ├── medicamento.model.js
│   │   ├── compra.model.js
│   │   ├── detalleCompra.model.js
│   │   ├── venta.model.js
│   │   └── detalleVenta.model.js
│   ├── middleware/               # JWT, roles, validaciones, errores
│   │   ├── authJwt.js
│   │   ├── verifySignUp.js
│   │   └── errorHandler.js
│   ├── controllers/              # Logica de negocio
│   │   ├── auth.controller.js
│   │   ├── medicamento.controller.js
│   │   ├── laboratorio.controller.js
│   │   ├── compra.controller.js
│   │   └── venta.controller.js
│   ├── routes/                   # Definicion de rutas
│   │   ├── auth.routes.js
│   │   ├── medicamento.routes.js
│   │   ├── laboratorio.routes.js
│   │   ├── compra.routes.js
│   │   └── venta.routes.js
│   ├── seeders/
│   │   └── seed.js               # Datos de prueba (opcional)
│   └── server.js                 # Punto de entrada
├── postman/                      # Coleccion de pruebas
├── .env.example                  # Plantilla de variables de entorno
├── .gitignore
└── package.json
```

## Instalacion

1. Clonar el repositorio:

```bash
git clone <url-del-repo>
cd farmacia-api
```

2. Instalar dependencias:

```bash
npm install
```

3. Crear la base de datos en PostgreSQL (desde pgAdmin4 o consola):

```sql
CREATE DATABASE farmacia_db;
```

4. Crear el archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

Editar `.env` con tus credenciales:

```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password_de_postgres
DB_NAME=farmacia_db
JWT_SECRET=clave_super_segura_cambiar_en_produccion
JWT_EXPIRES_IN=1h
```

5. Ejecutar el servidor:

```bash
npm run dev     # modo desarrollo (nodemon)
npm start       # modo produccion
```

Al iniciar por primera vez se crean automaticamente las tablas y los roles (admin, vendedor, almacen).

6. (Opcional) Cargar datos de prueba:

```bash
npm run seed
```

Esto crea un usuario admin (`admin@farmacia.com` / `admin123`), un laboratorio y un medicamento de ejemplo.

## Roles y permisos

| Rol      | Permisos |
|----------|----------|
| ADMIN    | Acceso total (incluye eliminar medicamentos/laboratorios) |
| VENDEDOR | Gestion de ventas, consulta de medicamentos |
| ALMACEN  | Gestion de compras, medicamentos y laboratorios |

El ADMIN tiene acceso a todo lo de vendedor y almacen tambien.

## Endpoints principales

### Autenticacion

| Metodo | Ruta | Descripcion | Acceso |
|--------|------|-------------|--------|
| POST | `/api/auth/signup` | Registrar usuario | Publico |
| POST | `/api/auth/signin` | Login (devuelve token JWT) | Publico |

### Medicamentos

| Metodo | Ruta | Descripcion | Acceso |
|--------|------|-------------|--------|
| GET | `/api/medicamentos` | Listar | Autenticado |
| GET | `/api/medicamentos/:id` | Ver uno | Autenticado |
| POST | `/api/medicamentos` | Crear | ALMACEN / ADMIN |
| PUT | `/api/medicamentos/:id` | Actualizar | ALMACEN / ADMIN |
| DELETE | `/api/medicamentos/:id` | Eliminar | ADMIN |

### Laboratorios

| Metodo | Ruta | Descripcion | Acceso |
|--------|------|-------------|--------|
| GET | `/api/laboratorios` | Listar | Autenticado |
| POST | `/api/laboratorios` | Crear | ALMACEN / ADMIN |
| PUT | `/api/laboratorios/:id` | Actualizar | ALMACEN / ADMIN |
| DELETE | `/api/laboratorios/:id` | Eliminar | ADMIN |

### Compras (aumentan stock automaticamente)

| Metodo | Ruta | Descripcion | Acceso |
|--------|------|-------------|--------|
| POST | `/api/compras` | Registrar compra | ALMACEN / ADMIN |
| GET | `/api/compras` | Listar | ALMACEN / ADMIN |
| GET | `/api/compras/:id` | Ver una | ALMACEN / ADMIN |

### Ventas (descuentan stock automaticamente)

| Metodo | Ruta | Descripcion | Acceso |
|--------|------|-------------|--------|
| POST | `/api/ventas` | Registrar venta | VENDEDOR / ADMIN |
| GET | `/api/ventas` | Listar | VENDEDOR / ADMIN |
| GET | `/api/ventas/:id` | Ver una | VENDEDOR / ADMIN |

## Ejemplos de uso

### Registrar usuario

```http
POST /api/auth/signup
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@farmacia.com",
  "password": "admin123",
  "roles": ["admin"]
}
```

### Login

```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "admin@farmacia.com",
  "password": "admin123"
}
```

Respuesta con token:

```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "id": 1,
    "username": "admin",
    "roles": ["admin"],
    "accessToken": "eyJhbGciOi..."
  }
}
```

### Usar el token en rutas protegidas

Agregar el header:

```
Authorization: Bearer <accessToken>
```

### Registrar una compra (aumenta stock)

```http
POST /api/compras
Authorization: Bearer <token>

{
  "laboratorioId": 1,
  "detalles": [
    { "medicamentoId": 1, "cantidad": 50, "precio_unitario": 2.0 }
  ]
}
```

### Registrar una venta (valida y descuenta stock)

```http
POST /api/ventas
Authorization: Bearer <token>

{
  "cliente": "Juan Perez",
  "detalles": [
    { "medicamentoId": 1, "cantidad": 5 }
  ]
}
```

Si no hay stock suficiente, la API responde `400` y no realiza ningun cambio.

## Buenas practicas de seguridad aplicadas

- Contrasenas encriptadas con bcrypt (nunca se guardan en texto plano).
- Autenticacion mediante JWT con expiracion.
- Proteccion de rutas con middleware `verifyToken`.
- Control de acceso por roles.
- Variables sensibles en `.env` (no se sube al repositorio).
- Validacion de datos obligatorios en cada endpoint.
- Manejo de errores controlado con codigos HTTP correctos.

## Integridad de datos (logica de negocio)

Las compras y ventas usan **transacciones de Sequelize**. Esto garantiza que si algun paso falla
(por ejemplo, stock insuficiente o un medicamento inexistente), se revierte toda la operacion y
ningun dato queda inconsistente. El stock siempre refleja exactamente las compras y ventas realizadas.

## Panel de pruebas visual (UI)

El proyecto incluye un panel web para probar todo desde el navegador, sin necesidad de Postman.
Con el servidor corriendo, abre en el navegador:

```
http://localhost:3000
```

Desde ahi se puede registrar usuarios, iniciar sesion con cada rol y comprobar visualmente
las restricciones: un VENDEDOR no puede registrar compras, un ALMACEN no puede vender, y solo
el ADMIN elimina. Cada peticion y respuesta se muestra en una consola integrada.

## Pruebas (Postman)
Importar la coleccion `postman/Farmacia_API.postman_collection.json` en Postman o Thunder Client.
Incluye los casos obligatorios: autenticacion, autorizacion por roles, CRUD de medicamentos,
compras (verifica aumento de stock) y ventas (verifica descuento de stock y rechazo sin stock).

## Despliegue (reto)

El proyecto esta listo para desplegarse en Railway o Render:

1. Subir el repositorio a GitHub.
2. Crear una base de datos PostgreSQL en la nube (Railway / Render / Neon).
3. Configurar las variables de entorno en el servicio: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `PORT`, `NODE_ENV=production`.
4. Comando de inicio: `npm start`.

## Autor

Coello Palomino, Ricardo - Desarrollo de Aplicaciones Web Avanzado
