// *****************************************************************************
// InformeHtmlService — prepara el documento independiente que imprimirá
// Puppeteer. Se mantiene separado de InformeService para que la comunicación
// HTTP y la plantilla del informe tengan responsabilidades distintas.
//
// Este servicio no muestra el HTML en una pantalla Angular. Devuelve un string
// con un documento completo porque el backend recibirá ese string y lo cargará
// en una página de Chromium antes de convertirlo en PDF.
// *****************************************************************************
import { Injectable } from '@angular/core';
import { Restaurante } from '../interface/restaurante';

// Estos datos describen los filtros que se mostrarán en la cabecera del PDF.
// La interfaz solo existe durante la comprobación de TypeScript: al ejecutar
// la aplicación no se crea ningún objeto adicional por haberla declarado.
export interface FiltrosInforme {
  busqueda: string;
  territorios: string[];
  localidades: string[];
}

@Injectable({ providedIn: 'root' })
export class InformeHtmlService {
  // El HTML incluye sus propios estilos porque Puppeteer no puede reutilizar
  // directamente los estilos SCSS encapsulados de Angular/Ionic. El método es
  // público porque InformeService lo utiliza como paso de su flujo de exportación.
  construirHTML(
    restaurantes: Restaurante[],
    imagenes: Record<string, string>,
    filtros: FiltrosInforme
  ): string {
    // .TODO - Construir un documento HTML autónomo que pueda cargar Puppeteer.
    // Cada restaurante se convierte en una fila de la tabla. El operador ?? ''
    // evita escribir "null" o "undefined" si un campo no tiene valor.
    // Aquí dibujaríamos el tr de cada restaurante, luego la mostraremos en el return
    const filas = restaurantes.map(r => `
      <tr>
        <td>${r.documentName ?? ''}</td>
        <td>${r.territory ?? ''}</td>
        <td>${r.locality ?? ''}</td>
        <td>${r.restorationType ?? ''}</td>
        <td>${r.michelinStar ?? ''}</td>
        <td>${r.repsolSun ?? ''}</td>
      </tr>
    `).join('');

    // .TODO - Definir los títulos y recorrer las imágenes Base64 para crear las
    // figuras que se mostrarán en la sección de gráficos.
    // Las claves coinciden con las imágenes generadas por Chart.js. Mantener
    // este contrato permite añadir gráficos sin pasar títulos por separado.
    // Los nombres coinciden con los nombres que hemos puesto en la variable configuraciones
    // del método obtenerImagenes, de esta manera sabemos qué título poner a cada gráfica
    const titulosGraficos: Record<string, string> = {
      //Título para bar chart vertical
      territorios: 'Restaurantes por territorio',
      //Título para line chart
      distinciones: 'Distinciones gastronómicas por territorio',
      //Título para bar chart horizontal
      tipos: 'Restaurantes por tipo de establecimiento',
      //Título para doughnut chart
      localidades: 'Localidades con más restaurantes',
    };
    // .TODO DONE 
    // Object.entries() recorre el mapa de imágenes y genera una figura por
    // cada gráfico, usando la cadena Base64 directamente como src.
    const graficos = Object.entries(imagenes)
      .map(([clave, src]) => `
        <figure class="grafico">
          <img src="${src}" alt="${titulosGraficos[clave] ?? 'Gráfica del informe'}" />
          <figcaption>${titulosGraficos[clave] ?? 'Gráfica del informe'}</figcaption>
        </figure>
      `)
      .join('');

    // .TODO -
    // Solo se muestran los filtros que tienen contenido; si no hay ninguno,
    // el PDF indica expresamente que contiene todos los restaurantes. El type
    // predicate del filter permite que TypeScript trate el resultado como
    // string[] y no como una mezcla de string y valores falsy.
    // Primero creamos un array con lo filtros aplicados para después crear resumenFiltros.
    const filtrosAplicados = [
      filtros.busqueda.trim()
        ? `Búsqueda: ${filtros.busqueda}`
        : null,

      filtros.territorios.length > 0
        ? `Territorios: ${filtros.territorios.join(', ')}`
        : null,

      filtros.localidades.length > 0
        ? `Localidades: ${filtros.localidades.join(', ')}`
        : null,
    ].filter((filtro): filtro is string => filtro !== null);

    const resumenFiltros = filtrosAplicados.length > 0
      ? filtrosAplicados.join(' · ')
      : 'Todos los restaurantes';
    // .TODO - Completar los estilos de impresión, portada, filtros, tabla y
    // sección de gráficos del documento PDF.
    // La plantilla es un template literal para poder insertar datos dinámicos
    // sin construir el documento mediante concatenaciones independientes.
    // El CSS se incluye aquí porque este HTML se renderizará fuera de Angular.
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <style>
          <!-- .TODO - Añadir clases para darle estilo a nuestro pdf --> 
        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          font-size: 11px;
          color: #333;
          margin: 0;
        }

