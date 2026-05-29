# InventarioWeb

Sistema web transaccional para uso interno de una empresa, orientado al control administrativo de productos, clientes, ventas, compras e inventario.

El sistema está diseñado para usuarios internos, como administradores, vendedores y encargados de bodega. No funciona como tienda en línea para clientes externos, sino como una plataforma privada para gestionar operaciones administrativas reales.

## Descripción del proyecto

**InventarioWeb** es una aplicación web administrativa desarrollada con Laravel, HTML, CSS, JavaScript y SQL Server. Su objetivo principal es permitir el control de ventas, clientes, productos, compras e inventario mediante operaciones reales sobre una base de datos.

La parte más importante del sistema es el uso de **transacciones**, especialmente al registrar ventas y compras. Por ejemplo, cuando se registra una venta, el sistema debe crear la venta, guardar el detalle de productos vendidos y descontar el stock del inventario. Si ocurre un error durante el proceso, la operación debe revertirse mediante rollback para evitar datos incompletos o inconsistentes.

## Objetivo general

Desarrollar una aplicación web transaccional, moderna y responsive para el control interno de inventario, ventas, compras, clientes y usuarios, utilizando Laravel como framework principal y SQL Server como motor de base de datos.

## Objetivos específicos

* Implementar un sistema de login para usuarios internos.
* Gestionar productos mediante operaciones CRUD.
* Registrar clientes de la empresa.
* Registrar ventas con detalle de productos vendidos.
* Descontar automáticamente el inventario al realizar una venta.
* Registrar compras y aumentar el inventario.
* Mantener un historial de movimientos de inventario.
* Aplicar transacciones para garantizar la integridad de los datos.
* Diseñar una interfaz moderna, minimalista y responsive.
* Incluir soporte visual para modo claro y modo oscuro.

## Tecnologías utilizadas

| Tecnología   | Uso                                                    |
| ------------ | ------------------------------------------------------ |
| Laravel      | Backend, rutas, controladores, modelos y transacciones |
| PHP          | Lenguaje principal del backend                         |
| HTML         | Estructura de las vistas                               |
| CSS          | Diseño visual de la aplicación                         |
| JavaScript   | Interactividad del sistema                             |
| SQL Server   | Base de datos relacional                               |
| Blade        | Motor de plantillas de Laravel                         |
| Git y GitHub | Control de versiones                                   |

## Módulos principales

### 1. Usuarios

Permite gestionar el acceso de usuarios internos al sistema.

Funciones principales:

* Inicio de sesión.
* Cierre de sesión.
* Gestión básica de usuarios.
* Control de acceso a módulos administrativos.

### 2. Productos

Permite administrar el catálogo de productos.

Funciones principales:

* Crear productos.
* Editar productos.
* Consultar productos.
* Eliminar o desactivar productos.
* Controlar precio y stock.
* Identificar productos con bajo inventario.

### 3. Clientes

Permite registrar y consultar clientes.

Funciones principales:

* Registrar clientes.
* Editar información de clientes.
* Consultar clientes.
* Asociar ventas a clientes registrados.

### 4. Ventas

Permite registrar ventas realizadas por la empresa.

Funciones principales:

* Crear una venta.
* Seleccionar cliente.
* Agregar productos vendidos.
* Guardar el detalle de venta.
* Calcular total de venta.
* Descontar inventario automáticamente.
* Validar stock disponible.
* Aplicar rollback si ocurre un error.

### 5. Detalle de venta

Permite guardar los productos incluidos en cada venta.

Funciones principales:

* Registrar producto vendido.
* Registrar cantidad vendida.
* Registrar precio de venta.
* Relacionar cada detalle con una venta.
* Relacionar cada detalle con un producto.

### 6. Compras

Permite registrar compras realizadas para abastecer inventario.

Funciones principales:

* Crear una compra.
* Registrar productos comprados.
* Aumentar stock automáticamente.
* Guardar detalle de compra.
* Aplicar transacciones para evitar errores de inventario.

### 7. Inventario

