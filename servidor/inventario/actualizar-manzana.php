<?php
session_start();
if ($_POST) {
    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');

    $id_sesion = $_SESSION["id"];
    $id_manzana = $_POST['id_manzana'];
    $cantidad_lotes = $_POST["cantidad_lotes"];
  /*   $sucursal = $_POST["sucursal"]; */

   $select = "SELECT COUNT(*) FROM manzanas WHERE id = ?";
   $resp = $con->prepare($select);
    $resp->execute([$id_manzana]);
    $total = $resp->fetchColumn();
    $resp->closeCursor();

    if($total > 0){
        $select_proj = "UPDATE manzanas SET cantidad_lotes = ? WHERE id = ?";
        $re = $con->prepare($select_proj);
        $re->execute([$cantidad_lotes, $id_manzana]);
        $re->closeCursor();

         $response = array("estatus"=>true, "mensaje"=> "Manzana actualizada correctamente");
    }else{
        $response = array("estatus"=>false, "mensaje"=> "No se encontró el ID de la manzana, contactar al administrador");
    }
 
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);

}



?>