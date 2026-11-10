<?php

/*
 * DataTables example server-side processing script.
 *
 * Please note that this script is intentionally extremely simple to show how
 * server-side processing can be implemented, and probably shouldn't be used as
 * the basis for a large complex system. It is suitable for simple use cases as
 * for learning.
 *
 * See http://datatables.net/usage/server-side for full details on the server-
 * side processing requirements of DataTables.
 *
 * @license MIT - http://datatables.net/license_mit
 */

/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * Easy set variables
 */

// DB table to use
$table = 'vista_misioneros';
$where = 'YEAR(fecha_registro) = 2026 AND estatus = 1 AND (confirmacion = 1 OR confirmacion = 2 OR confirmacion = 0)';
// Table's primary key
$primaryKey = 'id';

// Array of database columns which should be read and sent back to DataTables.
// The `db` parameter represents the column name in the database, while the `dt`
// parameter represents the DataTables column identifier. In this case simple
// indexes
$columns = array(
	array( 'db' => 'id', 'dt' => 0 ),
	array( 'db' => 'nombre',  'dt' => 1 ), 
	array( 'db' => 'edad', 'dt' => 2 ),
	array( 'db' => 'alergias', 'dt' => 3 ),
	array( 'db' => 'numero_telefono', 'dt' => 4 ),
	array( 'db' => 'cargo',  'dt' => 5 ),
	array( 'db' => 'correo',   'dt' => 6 ),
	array( 'db' => 'medio_transporte',   'dt' => 7 ),
	array( 'db' => 'talla_camisa',   'dt' => 8 ),
	array( 'db' => 'nombre_iglesia',   'dt' => 9 ),
	array( 'db' => 'direccion_iglesia',   'dt' => 10 ),
	array( 'db' => 'acompanantes',   'dt' => 11 ),
	array( 'db' => 'confirmacion',   'dt' => 12 ),
	array( 'db' => 'fecha_registro',   'dt' => 13 ),
	array( 'db' => 'hora_registro',   'dt' => 14 ),
	array( 'db' => 'acompanantes_extra',   'dt' => 16 ),
	array( 'db' => 'dias_visita',   'dt' => 17 ),
	array( 'db' => 'patologias',   'dt' => 18 ),
	array( 'db' => 'primera_vez',   'dt' => 19 ),
	array( 'db' => 'soporte_llegada',   'dt' => 20 ),
	array( 'db' => 'hospedaje',   'dt' => 21 ),
	array( 'db' => 'comentarios',   'dt' => 22 ),
/* 	array(
		'db'        => 'start_date',
		'dt'        => 4,
		'formatter' => function( $d, $row ) {
			return date( 'jS M y', strtotime($d));
		}
	),
	array(
		'db'        => 'salary',
		'dt'        => 5,
		'formatter' => function( $d, $row ) {
			return '$'.number_format($d);
		}
	) */
);

// SQL server connection information
include_once '../database/credenciales.php';
$sql_details = $credenciales_db;

/* * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *
 * If you just want to use the basic configuration for DataTables with PHP
 * server-side, there is no need to edit below this line.
 */

require( '../database/ssp.class.php' );

echo json_encode(
	SSP::simple( $_GET, $sql_details, $table, $primaryKey, $columns, $where )
);


