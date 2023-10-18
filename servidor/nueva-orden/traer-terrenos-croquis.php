<?php

// Incluimos el archivo de conexión a la base de datos
include '../database/conexion.php';

$_post = $_POST;

$proyecto = $_post['proyecto'];
$disp = $con->prepare("SELECT COUNT(t.id) FROM terrenos t LEFT JOIN detalle_orden de ON t.manzana = de.manzana AND t.lote = de.lote WHERE (de.estatus = 'Vigente' OR de.estatus = 'Vencida') AND t.proyecto =?;");
$disp->execute([$proyecto]);
$total_disp = $disp->fetchColumn();
$disp->closeCursor();
// Creamos un array vacío para almacenar los datos
$datos = array();
if($total_disp>0){
// Creamos una consulta preparada
$consulta = $con->prepare("SELECT t.*, de.estatus as estatus_dv FROM terrenos t LEFT JOIN detalle_orden de ON t.manzana = de.manzana AND t.lote = de.lote WHERE (de.estatus = 'Vigente' OR de.estatus = 'Vencida') AND t.proyecto =? ORDER BY t.id DESC;");
$consulta->execute([$proyecto]);
$resultado = $consulta->fetchAll(PDO::FETCH_ASSOC);
$consulta->closeCursor();
$estatus=true;
foreach ($resultado as $fila) {
    $datos[] = $fila;
}
    $response = array("estatus" => $estatus, "resultado" => $datos);
}else{
    $estatus = false;
    $mensaje = 'Todos los terrenos estan disponibles';
    $response = array("estatus" => $estatus, "resultado" => $datos);

}

echo json_encode($response);

?>

