<?php
session_start();

    include "../database/conexion.php";
    date_default_timezone_set('America/Matamoros');

    $user_sucursal = intval($_POST['user_sucursal']);
    $user_project = intval($_POST['user_project']);
    $folio = $_POST['folio'];
    $cliente_id = $_POST['cliente'];
    $fecha = $_POST['fecha'];


    $hora = date('h:i a');
    $usuario_id = $_SESSION["id"];
    $usuario_nombre = $_SESSION["nombre"] . " ". $_SESSION["apellido"];
    $comentario = $_POST['comentario'];
    $direccion_cliente = $_POST['direccion_cliente'];
    $correo_cliente = $_POST['correo_cliente'];
    $telefono_cliente = $_POST['telefono_cliente'];

    $datos_clientes =  obtenerDatosCliente($con, $cliente_id, $direccion_cliente, $correo_cliente);
    if($datos_clientes == false){
        $cliente_name = 0;
    }else{
        $cliente_name = $datos_clientes["nombre"];
        $cliente_correo = $datos_clientes["correo"];
        $cliente_direccion = $datos_clientes["direccion"];
    }


    $insertar = "UPDATE ordenes SET
                                     fecha = ?, 
                                     hora = ?, 
                                     id_cliente = ?, 
                                     cliente_etiqueta = ?, 
                                     telefono = ?, 
                                     direccion = ?, 
                                     correo = ?,
                                     usuario_nombre = ?, 
                                     usuario_id = ?,
                                     comentario = ?,
                                     proyecto_id = ?,
                                     sucursal_id = ?,
                                     correo_id =?,
                                     direccion_id =? WHERE id = ?";
    $resp = $con->prepare($insertar);
    $resp->execute([$fecha, 
                    $hora, 
                    $cliente_id, 
                    $cliente_name, 
                    $telefono_cliente, 
                    $cliente_direccion, 
                    $cliente_correo, 
                    $usuario_nombre, 
                    $usuario_id,
                    $comentario,
                    $user_project,
                    $user_sucursal,
                    $correo_cliente,
                    $direccion_cliente,
                    $folio]); 
    $resp->closeCursor();

    $response = array("estatus" => true, "post"=> $_POST, "mensaje" => "Orden realizado", "datos_cliente"=> $datos_clientes);


    echo json_encode($response, JSON_UNESCAPED_UNICODE);





function obtenerDatosCliente($con, $cliente_id, $direccion_id, $correo_id){
    $queryCount = "SELECT count(*) FROM clientes WHERE id = ?";
    $resp = $con->prepare($queryCount);
    $resp->execute([$cliente_id]);
    $total = $resp->fetchColumn();

    if($total > 0){
        $selectStore = "SELECT * FROM clientes WHERE id = ?";
        $resp = $con->prepare($selectStore);
        $resp->execute([$cliente_id]);
        while ($row = $resp->fetch()) {

            if($direccion_id !== null || $direccion_id !== ""){
                $selectc = "SELECT COUNT(*) FROM detalle_direccion WHERE id = ?";
                $r = $con->prepare($selectc);
                $r->execute([$direccion_id]);
                $total_dire = $r->fetchColumn();
                $r->closeCursor();

                if($total_dire > 0){
                    $selectcm = "SELECT * FROM detalle_direccion WHERE id = ?";
                    $rv = $con->prepare($selectcm);
                    $rv->execute([$direccion_id]);
                   

                    while( $fil = $rv->fetch()){
                        $calle = ($fil['calle'] == 'null') ? '' : $fil['calle'];
                        $colonia = ($fil['colonia'] == 'null') ? '' : $fil['colonia'];
                        $numero_int = ($fil['numero_int'] == 'null') ? '' : 'interior '.$fil['numero_int'];
                        $numero_ext = ($fil['numero_ext'] == 'null') ? '' :  'numero '.$fil['numero_ext'];
                        $cp = ($fil['cp'] == 'null') ? '' : $fil['cp'];
                        $ciudad = ($fil['ciudad'] == 'null') ? '' : $fil['ciudad'];
                        $municipio = ($fil['municipio'] == 'null') ? '' : $fil['municipio'];
                        $estado = ($fil['estado'] == 'null') ? '' : $fil['estado'];
                        $pais = ($fil['pais'] == 'null') ? '' : $fil['pais'];
                        $direccion = "$calle $colonia $numero_ext $numero_int  $cp $municipio $estado $pais";

                    }
                    $rv->closeCursor();
                    $row["direccion"] = $direccion;
                }else{
                    $row["direccion"] = "Sin direccion";
                }
               
            }else{
                $row["direccion"] = "Sin direccion";
            }


            if($correo_id !== "null"){
                $selectcorr = "SELECT COUNT(*) FROM detalle_correo WHERE id = ?";
                $rz = $con->prepare($selectcorr);
                $rz->execute([$correo_id]);
                $total_corre = $rz->fetchColumn();
                

                if($total_corre > 0){
                    $selectco = "SELECT * FROM detalle_correo WHERE id = ?";
                    $rvz = $con->prepare($selectco);
                    $rvz->execute([$correo_id]);
               

                    while( $filaa = $rvz->fetch()){
                        $correo = $filaa["correo"];
                    }
                    $row["correo"] = $correo;
                }else{
                    $row["correo"] = "Sin correo";
                }
                $rz->closeCursor();
               
            }else{
                $row["correo"] = "Sin correo";

            }


            
          
          
            $data = $row;
        }
        return $data;
    }else{
        return false;
    }
}


?>