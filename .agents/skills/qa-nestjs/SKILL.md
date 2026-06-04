---
name: qa-nestjs
description: Execute QA sessions for NestJS implementations, covering functional requirements, security gaps, and execution
argument-hint: "[file_path]"
---

# Entrada
Recibes como paramentro un archivo .md con todos los casos que uso a probar, en este caso, se tratan de flujos detalladas para probar via terminal toda la aplicación o el requerimiento funcional que se está implementado.

# Criterios de entrada
- El documento debe estar en .md
- El documento debe especificar por caso de uso, la entrada, los parametros y la salida esperada
- El documento debe especificar por caso de uso, posibles escenarios de error o casos borde a probar.
- El documento debe especificar los flujos si se trata de varios endpoints para llegar a un resultado.

# Analisis de la entrada
- Analiza cada caso de uso, identificando los endpoints involucrados, los parametros de entrada, la salida esperada y los posibles escenarios de error o casos borde.
- Verificar la integridad y funcionalidad de la herramientas para hacer la ejecución de pruebas (curl, postman mcp, docker, etc.).
- Verificar que el documento tenga toda la información necesaria para ejecutar las pruebas, si falta información, solicitarla.

# Ejecución

## Verificación de herramientas
- Verificar que las herramientas necesarias para ejecutar las pruebas estén disponibles y funcionando correctamente (curl, postman mcp, docker, etc.).

## Ejecución de pruebas

### Pasos
- Montar el entorno de desarrollo necesario para ejecutar las pruebas, esto puede incluir la ejecución de contenedores docker, la configuración de variables de entorno, etc.
- Ejecutar cada caso de uso detalladamente, usando curl u otra herramienta para hacer las peticiones a los endpoints especificados, asegurándose de proporcionar los parametros de entrada correctos.
- Si el endpoint falla, analizar el error, verificar los logs y el código para identificar la causa del fallo. Para luego ser documentada en un .md final con el resultado de la ejecución, los errores encontrados y posibles soluciones o recomendaciones.

# Salida
- Un tabla que muestres cuales resultados fueron positivos, cuales negativos, cuales casos borde se encontraron y cuales escenarios de error se presentaron.
- Un documento .md con el resultado de la ejecución, los errores encontrados y posibles soluciones o recomendaciones.