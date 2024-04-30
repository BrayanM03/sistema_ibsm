<?php
  
function traerImporte($con){
    $contar = "SELECT COUNT(*) FROM detalle_preorden WHERE usuario_id = ?";
    $re = $con->prepare($contar);
    $re->execute([$_SESSION["id"]]);
    $count = $re->fetchColumn();
    
    if($count > 0) {
        
        $consultar = "SELECT * FROM detalle_preorden WHERE usuario_id = ?";
        $resp = $con->prepare($consultar);
        $resp->execute([$_SESSION["id"]]);
        $precio = 0;
        while ($row = $resp->fetch()) {
    
            $precio += $row["precio"];   
        }
    
        return $precio;
    
    }else {
        return 0.00;
    }
}

function traerEnganches($con){
    $contar = "SELECT COUNT(*) FROM detalle_preorden WHERE usuario_id = ?";
    $re = $con->prepare($contar);
    $re->execute([$_SESSION["id"]]);
    $count = $re->fetchColumn();
    
    if($count > 0) {
        
        $consultar = "SELECT * FROM detalle_preorden WHERE usuario_id = ?";
        $resp = $con->prepare($consultar);
        $resp->execute([$_SESSION["id"]]);
        $enganche = 0;
        while ($row = $resp->fetch()) {
    
            $enganche += (floatval($row['enganche_1']) + floatval($row['enganche_3']) + floatval($row['enganche_3']));   
        }
    
        return $enganche;
    
    }else {
        return 0.00;
    }
}





?>