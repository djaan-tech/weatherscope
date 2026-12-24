# WeatherScope

**JavaScript · HTML · CSS · Node.js · Vercel Functions**

Una práctica para explorar una ciudad a través del tiempo, las noticias locales en español y una fotografía. Permite consultar por separado Tijuana, Buenos Aires, Denpasar, Beijing y Tokyo.

[Abrir la demo en Vercel](https://weatherscope-delta.vercel.app/)

## Problema

WeatherAPI, NewsData.io y Pexels usan distintos mecanismos de autenticación y devuelven estructuras JSON diferentes. Hacer las tres peticiones desde el navegador expondría las claves a cada visitante.

## Solución

El navegador envía la ciudad y el tipo de consulta a [una función de servidor](api/consulta.js). La función admite únicamente las cinco ciudades y los tres servicios previstos. Añade la credencial en el servidor, filtra la respuesta y entrega los campos necesarios a [la interfaz](public/script.js).

Cada panel funciona de forma independiente. Al cambiar de ciudad se cancelan las solicitudes pendientes y se restablecen los tres paneles.

## Resultado

La vista permite comparar el tiempo actual con una previsión de hasta tres días, abrir hasta cuatro noticias y ampliar una foto con crédito al autor. Si un servicio no devuelve resultados o falta una clave, se informa en su panel.

## Instalación técnica

Se necesita Node.js 24. No hay dependencias externas de npm.

1. Copia `.env.example` como `.env.local` en la raíz.
2. Asigna las claves privadas de WeatherAPI, NewsData.io y Pexels a `WEATHERAPI_KEY`, `NEWSDATA_API_KEY` y `PEXELS_API_KEY`, respectivamente. Mantén ese archivo fuera del repositorio.
3. Ejecuta `npm run dev` y abre [WeatherScope en local](http://127.0.0.1:3000/).
4. Prueba los tres botones. Sin claves puedes verificar el estado de servicio pendiente de configurar.
5. Ejecuta `npm test` para comprobar los contratos con respuestas simuladas, sin consumir cuota.

### Despliegue automático

Cada cambio enviado a `main` en GitHub inicia un despliegue de producción en Vercel. [La configuración](vercel.json) sirve los archivos de `public/` y la función de `api/` atiende las consultas. Las tres claves se gestionan como secretos de producción en Vercel. Si cambias una clave, vuelve a desplegar para aplicar el nuevo valor.

Para comprobar la publicación, compara el commit de GitHub con el despliegue marcado como `Ready` y prueba los tres botones de una ciudad.

## Enlaces

- [WeatherAPI](https://www.weatherapi.com/docs/)
- [NewsData.io](https://newsdata.io/documentation)
- [Pexels](https://www.pexels.com/api/documentation/)
- [Funciones de Vercel](https://vercel.com/docs/functions/configuring-functions/runtime)
