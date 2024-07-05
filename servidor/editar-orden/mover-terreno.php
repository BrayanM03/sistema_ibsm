<?php

    if(isset($_POST["folio"])){

        session_start();
        include "../database/conexion.php";
        date_default_timezone_set('America/Matamoros');

        $folio = $_POST['folio'];
        $id_detalle = $_POST['id_detalle'];
    }

    //Verificando si existe el folio
    $COUNT = "SELECT COUNT(*) FROM ordenes WHERE id =?";
    $res = $con->prepare($COUNT);
    $res->execute([$folio]);
    $total = $res->fetchColumn();
    $res->closeCursor();

    if ($total>0) {

        //Obtener proyecto
        $select = 'SELECT proyecto_id FROM ordenes WHERE id = ?';
        $res = $con->prepare($select);
        $res->execute([$folio]);
        $proyecto_id = $res->fetchColumn();
        $res->closeCursor();

        $select = 'SELECT nombre FROM proyectos WHERE id = ?';
        $res = $con->prepare($select);
        $res->execute([$proyecto_id]);
        $nombre_proyecto = $res->fetchColumn();
        $res->closeCursor();

        $upd = "UPDATE detalle_orden SET id_proyecto = ?, proyecto = ?, orden_id = ? WHERE id = ?";
        $res = $con->prepare($upd);
        $res->execute([$proyecto_id, $nombre_proyecto, $folio, $id_detalle]);
        $res->closeCursor();

        $updt = "UPDATE abonos SET orden_id = ? WHERE detalle_id = ?";
        $res = $con->prepare($updt);
        $res->execute([$folio, $id_detalle]);
        $res->closeCursor();
    
        $estatus = true;
        $mensaje = 'Terreno actualizado';
    }else{
        $estatus = false;
        $mensaje = 'No existe es folio en el sistema';
    }

    $response = array('estatus' => $estatus, 'mensaje' =>$mensaje);
    echo json_encode($response);

    ?>