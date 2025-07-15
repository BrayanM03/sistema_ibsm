<?php
session_start();
include "../database/conexion.php";
$id_reg = $_POST['id_reg'];

$upd = "UPDATE conferencia_jovenes SET estatus = 0 WHERE id =?";
$stmt = $con->prepare($upd);
$stmt->execute([$id_reg]);
$stmt->closeCursor();

$resp = array('estatus'=>true, 'mensaje'=>'Registro cancelado');
echo json_encode($resp);
