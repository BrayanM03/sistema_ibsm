<?php

include "../database/conexion.php";
date_default_timezone_set('America/Matamoros');

$id_proyecto = $_POST["id_proyecto"];

$delete = "DELETE FROM proyectos WHERE id = ?";
$re = $con->prepare($delete);
$re->execute([$id_proyecto]);
$re->closeCursor(); 


$delete = "DELETE FROM manzanas WHERE proyecto_id = ?";
    $re = $con->prepare($delete);
    $re->execute([$id_proyecto]);
    $re->closeCursor();

    $response = array("estatus"=> true, "mensaje"=>"Eliminado correctamente");

echo json_encode($response, JSON_UNESCAPED_UNICODE);

?>