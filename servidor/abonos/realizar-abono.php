<?php

// Incluimos el archivo de conexión a la base de datos
session_start();
date_default_timezone_set('America/Matamoros');

include '../database/conexion.php'; 

function calcularFechaVencimiento($con, $detalle_id, $orden_id){

    //contamos si hay abonos relacionado con el detalle_id
    $contar = "SELECT COUNT(*) FROM abonos WHERE orden_id = ? AND detalle_id = ?";
    $res = $con->prepare($contar);
    $res->execute([$orden_id, $detalle_id]);
    $total_abonos = $res->fetchColumn();
    $res->closeCursor();

    
    //En caso de que si ahora recorremos los abonos
    if($total_abonos > 0){
        
             //traemoss los abonos relacionado con el detalle_id
    $sel_abo = "SELECT DISTINCT abonos.mes, meses.no_mes AS no_mes, abonos.year FROM `abonos` INNER JOIN meses ON abonos.mes = meses.mes WHERE abonos.orden_id = ? AND abonos.detalle_id = ? AND abonos.year = ( SELECT MAX(abonos.year) FROM `abonos` WHERE abonos.orden_id = ? AND abonos.detalle_id = ? ) ORDER BY meses.no_mes DESC LIMIT 1";
    $ress = $con->prepare($sel_abo); 
    $ress->execute([$orden_id, $detalle_id, $orden_id, $detalle_id]);
    
    while($fil = $ress->fetch()){

        $ultimo_mes = $fil["mes"];
        $no_mes = $fil["no_mes"];
        $actual_year = $fil["year"];
        if($no_mes == "12"){
            $ultimo_mes_num = $no_mes;
            $no_years = "1";

        }else if($no_mes == "11" || $no_mes == "10"){
            $ultimo_mes_num = $no_mes;
            $no_years = "0";
        }else{
            $ultimo_mes_num = "0". $no_mes;
            $no_years = "0";
        }
        $fecha_vencimiento = new DateTime("$actual_year-$ultimo_mes_num-10");
        $fecha_vencimiento->modify("+1 month");
        $fecha_vencimiento_ = $fecha_vencimiento->format('Y-m-d');

        
        
    }

   

    $fecha1 = $fecha_vencimiento_;
    $fecha2 = date("Y-m-10");

    if(strtotime($fecha1) > strtotime($fecha2)){
        $estatus = "Vigente";
    }else if(strtotime($fecha1) < strtotime($fecha2)){
        $estatus = "Vencido";
    }else if(strtotime($fecha1) == strtotime($fecha2)){
        $estatus = "Vigente";
    }else{
        $estatus = "Vencido";
      
    }
   
  

    $updt = "UPDATE detalle_orden SET estatus = ?, fecha_vencimiento = ? WHERE id = ?";
    $ree = $con->prepare($updt);
    $ree->execute([$estatus, $fecha_vencimiento_, $detalle_id]);
    $ree->closeCursor();

    
    }

}

$orden_id = intval($_POST["orden_id"]);
$detalle_id = intval($_POST["detalle_id"]);
$hora = date("h:i a");
$year = intval($_POST["year_abono"]);

if(is_numeric($orden_id) && is_numeric($detalle_id) && $orden_id !== 0 && $detalle_id !== 0){

    //variables recibidas
    $monto_abono = $_POST["monto_abono"];
    $mes_abono = $_POST["mes_abono"];
    $tipo_recibido = $_POST["tipo_abono"];
    $fecha_abono = $_POST["fecha_abono"]; 
    $usuario_id = $_SESSION["id"];
    $estatus = "Vigente";
    $arreglo_folios = [];
    

    //Traemos el registro del terrno en la orden coincidente al id
    $select = "SELECT * FROM detalle_orden WHERE id = ?";
    $re = $con->prepare($select);
    $re->execute([$detalle_id]);
    
    //Recorremos esos datos, debe de ser solo 1
    while($row = $re->fetch()){
    
        $restante = $row["restante"];
        $pagado = $row["pagado"];
        $precio = $row["precio"];
        $mensualidad = $row["mensualidad"];
        $total_abonos_actuales = $row["abonos"];
       
        
    }
    $re->closeCursor();
    
    if($tipo_recibido != "Enganche"){

        $no_abono = intval($total_abonos_actuales) + 1;
    }else{
        $no_abono = 0;
    }
   
    $nuevo_restante = floatval($restante) - floatval($monto_abono);
    $nuevo_pagado = floatval($pagado) + floatval($monto_abono);
    $saldo_adelantado = floatval($monto_abono) - floatval($mensualidad);

    
    if($nuevo_restante < 0){
        $response = array("estatus"=> false, "mensaje" => "La cantidad supera el precio del terreno","post"=> $_POST);

    }else{

        $penalizacion = 'false';
        $penalizacion_monto = 0.00;
        $insert = $con->prepare("INSERT INTO abonos(id, no_abono, fecha, total, restante,
        total_abonado, mes, orden_id, detalle_id, usuario_id, tipo, hora, year, penalizacion, penalizacion_monto)
        VALUES(null, ?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $insert->execute([$no_abono, $fecha_abono, $monto_abono,
        $nuevo_restante, $nuevo_pagado, $mes_abono, $orden_id, $detalle_id, $usuario_id, $tipo_recibido, $hora, $year, $penalizacion, $penalizacion_monto]);
        $last_id = $con->lastInsertId();
        array_push($arreglo_folios, $last_id);
        $insert->closeCursor();
   
        if($tipo_recibido != "Enganche"){
            $updt = "UPDATE detalle_orden SET abonos =?, pagado = ?, restante = ? WHERE id = ?";
            $ree = $con->prepare($updt);
            $ree->execute([$no_abono, $nuevo_pagado, $nuevo_restante, $detalle_id]);
            $ree->closeCursor();
        }else{
            $updt = "UPDATE detalle_orden SET pagado = ?, restante = ? WHERE id = ?";
            $ree = $con->prepare($updt);
            $ree->execute([$nuevo_pagado, $nuevo_restante, $detalle_id]);
            $ree->closeCursor();
        }
       



               
 
                calcularFechaVencimiento($con, $detalle_id, $orden_id);

               
                  
       
       $response = array("estatus"=> true,  "arreglo_folios"=>$arreglo_folios, "tip"=> $tipo_recibido, "mensaje" => "Abono realizado", "post"=> $_POST,
        "ides"=> "$detalle_id -- $orden_id -- $no_abono -- $nuevo_restante -- $nuevo_pagado- $usuario_id -- $");
   
    }
    
    
}else{
    $response = array("estatus"=> false, "mensaje" => "El id de la orden o del detalle no son numeros o el valor mandado es un 0","post"=> $_POST);

}



echo json_encode($response, JSON_UNESCAPED_UNICODE);

?>