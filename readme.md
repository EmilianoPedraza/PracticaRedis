# 📘 Guía práctica: Conexión a Redis con Node.js

Esta guía explica cómo conectarse a Redis utilizando la librería oficial [`redis`](https://www.npmjs.com/package/redis) en su versión 4 o superior.  
Incluye ejemplos prácticos y recomendaciones para distintos entornos: local, Docker, nube y producción.

---

## 📦 Instalación

Primero, asegúrese de tener Redis corriendo (en local, Docker o en un servicio en la nube).  
Luego instale la librería en su proyecto Node.js:

```bash
npm install redis
```

## 🏃🏻‍♂️ Uso básico

La forma más simple de conectarse:

```js
import { createClient } from "redis";

const client = createClient(); // se conecta a localhost:6379 por defecto

client.on("error", (err) => console.error("Redis Client Error", err));

await client.connect();
```

## 🔧 Opciones principales en _createClient_

El método **createClient** acepta un objeto de configuración.
Dentro de él, la clave más usada es socket, donde se definen host, puerto y estrategias de conexión.

- 1. ### Conexión local por defecto

  ```js
  const client = createClient();
  await client.connect();
  ```

  - Usa **localhost:6379** por defecto de forma intrinsica al no ser especificado.
  - Útil en desarrollo cuando Redis está en la misma máquina.
  - No recomendado en producción.

- 2. ### Conexión en Docker (_host y port_)

  ```js
  const client = createClient({
    socket: {
      host: "redis_practica", // nombre del servicio en docker-compose
      port: 6379,
    },
  });
  await client.connect();
  ```

  - En **docker-compose** use el nombre del servicio como host.
    No use localhost, ya que apunta al contenedor de Node.js.

- 3. ### Control de tiempo de espera _connectTimeout_

  ```js
  const client = createClient({
    socket: {
      host: "mi-redis-en-la-nube.com",
      port: 6379,
      connectTimeout: 10000, // 10 segundos
    },
  });
  await client.connect();
  ```

  - Define cuántos ms esperar antes de dar error.
  - Útil en entornos con latencia (ej. nube).
  - Evita bloqueos indefinidos.

- 4.  ### Estrategia de reconección (_reconnectStrategy_)

            ```js
            const client = createClient({
              socket: {
                host: "redis_practica",
                port: 6379,
                reconnectStrategy: (retries) => {
                  if (retries > 5) {
                    return new Error("No se pudo reconectar a Redis");
                  }
                  return retries * 200; // backoff progresivo
                },
              },
            });
            await client.connect();
            ```

  - Controla cómo reintentar si Redis se cae. En este caso:
    - Máximo 5 intentos.
    - Tiempo de espera creciente (200ms, 400ms, 600ms…).
  - Recomendado en producción para evitar bucles infinitos de reconexión.

- 5.  ### Conexión segura con _tls_
               ```js
               const client = createClient({
                 socket: {
                   host: 'mi-redis-seguro.com',
                   port: 6380,
                   tls: {} // activa SSL/TLS
                 }
               });
               await client.connect();
               ```
      Redis en la nube(AWS, Azure, Redis Cloud) suele requerir **TSL** (Transport Layer Security), siendo este ultimo un protocolo criptografico que cifra las comunicaciones de red.
      Por tanto en este ejemplo y con **tsl** podemos habilitar el encriptado
      del trafico de extremo a extremo, y cifrar la comunicacion de red en la aplicación.
- 6.  ### Conexión vía _path_ (socket UNIX)
              ```js
              const client = createClient({
                socket: {
                  path: '/tmp/redis.sock'
                }
              });
              await client.connect();
              ```

  - Redis puede configurarse para escuchar en un socket UNIX.
  - Mejor rendimiento que TCP/IP.
  - 🚧Solo funciona si Redis y la app corren en el mismo host.

### Buenas prácticas de coneccion a Redis

| Entorno                            | Configuración recomendada        |
| ---------------------------------- | -------------------------------- |
| **Local Dev**                      | createClient() => sin opciones   |
| **Docker**                         | host: redis_practica, port: 6379 |
| **Nube**                           | connectTimeout + tls             |
| **Producción/alta disponibilidad** | reconnectStrategy                |
| **Linux host**                     | path (socket UNIX)               |

### Manejo de Errores de coneccion a Redis

```js
import { createClient } from "redis";

const client = createClient({
  socket: {
    host: "redis_practica", // Nombre del servicio(hablando de docker)
    port: 6379, // no es obligatorio
    connectTimeout: 5000,
    reconnectStrategy: (retries) => retries * 300,
  },
});

client.on("error", (err) => console.error("Redis Client Error", err));

await client.connect();

await client.set("clave", "valor");
const data = await client.get("clave");
console.log("Dato recuperado:", data);
```

### Conclusión 🔰

El secreto está en ajustar las opciones de **socket** según el contexto: local, contenedor, nube o alta disponibilidad.