        h1 {
          font-size: 28px;
          color: #111827;
          margin: 0 0 6px;
        }

        h2 {
          font-size: 18px;
          color: #111827;
          border-left: 5px solid #228e4a;
          border-radius: 3px;
          padding-left: 10px;
          margin: 25px 0 15px;
        }

        .portada {
          border-left: 5px solid #1542a2;
          padding: 5px 15px;
          margin-bottom: 18px;
        }

        .subtitulo {
          font-size: 11px;
          color: #64748b;
          margin: 0;
        }


        .filtros {
          background-color: #eef2f7;
          border: 1px solid #d6dfea;
          border-radius: 10px;
          padding: 12px;
          margin-bottom: 25px;
        }

        .filtros strong {
          display: block;
          font-size: 10px;
          color: #183650;
          text-transform: uppercase;
        }

        .filtro {
          display: inline-block;
          background-color: #dbeafe;
          color: #1e40af;
          border-radius: 20px;
          padding: 10px;
          font-size: 10px;
        }

        table {
          width: 100%;
        }

        th, td {
          padding: 5px;
          border: 1px solid #ddd;
          text-align: left;
        }

        th {
          background-color: #2d508c;
          color: white;
        }

        thead {
          display: table-header-group;
        }

        tbody tr:nth-child(even) {
          background-color: #f5f5f5;
        }

        tr {
          break-inside: avoid;
        }

        .seccion-graficos {
          break-before: page;
        }

        .cuadricula-graficos {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .grafico {
          margin: 0;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 10px;
          break-inside: avoid;
        }

        .grafico img {
          display: block;
          width: 100%;
          height: auto;
        }

        .grafico figcaption {
          text-align: center;
          font-weight: bold;
        }
        </style>
      </head>
      <body>
      <!-- .TODO - Añadir el contenido del PDF
        -- Añadir texto: Guía Euskadi · Generado el XX/XX/XXXX · XX restaurantes
        -- resumenFiltros
        -- filas
        -- graficos
        -->
        <section class="portada">
          <h1>Informe de Restaurantes</h1>

          <p class="subtitulo">
            Guía Euskadi · Generado el
            ${new Date().toLocaleString('es-ES')}
            · ${restaurantes.length} restaurantes
          </p>
        </section>

        <div class="filtros">
          <strong>Filtros aplicados</strong>
          ${resumenFiltros}
        </div>

        <section class="seccion-restaurantes">
          <h2>Restaurantes seleccionados</h2>

          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Territorio</th>
                <th>Localidad</th>
                <th>Tipo</th>
                <th>Michelin</th>
                <th>Repsol</th>
              </tr>
            </thead>

            <tbody>
              ${filas}
            </tbody>
          </table>
        </section>

        <section class="seccion-graficos">
          <h2>Resumen gráfico</h2>

          <div class="cuadricula-graficos">
            ${graficos}
          </div>
        </section>
        
      </body>
      </html>
    `;
  }
}