import { createClient } from "redis";
export class CacheManager {
  constructor(host, port = null) {
    this.host = host; // Dirección del servidor Redis
    this.port = port; // Puerto, por defecto es null
    this.client = null; // Cliente de Redis, que luego sera definido en el método connect
  }

  //*funcion para conectar con el servidor de redis
  async connectBasic() {
    this.client = createClient({
      socket: {
        host: this.host, // Dirección del servidor Redis
        port: this.port, // Puerto por defecto de Redis
      },
    });
    //Manejar errores
    this.client.on("error", (err) => console.log("Redis Client Error", err));
    console.log("Conectando a Redis...");
  }
}