Permite controlar las existencias de productos.

Funciones principales:

* Consultar stock actual.
* Registrar entradas por compras.
* Registrar salidas por ventas.
* Visualizar movimientos de inventario.
* Detectar productos agotados o con stock bajo.

### 8. BackupsLog

Permite registrar información relacionada con respaldos de la base de datos.

Funciones principales:

* Registrar fecha de respaldo.
* Registrar usuario responsable.
* Registrar observaciones del respaldo.
* Mantener historial administrativo de backups.

## Tablas principales de la base de datos

Las tablas mínimas propuestas para el sistema son:

* Usuarios
* Clientes
* Productos
* Ventas
* DetalleVentas
* Compras
* DetalleCompras
* InventarioMovimientos
* BackupsLog

## Flujo transaccional de una venta

El registro de ventas debe ejecutarse como una transacción.

Flujo esperado:

```text
1. El usuario selecciona un cliente.
2. El usuario agrega productos a la venta.
3. El sistema valida que exista stock suficiente.
4. El sistema crea el registro principal en la tabla Ventas.
5. El sistema inserta los productos vendidos en DetalleVentas.
6. El sistema descuenta el stock en Productos.
7. El sistema registra el movimiento de salida en InventarioMovimientos.
8. Si todo es correcto, se confirma la transacción.
9. Si ocurre un error, se ejecuta rollback.
```

Ejemplo lógico:

```text
Venta registrada correctamente:
Ventas + DetalleVentas + Descuento de stock + Movimiento de inventario

Error durante el proceso:
Rollback completo, no se guarda información incompleta.
```

## Flujo transaccional de una compra

El registro de compras también debe ejecutarse como una transacción.

Flujo esperado:

```text
1. El usuario registra una compra.
2. El sistema crea el encabezado de la compra.
3. El sistema guarda los productos comprados.
4. El sistema aumenta el stock de cada producto.
5. El sistema registra movimientos de entrada en inventario.
6. Si todo es correcto, se confirma la transacción.
7. Si ocurre un error, se ejecuta rollback.
```

## Diseño de interfaz

El sistema debe tener una apariencia moderna, limpia y profesional.

Características visuales deseadas:

* Diseño minimalista.
* Estilo moderno tipo Apple.
* Bordes redondeados.
* Tarjetas limpias para información importante.
* Tablas ordenadas y legibles.
* Botones claros y consistentes.
* Diseño responsive para computadora, tablet y celular.
* Modo claro y modo oscuro.
* Menú lateral en escritorio.
* Menú adaptable para dispositivos móviles.

## Pantallas principales

El sistema contempla las siguientes pantallas:

* Login
* Dashboard administrativo
* Listado de productos
* Formulario de productos
* Listado de clientes
* Formulario de clientes
* Registro de ventas
* Detalle de ventas
* Registro de compras
* Movimientos de inventario
* Reportes básicos
* Registro de backups

## Requerimientos funcionales

| Código | Requerimiento                                                        |
| ------ | -------------------------------------------------------------------- |
| RF-01  | El sistema debe permitir iniciar sesión a usuarios internos.         |
| RF-02  | El sistema debe permitir gestionar productos.                        |
| RF-03  | El sistema debe permitir registrar clientes.                         |
| RF-04  | El sistema debe permitir registrar ventas.                           |
| RF-05  | El sistema debe guardar el detalle de cada venta.                    |
| RF-06  | El sistema debe descontar inventario al registrar una venta.         |
| RF-07  | El sistema debe impedir ventas cuando no exista stock suficiente.    |
| RF-08  | El sistema debe permitir registrar compras.                          |
| RF-09  | El sistema debe aumentar inventario al registrar una compra.         |
| RF-10  | El sistema debe mostrar movimientos de inventario.                   |
| RF-11  | El sistema debe registrar información en BackupsLog.                 |
| RF-12  | El sistema debe mostrar un dashboard con información administrativa. |
| RF-13  | El sistema debe permitir cambiar entre modo claro y modo oscuro.     |
| RF-14  | El sistema debe adaptarse a distintos tamaños de pantalla.           |

