<?php
session_start();
if ($_POST) {
    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');

    $id_sesion = $_SESSION["id"];
    $proyecto = intval($_POST['proyecto']);
    $manzana = intval($_POST["manzana"]);
    $lote = intval($_POST["lote"]);
    $precio = floatval($_POST["precio"]);
    $norte = $_POST["norte"];
    $sur = $_POST["sur"];
    $este = $_POST["este"];
    $hora = date('h:i a');
    $oeste = $_POST["oeste"];
    $enganche_1 = floatval($_POST["enganche_1"]);
    $enganche_2 = floatval($_POST["enganche_2"]);
    $enganche_3 = floatval($_POST["enganche_3"]);
    $plazo = intval($_POST["plazo"]);
    $mensualidad = floatval($_POST["mensualidad"]);
    $usuario_id = intval($_SESSION["id"]);
    $area = floatval($_POST["area"]);
    $folio = $_GET["folio"];
    $fecha_detalle = $_POST["fecha_detalle"];
    $sucursal = $_POST["sucursal"];
    $fecha = $_POST["fecha_detalle"];
    $timestamp = strtotime($fecha);
    $mes_ingles = date('F', $timestamp); 
    $meses_espanol = array("Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre");
    $mes = $meses_espanol[date('n', $timestamp)-1];
    $year = date('Y', $timestamp);

        $consulta = "SELECT COUNT(*) FROM detalle_orden WHERE id_proyecto = ? 
                                                             AND manzana = ?
                                                             AND lote = ?";
        $resp = $con->prepare($consulta);
        $resp->execute([$proyecto, $manzana, $lote]);
        $total = $resp->fetchColumn(); 
        $resp->closeCursor();
    
        
    
        if($total == 0){

            $consultar = "SELECT nombre FROM proyectos WHERE id  = ?";
            $resp = $con->prepare($consultar);
            $resp->execute([$proyecto]);
            $nombre_proyecto = $resp->fetchColumn();
            $resp->closeCursor();

            $consultar2 = "SELECT codigo, estatus FROM terrenos WHERE proyecto = ? 
            AND manzana = ?
            AND lote = ?";
            $resp = $con->prepare($consultar2);
            $resp->execute([$proyecto,  $manzana, $lote]);
            while ($fil = $resp->fetch()) {
                $codigo_terreno = $fil["codigo"];
                $terreno_disp = $fil["estatus"];
            }
           
            $resp->closeCursor();

            if($terreno_disp !== "Disponible"){

            $response = array("status"=>false, "post"=>$_POST, "message"=> "Terreno no disponible, estatus: " . $terreno_disp, "id"=>$last_id);


            }else{

                $no_abono = 0;
                $total_abonado = $enganche_1 + $enganche_2 + $enganche_3;
                $restante = $precio - $total_abonado;
                $estatus = "Vigente";
                $fecha_vencimiento = new DateTime($fecha);
                $fecha_vencimiento->modify("+1 month");
                $fecha_vencimiento_ = $fecha_vencimiento->format('Y-m-d');

                $sel = "INSERT INTO detalle_orden(id, 
                                                     codigo,
                                                     id_proyecto,
                                                     proyecto,
                                                     manzana, 
                                                     lote, 
                                                     precio,
                                                     abonos,
                                                     plazo,
                                                     mensualidad,
                                                     norte, sur, este, oeste,
                                                     usuario_id,
                                                     orden_id,
                                                     pagado,
                                                     restante,
                                                     fecha_vencimiento,
                                                     fecha_detalle,
                                                     estatus,
                                                     area) VALUES(null, ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";

            $resps = $con->prepare($sel);
            $resps->execute([$codigo_terreno, $proyecto, $nombre_proyecto, $manzana, $lote, $precio, $no_abono,
            $plazo, $mensualidad, $norte, $sur, $este, $oeste, $usuario_id, $folio, $total_abonado, $restante,
            $fecha_vencimiento_, $fecha_detalle, $estatus, $area]);
            $resps->closeCursor();
            $last_id_detalle_orden = $con->lastInsertId();

             //Actualiando
             $estatus_nuevo = "Pagando";
        $upt = "UPDATE terrenos SET estatus = ? WHERE proyecto = ? AND manzana = ? AND lote =?";
        $upt = $con->prepare($upt);
        $upt->execute([$estatus_nuevo, $proyecto, $manzana, $lote]);

            //Agrenado abonos
        if ($total_abonado > 0) {

            $restante_1 = $precio - $enganche_1;
            $restante_2 = $restante_1 - $enganche_2;
            $restante_3 = $restante_2 - $enganche_3;
            $total_abonado_1 = $enganche_1;
            $total_abonado_2 = $total_abonado_1 +  $enganche_2;
            $total_abonado_3 = $total_abonado_2 +  $enganche_3;
           

            $arreglo_enganche = array(
                array("fecha"=> $fecha, "total"=> $enganche_1, "restante"=> $restante_1, "total_abonado"=> $total_abonado_1, "mes"=> $mes, "tipo" => "Enganche", "year"=> $year),
                array("fecha"=> $fecha, "total"=> $enganche_2, "restante"=> $restante_2, "total_abonado"=> $total_abonado_2, "mes"=> $mes, "tipo" => "Enganche", "year"=> $year),
                array("fecha"=> $fecha, "total"=> $enganche_3, "restante"=> $restante_3, "total_abonado"=> $total_abonado_3, "mes"=> $mes, "tipo" => "Enganche", "year"=> $year),
            );

            foreach ($arreglo_enganche as $key => $value) {

            
                if ($value["total"] > 0) {

                    $insertar_abono = "INSERT INTO abonos (id, 
                                                            no_abono, 
                                                            fecha,
                                                            total,
                                                            restante, 
                                                            total_abonado, 
                                                            mes, 
                                                            orden_id, 
                                                            detalle_id, 
                                                            usuario_id,
                                                            tipo,
                                                            hora,
                                                            year
                                                            )
                                VALUES(null, ?,?,?,?,?,?,?,?,?,?,?,?)";
                    $respux = $con->prepare($insertar_abono);
                    $respux->execute([$no_abono, $value["fecha"], $value["total"], $value["restante"], 
                    $value["total_abonado"], $value["mes"], $folio, $last_id_detalle_orden, $usuario_id, $value["tipo"],$hora, $value["year"]]);
                    $respux->closeCursor();
                }
            }
        }
    
            $response = array("status"=>true, "post"=>$_POST, "message"=> "Terreno agregado correctamente");
    

            }
    
            
        }else{

            $response = array("status"=>false, "message"=> "Este terreno ya esta en la tabla");
        }
    
        
       
   
 
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);

}



?>