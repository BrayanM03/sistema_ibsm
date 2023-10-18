<?php

// Incluimos el archivo de conexión a la base de datos

use PhpOffice\PhpSpreadsheet\Shared\Trend\Trend;

include '../database/conexion.php';

$_post = json_decode(file_get_contents('php://input'),true);

$folio = $_post['orden_id'];
$fecha = $_post['fecha'];

$select = "SELECT COUNT(*) FROM ordenes WHERE id =?";
$re = $con->prepare($select);
$re->execute([$folio]);
$total = $re->fetchColumn();
$re->closeCursor();

if ($total > 0) {
    $select = "SELECT * FROM ordenes WHERE id =?";
    $re = $con->prepare($select);
    $re->execute([$folio]);
    while ($rows = $re->fetch()) {
        $id_cliente = $rows["id_cliente"];
        $datos_cliente = traerDatoCliente($id_cliente, $con);
        $rows["datos_cliente"] = $datos_cliente;
        $data = $rows;

        $select_c = "SELECT COUNT(*) FROM detalle_orden WHERE orden_id = ?";
        $re = $con->prepare($select_c);
        $re->execute([$folio]);
        $total_ordenes = $re->fetchColumn();
        $re->closeCursor();

        if($total_ordenes > 0) {
           $select = "SELECT * FROM detalle_orden WHERE orden_id =?";
           $rexz = $con->prepare($select);
           $rexz->execute([$folio]);
           $penalizacion =0;
           while($rowxz = $rexz->fetch()){
               $pagado = $rowxz["pagado"];
               $saldo = $rowxz["restante"];
               $proyecto = $rowxz["proyecto"];
               $manzana = $rowxz["manzana"];
               $lote = $rowxz["lote"];
               $precio = $rowxz["precio"];
               $detalle_id = $rowxz["id"];
               $estatus_vigencia = $rowxz['estatus'];
                if($estatus_vigencia == "Vencido"){
                    
                    $penalizacion += 250;
                }else{
                    $penalizacion += 0;
                }

               $data["pagado"] = $pagado;
               $data["saldo"] = $saldo;
               $data["penalizacion"] = $penalizacion;

               $select_c = "SELECT COUNT(*) FROM abonos WHERE orden_id =? AND detalle_id =? AND fecha = ?";
               $re = $con->prepare($select_c);
               $re->execute([$folio, $detalle_id, $fecha]);
               $total_ordenes = $re->fetchColumn();
               $re->closeCursor();
       
               if ($total_ordenes > 0) {
                   $select = "SELECT * FROM abonos WHERE orden_id = ? AND detalle_id =? AND fecha = ?";
                   $resp = $con->prepare($select);
                   $resp->execute([$folio, $detalle_id, $fecha]);
                   while ($rowx = $resp->fetch()) {
                       $no_abono = $rowx["no_abono"];
                       $mes = $rowx["mes"];
                       $year = $rowx["year"];
                       $cantidad = $rowx["total"];
                       $tipo = $rowx["tipo"];
                       $penalizacion_monto = $rowx["penalizacion_monto"];
                       $data["abonos"][$detalle_id][] = array("manzana"=> $manzana, "lote"=> $lote, "no_abono"=> $no_abono,
                       "mes"=> $mes, "year"=>$year, "cantidad"=> $cantidad, "tipo"=> $tipo, "penalizacion_monto"=> $penalizacion_monto);
                   }
               }else{
                
                  $data["abonos"] = !empty($data["abonos"]) ? $data["abonos"] : null;
               }
           }
           $rexz->closeCursor();
        }else{

        }

       
    }
    $data["estatus"] = true;
    $re->closeCursor();
}else{
    $data["estatus"] = false;
}

echo json_encode($data, JSON_UNESCAPED_UNICODE);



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
            $response = $row;
        }
        return $response;

    }else{
        return array();
    }

}