## Requerimientos no funcionales

| Código | Requerimiento                                                        |
| ------ | -------------------------------------------------------------------- |
| RNF-01 | La aplicación debe ser responsive.                                   |
| RNF-02 | La interfaz debe ser moderna, limpia y fácil de usar.                |
| RNF-03 | El sistema debe utilizar SQL Server como base de datos.              |
| RNF-04 | Las operaciones críticas deben usar transacciones.                   |
| RNF-05 | El sistema debe validar los datos antes de guardarlos.               |
| RNF-06 | El sistema debe proteger las rutas internas mediante autenticación.  |
| RNF-07 | El sistema debe mostrar mensajes claros de éxito y error.            |
| RNF-08 | El sistema debe mantener la integridad de los datos.                 |
| RNF-09 | El diseño debe funcionar correctamente en modo claro y oscuro.       |
| RNF-10 | El código debe organizarse mediante controladores, modelos y vistas. |

## Instalación del proyecto

### 1. Clonar el repositorio

```bash
git clone https://github.com/jdionicio17/InventarioWeb.git
```

### 2. Entrar a la carpeta del proyecto

```bash
cd InventarioWeb
```

### 3. Instalar dependencias de PHP

```bash
composer install
```

### 4. Instalar dependencias de Node.js

```bash
npm install
```

### 5. Crear archivo de configuración

```bash
copy .env.example .env
```

En Linux o macOS:

```bash
cp .env.example .env
```

### 6. Generar clave de aplicación

```bash
php artisan key:generate
```

### 7. Configurar conexión a SQL Server

Editar el archivo `.env` con los datos correspondientes:

```env
DB_CONNECTION=sqlsrv
DB_HOST=127.0.0.1
DB_PORT=1433
DB_DATABASE=InventarioWeb
DB_USERNAME=usuario_sql
DB_PASSWORD=contraseña_sql
```

### 8. Ejecutar migraciones

```bash
php artisan migrate
```

### 9. Ejecutar servidor de desarrollo

```bash
php artisan serve
```

### 10. Compilar recursos frontend

```bash
npm run dev
```

## Estructura sugerida del proyecto

```text
app/
├── Models/
│   ├── Usuario.php
│   ├── Cliente.php
│   ├── Producto.php
│   ├── Venta.php
│   ├── DetalleVenta.php
│   ├── Compra.php
│   ├── DetalleCompra.php
│   └── InventarioMovimiento.php
│
├── Http/
│   ├── Controllers/
│   │   ├── AuthController.php
│   │   ├── DashboardController.php
│   │   ├── ProductoController.php
│   │   ├── ClienteController.php
│   │   ├── VentaController.php
│   │   ├── CompraController.php
│   │   └── InventarioController.php
```

```text
resources/views/
├── layouts/
│   └── app.blade.php
│
├── auth/
│   └── login.blade.php
│
├── dashboard/
│   └── index.blade.php
│
├── productos/
├── clientes/
├── ventas/
├── compras/
└── inventario/
```

## Estado del proyecto

Proyecto en desarrollo.

Fases principales:

* [ ] Configuración inicial del proyecto Laravel.
* [ ] Conexión con SQL Server.
* [ ] Creación de base de datos.
* [ ] Módulo de login.
* [ ] Diseño base del dashboard.
* [ ] CRUD de productos.
* [ ] CRUD de clientes.
* [ ] Registro de ventas.
* [ ] Descuento automático de inventario.
* [ ] Registro de compras.
* [ ] Movimientos de inventario.
* [ ] Modo claro y modo oscuro.
* [ ] Diseño responsive.
* [ ] Pruebas de transacciones.

## Equipo de desarrollo

Proyecto desarrollado como aplicación web transaccional para el control administrativo de inventario, ventas, compras y clientes.

## Repositorio

```text
https://github.com/jdionicio17/InventarioWeb
```

## Licencia

Este proyecto se desarrolla con fines académicos.
