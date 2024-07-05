<?php

    if(isset($_GET["id"])){

        session_start();
        include "../database/conexion.php";
        date_default_timezone_set('America/Matamoros');
        $id_detalle = $_GET['id'];
        $id_usuario = $_SESSION['id'];
        $sel = "SELECT COUNT(*) FROM detalle_orden WHERE id = ?";
        $res=$con->prepare($sel);
        $res->execute([$id_detalle]);
        $total = $res->fetchColumn();
        if($total>=1){
            $sel = "SELECT * FROM detalle_orden WHERE id = ?";
            $res=$con->prepare($sel);
            $res->execute([$id_detalle]);
            while ( $filaz = $res->fetch()){
          
                $id_detalle = $filaz['id'];
                $codigo = $filaz['codigo'];
                $id_proyecto = $filaz['id_proyecto'];
                $proyecto = $filaz['proyecto'];
                $manzana = $filaz['manzana'];
                $lote = $filaz['lote'];
                $precio = $filaz['precio'];
                $plazo = $filaz['plazo'];
                $mensualidad = $filaz['mensualidad'];
                $norte = $filaz['norte'];
                $sur = $filaz['sur'];
                $este = $filaz['este'];
                $oeste = $filaz['oeste'];
                $id_orden = $filaz['orden_id'];
                $area = $filaz['area'];
            }

            $res->closeCursor();
            $del = "DELETE FROM memoria_terreno_movido WHERE id_usuario = ?";
            $res=$con->prepare($del);
            $res->execute([$id_usuario]);
            $res->closeCursor();
            //Trayendo abonos 
            $sel = "SELECT COUNT(*) FROM abonos WHERE detalle_id = ? AND tipo = 'Enganche'";
            $res=$con->prepare($sel);
            $res->execute([$id_detalle]);
            $total_enganches = $res->fetchColumn();
            $res->closeCursor();

            if($total_enganches>0){
                $sel = "SELECT SUM(total) FROM abonos WHERE detalle_id = ? AND tipo = 'Enganche'";
                $res=$con->prepare($sel);
                $res->execute([$id_detalle]);
                $suma_enganches = $res->fetchColumn();
                $res->closeCursor();
            }else{
                $suma_enganches =0;
            }
        
      
            //Guarda en memoria
            $insert= 'INSERT INTO memoria_terreno_movido(id, id_orden, id_detalle, id_usuario) VALUES (null, ?,?,?)';
            $stmt = $con->prepare($insert);
            $stmt->execute([$id_orden, $id_detalle, $id_usuario]);
            $stmt->closeCursor();
  
            //Setear preorden
            $setar = "DELETE FROM detalle_preorden WHERE usuario_id = ?";
            $resp = $con->prepare($setar);
            $resp->execute([$_SESSION["id"]]);
            $resp->closeCursor();

            //Guarda en memoria 
            $insert= 'INSERT INTO detalle_preorden
            (id, codigo, id_proyecto, proyecto, manzana, lote, precio, plazo, enganche_1, mensualidad,
            norte, sur, este, oeste, usuario_id, area) VALUES (null, ?,?,?,?,?, ?,?,?,?,?,?,?,?,?,?)';
            $stmt = $con->prepare($insert);
            $stmt->execute([$codigo, $id_proyecto, $proyecto, $manzana, $lote, $precio, 
            $plazo, $suma_enganches, $mensualidad, $norte, $sur, $este, $oeste, $id_usuario, $area]);
            $stmt->closeCursor();

            
            $setar = "UPDATE detalle_preorden SET enganche_2 = 0, enganche_3 = 0 WHERE usuario_id = ?";
            $resp = $con->prepare($setar);
            $resp->execute([$_SESSION["id"]]);
            $resp->closeCursor();

            header('Location: ../../static/nueva-orden.php?mover_terreno=true&id_detalle='.$id_detalle . 
            '&proyecto='.$id_proyecto.'&manzana='.$manzana.'&lote='.$lote);
        }
    }


    ?>