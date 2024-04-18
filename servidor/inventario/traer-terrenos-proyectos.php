<?php
if ($_POST) {
    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');


    $id_terreno = $_POST['id_terreno'];
    $consultar = $con->prepare("SELECT COUNT(*) FROM terrenos WHERE id=?");
    $consultar->execute([$id_terreno]);
    $total_terrenos = $consultar->fetchColumn();
    $consultar->closeCursor();

    if($total_terrenos > 0) {
        $consultar = $con->prepare("SELECT * FROM terrenos WHERE id=?");
        $consultar->execute([$id_terreno]);
        while ($row_terreno = $consultar->fetch()) {
            $estatus = $row_terreno["estatus"];
            if($estatus != "Disponible") {
                $proyecto = intval($row_terreno["proyecto"]);
                $manzana = $row_terreno["manzana"];
                $lote = $row_terreno["lote"];

                $consultar = $con->prepare("SELECT COUNT(*) FROM detalle_orden WHERE id_proyecto=? AND manzana=? AND lote =?");
                $consultar->execute([$proyecto, $manzana, $lote]);
                $total_detalles = $consultar->fetchColumn();
                $consultar->closeCursor();

                $estado = array();
                if($total_detalles > 0){
                    $consultar_de = $con->prepare("SELECT * FROM detalle_orden WHERE id_proyecto=? AND manzana=? AND lote =?");
                    $consultar_de->execute([$proyecto, $manzana, $lote]);
                    
                    while ($detalle_row = $consultar_de->fetch()) {
                        $pagado = $detalle_row['pagado'];
                        $restante = $detalle_row['restante'];
                        $fecha_vencimiento = $detalle_row['fecha_vencimiento'];
                        $fecha_detalle = $detalle_row['fecha_detalle'];
                        $estatus_compra = $detalle_row["estatus"];
                        $mensualidad = $detalle_row["mensualidad"];
                        $abonos = $detalle_row["abonos"];
                        $orden_id = $detalle_row["orden_id"]; 


                        $consultar = $con->prepare("SELECT COUNT(*) FROM ordenes WHERE id =?");
                        $consultar->execute([$orden_id]);
                        $total_ordenes = $consultar->fetchColumn();
                        if($total_ordenes > 0){
                            $consultar_ord = $con->prepare("SELECT * FROM ordenes WHERE id=?");
                             $consultar_ord->execute([$orden_id]);
                             while ($orden_row = $consultar_ord->fetch()) {
                                $nombre_cliente = $orden_row["cliente_etiqueta"];
                             }
                        }
                        $consultar->closeCursor();


                        $estado = array("cliente"=> $nombre_cliente, "pagado"=> $pagado, "restante"=> $restante, "fecha_vencimiento"=> $fecha_vencimiento,
                        "fecha_detalle"=> $fecha_detalle, "abonos"=> $abonos, "estatus_compra"=> $estatus_compra, "mensualidad"=> $mensualidad);
                    }
                    $consultar_de->closeCursor();
                }else{
                    $estado = false;
                }


            }else{
                $estado = false;
            }
            $response["estado"] = $estado;
            $response['terrenos'] = $row_terreno;
        }
    }else{
        $response['terrenos'][] = array();
    }
   
    $consultar = $con->prepare("SELECT COUNT(*) FROM proyectos");
    $consultar->execute([]);
    $total = $consultar->fetchColumn();

    if ($total > 0) {
        $consultar = $con->prepare("SELECT * FROM proyectos");
        $consultar->execute([]);
        while ($row = $consultar->fetch()) {
            $response['datos'][] = $row;
        }

        $response['estatus'] = true;
        $response['mensaje'] = "Se encontraron datos";
    }else{
        $response['estatus'] = false;
        $response['mensaje'] = "No se encontraron datos";

    }

    echo json_encode($response, JSON_UNESCAPED_UNICODE);
}