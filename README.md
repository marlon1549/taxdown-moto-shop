 # Gestión de Clientes Moto Shop

Este proyecto implementa una API RESTful para la gestión de clientes, utilizando **Node.js, TypeScript, Express, Mongoose (MongoDB)**, y desplegado en **AWS Lambda** mediante **Serverless Framework (SLS)**.

## Diseño

La solución se desarrolló priorizando la escalabilidad y la calidad, cumpliendo con los siguientes principios:

* **Arquitectura:** Diseño basado en **Arquitectura Hexagonal (DDD)**, separando estrictamente:
    * **User:** Entidad de Autenticación y Roles.
    * **Customer:** Entidad de Perfil y Negocio.
* **Seguridad:** Implementación de **JWT** (JSON Web Tokens) con *Hashing* seguro (**Bcrypt**) y **Autorización por Rol** (`roleMiddleware`).
* **Funcionalidad:** CRUD completo con el requisito de **Añadir Crédito** (Operación atómica `$inc`) y listado con **Ordenación por Crédito**.
* **Testing:** Implementación de *tests* de integración con **Jest y Supertest** para certificar todos los flujos de seguridad y negocio.
* **Despliegue:** Configuración lista para **AWS Lambda** (Serverless).

***

## Instrucciones de Implementación Local

Sigue estos pasos para levantar el entorno y las dependencias:

### 1. Requisitos y Configuración Inicial

* **Node.js** (v18+)
* **npm**
* **MongoDB Atlas:** URI de conexión.
* **AWS CLI & Serverless Framework** (instalado globalmente).

### 2. Clonar e Instalar

```bash
# Clonar el repositorio
git clone https://github.com/marlon1549/taxdown-moto-shop.git
cd moto-shop-api

# Instalar dependencias
npm install


#Crea un archivo con las variables de entorno

# .env
PORT=3000

# Clave secreta (GENERADA)
JWT_SECRET="TU_CLAVE_SECRETA_SUPER_LARGA_AQUI" 

# URI de tu base de datos MongoDB Atlas
MONGODB_URI="mongodb+srv://[USUARIO]:[PASSWORD]@[CLUSTER].mongodb.net/moto_shop_db?retryWrites=true&w=majority"

#Ejecutar la api en dev
npm run dev