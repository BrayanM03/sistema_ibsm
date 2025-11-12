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
$table = 'vista_hijos_misioneros';
$where = 'YEAR(fecha_registro) = 2025 AND estatus = 1 AND (confirmacion = 1 OR confirmacion =2)';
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
	array( 'db' => 'numero_calzado', 'dt' => 3 ),
	array( 'db' => 'calzado_talla_mx', 'dt' => 4 ),
	array( 'db' => 'calzado_talla_usa', 'dt' => 5 ),

	array( 'db' => 'papa',   'dt' => 6 ),
	array( 'db' => 'nombre_iglesia',   'dt' => 7 ),
	array( 'db' => 'numero_telefono', 'dt' => 8 ),
	array( 'db' => 'confirmacion',   'dt' => 9 ),
	array( 'db' => 'estatus',   'dt' => 10 ),
	array( 'db' => 'fecha_registro',   'dt' => 11 ),
	array( 'db' => 'hora_registro',   'dt' => 12 )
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


