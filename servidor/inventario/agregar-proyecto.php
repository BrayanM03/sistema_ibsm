<?php
session_start();
if ($_POST) {
    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');

    $id_sesion = $_SESSION["id"];
    $nombre_proyecto = $_POST["nombre_proyecto"];
    $fecha = date("Y-m-d");
    $sucursal_id = $_POST["sucursal_id"];


    if($nombre_proyecto !== ""){
         $insert = "INSERT INTO proyectos(id, nombre, fecha, sucursal_id)
         VALUES(null, ?,?,?)";
         $res = $con->prepare($insert);
         $res->execute([$nombre_proyecto, $fecha, $sucursal_id]);
         $res->closeCursor();

         $response = array("status"=>true, "mensaje"=> "Dato insertado correctamente");
    }else{
        $response = array("status"=>false, "mensaje"=> "Agregale un nombre al proyecto");
    }
 
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);

}



?>