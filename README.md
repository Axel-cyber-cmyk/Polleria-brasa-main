# Brasa Perú

Aplicación de restaurante en React con una API PHP y base de datos MySQL/MariaDB para XAMPP. Incluye el sitio para clientes, reservas conectadas a la base de datos y un panel de operaciones.

## Requisitos

- Windows con XAMPP, que incluye Apache, MySQL/MariaDB y phpMyAdmin.
- Node.js y npm.
- Visual Studio Code (opcional, para editar el proyecto).

## Preparar Apache, MySQL y la base de datos

1. Descomprime la carpeta `Polleria-brasa-main` dentro de `C:\xampp\htdocs\`, de modo que el archivo de API quede en `C:\xampp\htdocs\Polleria-brasa-main\backend\api\index.php`.
2. Abre el panel de control de XAMPP e inicia **Apache** y **MySQL**.
3. Abre `http://localhost/phpmyadmin`.
4. En phpMyAdmin selecciona **Importar**, elige `database/brasa_peru.sql` y pulsa **Importar**. El script crea `brasa_peru`, sus tablas y datos de ejemplo para mesas y productos.
5. Si tu usuario MySQL no es `root` sin contraseña, ajusta `DB_USER` y `DB_PASSWORD` en `backend/config.php`.
6. Comprueba la conexión abriendo `http://localhost/Polleria-brasa-main/backend/api/index.php?resource=health`. Debe responder con `"baseDeDatos":"conectada"`.

phpMyAdmin sirve para administrar la base de datos. La interfaz React se ejecuta aparte con Node.js; Apache entrega la API PHP.

## Ejecutar React desde VS Code

1. Abre en VS Code la carpeta `C:\xampp\htdocs\Polleria-brasa-main`.
2. Abre una terminal integrada en esa carpeta.
3. Instala las dependencias fijadas en el lockfile con `npm ci`.
4. La configuración `.env.example` ya apunta al API bajo `http://localhost/Polleria-brasa-main`. Si cambiaste el nombre o la ubicación URL del proyecto, copia `.env.example` como `.env.local`, ajusta `REACT_APP_API_BASE_URL` y reinicia React.
5. Ejecuta `npm start` y abre `http://localhost:3000`.

Deja Apache y MySQL activos mientras uses la aplicación. Detén React con `Ctrl+C` en su terminal.

## Funciones incluidas

- Página principal con escena animada de una familia compartiendo pollo a la brasa y botón para repetirla.
- Platos destacados y carta pública cargados desde MySQL.
- Formulario de reserva con consulta dinámica de mesas disponibles, validación, guardado y edición.
- Panel de operaciones con reservas, clientes, mesas, carta y resumen de datos de hoy.
- Estados de carga, errores de conexión y filtros de búsqueda/categoría.

## Datos y API

El esquema está en `database/brasa_peru.sql`. `clientes` almacena datos de contacto; `reservas` se relaciona con clientes y mesas; `productos` guarda la carta; `mesas` guarda capacidad y estado.

La API está en `backend/api/index.php`; la conexión PDO se configura en `backend/config.php`. Rutas principales:

- `GET ?resource=health`, `mesas`, `clientes`, `productos` y `reservas`.
- `POST ?resource=reservas` para crear una reserva.
- `PUT ?resource=reservas&id=...` para editarla.
- `DELETE ?resource=reservas&id=...` para eliminarla.
- `PUT ?resource=mesas&id=...` para guardar su estado.

El listado de carta es de solo lectura desde el panel; los productos iniciales se pueden ajustar en phpMyAdmin. La app está preparada para el entorno local de desarrollo de esta entrega; la ruta del panel de operaciones no implementa inicio de sesión.

## UX y presentación

- [Revisión e iteraciones UX](docs/revision-ux.md)
- [Protocolo y registro de pruebas de usabilidad](docs/pruebas-usabilidad.md)
- [Guion para la presentación final](docs/presentacion-final.md)

Las pruebas con participantes aún deben realizarse. Los documentos incluyen tareas y campos en blanco para registrar observaciones reales, sin inventar resultados.

## Rendimiento, pruebas y actualizaciones

- [Rutina de mantenimiento, medición y publicación](docs/mantenimiento.md)

GitHub Actions ejecuta las pruebas y genera una compilación de producción en cada cambio. Dependabot propone actualizaciones semanales de paquetes y acciones; revisa y valida cada propuesta antes de integrarla.
