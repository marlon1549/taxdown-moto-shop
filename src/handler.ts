"use strict";

const mongoose = require("mongoose");
const serverlessHttp = require("serverless-http");
const app = require("./app").default;


let cachedDb: null | typeof mongoose = null;


async function connectToDatabase(): Promise<typeof mongoose> {
    if (cachedDb) {
        console.log("=> Usando conexión de DB cacheada.");
        return cachedDb;
    }

    const MONGODB_URI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/default_db';

    try {
        const db: typeof mongoose = await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log("=> Conexión a MongoDB establecida exitosamente.");
        cachedDb = db;
        return db;

    } catch (err) {
        console.error("Error FATAL de conexión a MongoDB:", err);
        throw new Error('Database connection failed');
    }
}


module.exports.handler = async (event: any, context: any) => {
    context.callbackWaitsForEmptyEventLoop = false;

    try {
        await connectToDatabase();
        const handler = serverlessHttp(app);
        return handler(event, context);
    } catch (error) {
        console.error("Fallo durante la ejecución del handler:", error);

        return {
            statusCode: 503,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                error: "Service Unavailable",
                message: "Database connection lost or failed to establish.",
            }),
        };
    }
};