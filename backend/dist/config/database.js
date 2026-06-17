import { Sequelize } from "sequelize";
import { env } from "./env.js";
export const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: "mariadb",
    logging: env.NODE_ENV === "development" ? false : false,
    timezone: "+00:00"
});
