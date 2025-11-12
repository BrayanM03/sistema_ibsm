<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');
include "../database/conexion.php";

$datos = json_decode(file_get_contents('php://input'), true);
session_start();
/* print_r($datos);
die(); */

    $id_misionero= $datos['id_misionero'];
    $nombre = $datos['nombre'];
    $edad = $datos['edad'];
    $alergias = $datos['alergias'];
    $telefono = $datos['telefono'];
    $cargo = $datos['cargo'];
    $correo = $datos['correo'];
    $medio_transporte = $datos['medio-transporte'];
    $talla_camisa = $datos['talla_camisa'];
    $nombre_iglesia = $datos['nombre_iglesia'];
    $direccion_iglesia = $datos['direccion_iglesia'];
    $dias_visita = $datos['dias-visita'];
    $primera_vez = $datos['primera-vez'];
    $soporte_llegada = $datos['soporte-llegada'];
    $patologias = $datos['patologias'];
    $hotel = $datos['hotel'];
    $comentarios = $datos['comentarios'];
    $confirmado = $datos['confirmacion'];

    $select = "SELECT COUNT(*) FROM registro_misioneros WHERE id = ?";
    $res = $con->prepare($select);
    $res->execute([$id_misionero]);
    $total = $res->fetchColumn();
    $res->closeCursor();

    if($total > 0){
        $updt = "UPDATE registro_misioneros SET nombre = ?, 
                                     edad = ?, 
                                     alergias = ?,
                                     numero_telefono = ?, 
                                     cargo = ?, 
                                     correo = ?,
                                     medio_transporte = ?,
                                     talla_camisa = ?,
                                     nombre_iglesia = ?,
                                     direccion_iglesia = ?,
                                     dias_visita = ?,
                                     patologias = ?,
                                     primera_vez = ?,
                                     soporte_llegada = ?,
                                     hotel = ?,
                                     comentarios= ?,
                                     confirmacion = ?
                                      WHERE id = ? ";
        $re = $con->prepare($updt);
        $re->execute([$nombre, $edad, $alergias, $telefono, $cargo, $correo, $medio_transporte,
        $talla_camisa, $nombre_iglesia, $direccion_iglesia, $dias_visita, $patologias, $primera_vez,
        $soporte_llegada, $hotel, $comentarios, $confirmado, $id_misionero]);
        $re->closeCursor();

        if(isset($datos['nombre-esposa'])){
            $nombre_esposa = $datos['nombre-esposa'];
            $edad_esposa = $datos['edad-esposa'];
            $alergias_esposa = $datos['alergias-esposa'];
            /* $talla_vestido_esposa = $datos['talla-vestido-esposa']; */

            $updt_wife = "UPDATE registro_esposas SET nombre = ?, 
                                              edad = ?, 
                                              alergias = ?
                                        WHERE misionero_id = ? ";
            $re = $con->prepare($updt_wife);
            $re->execute([$nombre_esposa, $edad_esposa, $alergias_esposa, $id_misionero]);
            $re->closeCursor();
        }

        $response = array("estatus" => true, "mensaje" => "Datos actualizados");
    }else{
        $response = array("estatus" => false, "mensaje" => "No hay un usuario con ese ID");

    }

    echo json_encode($response);