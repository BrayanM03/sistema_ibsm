<?php

    if(isset($_POST["folio"])){

        session_start();
        include "../database/conexion.php";
        date_default_timezone_set('America/Matamoros');

        $folio = $_POST["folio"];

        $COUNT = "SELECT COUNT(*) FROM ordenes WHERE id =?";
        $res = $con->prepare($COUNT);
        $res->execute([$folio]);
        $total = $res->fetchColumn();
        $res->closeCursor();

if ($total>0) {
    $consultar = "SELECT * FROM ordenes WHERE id = ?";
    $resp = $con->prepare($consultar);
    $resp->execute([$folio]);
    while ($row = $resp->fetch()) {
        $id_cliente = $row['id_cliente'];
        $datos_orden = $row;
        $datos_cliente = traerDatoCliente($id_cliente, $con);
    }
}else{
    $datos_cliente = null;
    $datos_orden = null;
}

$response = array("estatus"=> true, "datos_cliente"=>$datos_cliente, "datos_orden"=>$datos_orden);
echo json_encode($response, JSON_UNESCAPED_UNICODE);

    }

    function traerDatoCliente($id, $con)
{
    $consultar = "SELECT COUNT(*) FROM clientes WHERE id = ?";
    $resp = $con->prepare($consultar);
    $resp->execute([$id]);
    $total = $resp->fetchColumn();
    $resp->closeCursor();

    if ($total>0) {
        $consultar = "SELECT * FROM clientes WHERE id = ?";
        $resp = $con->prepare($consultar);
        $resp->execute([$id]);
        while ($row = $resp->fetch()) {
            
            $id_cliente = $id;

            $select_count = "SELECT COUNT(*) FROM detalle_direccion WHERE id_usuario = ?";
            $re = $con->prepare($select_count);
            $re->execute([$id_cliente]);
            $total_dir = $re->fetchColumn();
            $re->closeCursor();

            //trayendo direccion
            if($total_dir > 0) {

                $select_count = "SELECT * FROM detalle_direccion WHERE id_usuario = ?";
                $rex = $con->prepare($select_count);
                $rex->execute([$id_cliente]);
                while ( $fila = $rex->fetch()){
                    $row["direccion"][] = $fila;
                }
                $rex->closeCursor();
            }else{
                $row["direccion"] = false;
            }

            //trayendo correo
            $select_count_correo = "SELECT COUNT(*) FROM detalle_correo WHERE id_usuario = ?";
            $rez = $con->prepare($select_count_correo);
            $rez->execute([$id_cliente]);
            $total_corr = $rez->fetchColumn();
            $rez->closeCursor();

            if($total_corr > 0) {

                $select_count_c = "SELECT * FROM detalle_correo WHERE id_usuario = ?";
                $rexz = $con->prepare($select_count_c);
                $rexz->execute([$id_cliente]);
                while ( $filaz = $rexz->fetch()){
                    $row["correos"][] = $filaz;
                }
                $rexz->closeCursor();
            }else{
                $row["correos"] = false;
            }
            
            $response = $row;
        }
        return $response;

    }else{
        return array();
    }

}

?>