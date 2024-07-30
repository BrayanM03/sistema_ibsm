<?php

// Incluimos el archivo de conexión a la base de datos
session_start();
include '../database/conexion.php';
date_default_timezone_set('America/Matamoros');

$abono_id = intval($_POST["id_abono"]);

$contar = "SELECT COUNT(*) FROM abonos WHERE id = ?";
    $res = $con->prepare($contar);
    $res->execute([$abono_id]);
    $total_abonos = $res->fetchColumn();
    $res->closeCursor();
 
if($total_abonos >0){

    $mes_nuevo = $_POST['mes'];
    $year_nuevo = $_POST['year'];
    $monto_nuevo = floatval($_POST['total']);
    $fecha_hora = $_POST['fecha'];
    $tipo_nuevo = $_POST['tipo'];

    $select = "SELECT * FROM abonos WHERE id = ?";
    $re = $con->prepare($select);
    $re->execute([$abono_id]);
    
    while($row = $re->fetch()){
        $tipo_abono = $row["tipo"];
        $monto_actual = $row["total"];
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
                $orden_id = $fila["orden_id"];
                $precio = $fila["precio"];
                $mensualidad = $fila["mensualidad"];
                $fecha_vencimiento_actual = $fila["fecha_vencimiento"]; 
                $abonos_cant = intval($fila["abonos"]);
            }

        
                // Convertir a timestamp
                $timestamp = strtotime($fecha_hora);
    
                // Formatear la fecha a 'YY-mm-dd'
                $fecha_formateada = date('Y-m-d', $timestamp);
    
                // Formatear la hora a 'HH:MM a'
                $hora_formateada = date('h:i a', $timestamp);

                //Actualizando montos de los abonos afectados
                $select_abonos = "SELECT * FROM abonos WHERE detalle_id = ?";
                $re = $con->prepare($select_abonos);
                $re->execute([$detalle_id]);
                $bandera =0;
                $restante_abono_ = $precio;
                $total_abonado_abono_ = 0;
                while($row = $re->fetch()){
                    if($row['id']==$abono_id){
                        $bandera = 1;
                      
                        $nuevo_pagado_abonos = $total_abonado_abono_ + $monto_nuevo;
                        $nuevo_restante_abonos = $restante_abono_ - $monto_nuevo;
                        
                        $update = "UPDATE abonos SET fecha = ?, total = ?, restante = ?, total_abonado = ?, mes = ?, tipo = ?, hora = ?, year =?
                        WHERE id = ?";
                        $stmt = $con->prepare($update);
                        $stmt->execute([$fecha_formateada, $monto_nuevo, $nuevo_restante_abonos, $nuevo_pagado_abonos, $mes_nuevo, $tipo_nuevo, $hora_formateada, $year_nuevo, $abono_id]);
                        $stmt->closeCursor();
                        $total_abonado_abono_ = $nuevo_pagado_abonos;
                        $restante_abono_ = $nuevo_restante_abonos;
                    }else{
                        if($bandera==1){
                            $siguiente_abono_id = $row['id'];
                            $monto_actual_abono = $row["total"];
                            $nuevo_pagado_abonos = $total_abonado_abono_ + $monto_actual_abono;
                            $nuevo_restante_abonos = $restante_abono_ - $monto_actual_abono;
                            
                            $update = "UPDATE abonos SET restante = ?, total_abonado = ? WHERE id = ?";
                            $stmt = $con->prepare($update);
                            $stmt->execute([$nuevo_restante_abonos, $nuevo_pagado_abonos, $siguiente_abono_id]);
                            $stmt->closeCursor();
                            $total_abonado_abono_ = $nuevo_pagado_abonos;
                            $restante_abono_ = $nuevo_restante_abonos;
    
                        }else{
                            $restante_abono_ = $row['restante'];
                            $total_abonado_abono_ = $row['total_abonado'];
                        }
                    }
                    
                }
                $re->closeCursor();

                $update = "UPDATE detalle_orden SET pagado = ?, restante = ? WHERE id = ?";
                $stmt = $con->prepare($update);
                $stmt->execute([$nuevo_pagado_abonos, $nuevo_restante_abonos, $detalle_id]);
                $stmt->closeCursor();

                calcularFechaVencimiento($con, $detalle_id, $orden_id);
                $response = array('estatus' =>true, 'mensaje' =>'Abono actualizado, se cuadrarón los demas abonos');
            
             
        }else{
            $response = array('estatus' =>false, 'mensaje' =>'No se encontró el detalle de la orden');
        }

}else{
    $response = array('estatus' =>false, 'mensaje' =>'No se encontró ese abono');
} 

echo json_encode($response);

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