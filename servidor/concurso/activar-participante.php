<?php
session_start();
include "../database/conexion.php";
$id_reg = $_POST['id_reg'];

$upd = "UPDATE participantes SET activo =0";
$stmt = $con->prepare($upd);
$stmt->execute();
$stmt->closeCursor();


$upd = "UPDATE participantes SET activo =1 WHERE id= ?";
$stmt = $con->prepare($upd);
$stmt->execute([$id_reg]);
$stmt->closeCursor();

$resp = array('estatus'=>true, 'mensaje'=>'Participantes activado');
echo json_encode($resp);
