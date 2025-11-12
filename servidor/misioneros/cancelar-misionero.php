<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');
include "../database/conexion.php";

$datos = json_decode(file_get_contents('php://input'), true);
session_start();
$id_misionero= $datos['id_misionero'];

$select = "SELECT COUNT(*) FROM registro_misioneros WHERE id = ?";
$res = $con->prepare($select);
$res->execute([$id_misionero]);
$total = $res->fetchColumn();
$res->closeCursor();

if($total > 0){

    $upd ="UPDATE registro_misioneros SET estatus = 0 WHERE id = ?";
    $res = $con->prepare($upd);
    $res->execute([$id_misionero]);
    $res->closeCursor();
    $response = array("estatus" => true, "mensaje" => "Misionero cancelado con exito");
}else{
    $response = array("estatus" => false, "mensaje" => "No hay un usuario con ese ID");

}

echo json_encode($response);