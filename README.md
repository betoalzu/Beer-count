# Beer Count

Web app sencilla para registrar las cervezas que bebes y ver un dashboard con estadisticas por mes, anio, marca y dia de la semana.

## Funcionalidades

- Registro de consumo con:
	- Fecha
	- Marca: Cruzcampo, Aguila dorada, Aguila sin Filtrar, Victoria Malaga
	- Formato: 222 ml, 333 ml, 1 L
	- Unidades
- Historial de consumos recientes con borrado individual.
- Borrado total del historial.
- Dashboard con:
	- Total de cervezas del mes actual.
	- Total de cervezas del anio actual.
	- Litros acumulados en mes y anio.
	- Grafico de consumo por mes (anio actual).
	- Grafico de marcas mas consumidas.
	- Grafico de consumo por dia de la semana.
- Persistencia en `localStorage` (los datos quedan guardados en tu navegador).

## Estructura

- `index.html`: estructura de la interfaz.
- `styles.css`: estilos y layout responsive.
- `app.js`: logica de registro, almacenamiento y graficos.

## Como usar

1. Abre `index.html` en tu navegador.
2. En la pestana **Registro**, agrega cada cerveza que tomes.
3. En la pestana **Dashboard**, revisa tus metricas y graficos.

## Nota

La aplicacion es 100% frontend, no requiere backend ni instalacion de dependencias.