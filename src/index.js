import { CacheManager } from "../cache-manager.js";
const newConnection = new CacheManager("redis_practica", 6379);
newConnection.connectBasic();
