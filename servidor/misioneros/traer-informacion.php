<?php
session_start();
include "../database/conexion.php";

$id_solicitud = $_POST['id_misionero'];
$query = "SELECT count(*) FROM registro_misioneros WHERE id = ?";
$stmt = $con->prepare($query);
$stmt->execute([$id_solicitud]);
$exists = $stmt->fetchColumn();
$stmt->closeCursor();

if($exists>0){
    $query = "SELECT * FROM registro_misioneros WHERE id = ?";
    $stmt = $con->prepare($query);
    $stmt->execute([$id_solicitud]);
    while ($row = $stmt->fetch()) {
        $response['datos'] = $row;
    }

    $query = "SELECT count(*) FROM registro_esposas WHERE misionero_id = ?";
    $stmt = $con->prepare($query);
    $stmt->execute([$id_solicitud]);
    $rols_exists = $stmt->fetchColumn();
    $stmt->closeCursor();
    if($rols_exists>0){
        $query = "SELECT * FROM registro_esposas WHERE misionero_id = ?";
        $stmt = $con->prepare($query);
        $stmt->execute([$id_solicitud]);
        while ($row = $stmt->fetch()) {
            $response['datos']['esposa'][] = $row;
        }}else{
            $response['datos']['esposa'] = [];
        }

    
        $query = "SELECT count(*) FROM registro_hijos WHERE misionero_id = ?";
        $stmt = $con->prepare($query);
        $stmt->execute([$id_solicitud]);
        $rols_exists = $stmt->fetchColumn();
        $stmt->closeCursor();
        if($rols_exists>0){
            $query = "SELECT * FROM registro_hijos WHERE misionero_id = ?";
            $stmt = $con->prepare($query);
            $stmt->execute([$id_solicitud]);
            while ($row = $stmt->fetch()) {
                $response['datos']['hijos'][] = $row;
            }}  else{
                $response['datos']['hijos'] = [];
            }  

            $query = "SELECT count(*) FROM registro_acompanantes WHERE misionero_id = ?";
        $stmt = $con->prepare($query);
        $stmt->execute([$id_solicitud]);
        $rols_exists = $stmt->fetchColumn();
        $stmt->closeCursor();
       $response['datos']['acompanantes'] = [];
        if($rols_exists>0){
            $query = "SELECT * FROM registro_acompanantes WHERE misionero_id = ?";
            $stmt = $con->prepare($query);
            $stmt->execute([$id_solicitud]);
            while ($row = $stmt->fetch()) {
                $response['datos']['acompanantes'][] = $row;
            }}  else{
                $response['datos']['acompanantes'] = [];
            }  

    $response['mensaje'] = 'Datos encontrados';
    $response['estatus'] = true;
    echo json_encode($response);
}else{
    $response = array('estatus'=>false, 'mensaje'=>'Datos no encontrados');
}


?>