<?php

// Incluimos el archivo de conexión a la base de datos
session_start();
include '../database/conexion.php';
date_default_timezone_set('America/Matamoros');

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
    }else{
        $estatus = "Vencido";
      
    }


    $updt = "UPDATE detalle_orden SET estatus = ?, fecha_vencimiento = ? WHERE id = ?";
    $ree = $con->prepare($updt);
    $ree->execute([$estatus, $fecha_vencimiento_, $detalle_id]);
    $ree->closeCursor();

    
    }

}

$abono_id = intval($_POST["abono_id"]);

if(is_numeric($abono_id) && $abono_id !== 0){
    
    $usuario_id = $_SESSION["id"];

    $tipo = "Abono";

      

    $contar = "SELECT COUNT(*) FROM abonos WHERE id = ?";
    $res = $con->prepare($contar);
    $res->execute([$abono_id]);
    $total_abonos = $res->fetchColumn();
    $res->closeCursor();

    if($total_abonos > 0){

        $select = "SELECT * FROM abonos WHERE id = ?";
        $re = $con->prepare($select);
        $re->execute([$abono_id]);
        
        while($row = $re->fetch()){
            $tipo_abono = $row["tipo"];
            $total_abono = $row["total"];
            $detalle_id = $row["detalle_id"];
        }

        $re->closeCursor();

        $contar_detalle = "SELECT COUNT(*) FROM detalle_orden WHERE id = ?";
            $res = $con->prepare($contar_detalle);
            $res->execute([$detalle_id]);
            $total_detalle = $res->fetchColumn();
            $res->closeCursor();


            if($total_detalle > 0){

                $traer = "SELECT * FROM detalle_orden WHERE id = ?";
                $rec = $con->prepare($traer);
                $rec->execute([$detalle_id]);

                while($fila = $rec->fetch()){

                    $restante_actual = $fila["restante"];
                    $pagado_actual = $fila["pagado"];
                    $orden_id = $fila["orden_id"];
                    $precio = $fila["precio"];
                    $mensualidad = $fila["mensualidad"];
                    $fecha_vencimiento_actual = $fila["fecha_vencimiento"]; 
                    $abonos_cant = intval($fila["abonos"]);
                }


            //$no_abono = intval($total_abonos) - 1;
            $nuevo_restante = floatval($restante_actual) + floatval($total_abono);
            $nuevo_pagado = floatval($pagado_actual) - floatval($total_abono);

            if($tipo_abono == "Enganche" || $tipo_abono == "Adelanto"){
                $cant_nueva_abonos = $abonos_cant;

            }else{
                $cant_nueva_abonos = $abonos_cant -1;

            }
            $updt = "UPDATE detalle_orden SET abonos = ?, pagado = ?, restante = ? WHERE id = ?";
            $ree = $con->prepare($updt);
            $ree->execute([$cant_nueva_abonos, $nuevo_pagado, $nuevo_restante, $detalle_id]);
            $ree->closeCursor();

            $del = "DELETE FROM abonos WHERE id = ?";
            $ree = $con->prepare($del);
            $ree->execute([$abono_id]);
            $ree->closeCursor();

             //contamos si hay abonos relacionado con el detalle_id
             $contar = "SELECT COUNT(*) FROM abonos WHERE orden_id = ? AND detalle_id = ?";
             $res = $con->prepare($contar);
             $res->execute([$orden_id, $detalle_id]);
             $total_abonos = $res->fetchColumn();
             $res->closeCursor();
 
             
             //En caso de que si ahora recorremos los abonos
             if($total_abonos > 0){
 
                     //contamos si hay abonos relacionado con el detalle_id
             $sel_abo = "SELECT * FROM abonos WHERE orden_id = ? AND detalle_id = ? ORDER BY fecha ASC";
             $ress = $con->prepare($sel_abo); 
             $ress->execute([$orden_id, $detalle_id]);
             
             while($fil = $ress->fetch()){
                 $tipo_abono_arr = $fil['tipo'];
            

                    //Seteando nueva fecha vencimiento
            if($tipo_abono_arr == "Abono" && floatval($fil['total']) >= floatval($mensualidad) ){
                
                calcularFechaVencimiento($con, $detalle_id, $orden_id);
            }else{

                calcularFechaVencimiento($con, $detalle_id, $orden_id);
            }

    
 
             }
             $ress->closeCursor();
 
             }        
             

            



            $response = array("estatus"=> true,
            "tipo"=>  $tipo_abono_arr . ' -- ' . $total_abonos,
            "dat"=>"$pagado_actual - $restante_actual",
            "mensaje" => "Abono eliminado", "post"=> $_POST);
       
            }else{

             $response = array("estatus"=> false, "mensaje" => "","post"=> $_POST);

            }

            



    }else{
    $response = array("estatus"=> false, "mensaje" => "No hay abonos con este id: $abono_id","post"=> $_POST);

    }
    
    
   
}else{
    $response = array("estatus"=> false, "mensaje" => "El id de la orden o del detalle no son numeros o el valor mandado es un 0","post"=> $_POST);

}



echo json_encode($response, JSON_UNESCAPED_UNICODE);

?>