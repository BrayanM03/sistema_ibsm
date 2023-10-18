<?php

// Incluimos el archivo de conexión a la base de datos
include '../database/conexion.php';

$_post = $_POST;//json_decode(file_get_contents('php://input'),true);
// Obtenemos el valor del dato enviado en la petición POST
$attr = $_post['attr'];


// Dividir la cadena en partes usando el guion como separador
$partes = explode('-', $attr);

// Verificar si la cadena tiene el formato correcto (letra-guion-número-guion-número)
if (count($partes) === 3 && $partes[0] === 'M' && is_numeric($partes[1]) && is_numeric($partes[2])) {
    // Asignar valores a las variables
    $manzana = $partes[1];
    $lote = $partes[2];
} else {
    echo "La cadena no tiene el formato correcto.";
}

$proyecto = $_post['proyecto'];

// Creamos un array vacío para almacenar los datos
$datos = array();
/* print_r([$manzana, $lote, $proyecto]);
die(); */
// Creamos una consulta preparada
$contar = $con->prepare("SELECT COUNT(*) FROM terrenos WHERE manzana = ? AND lote = ? AND proyecto = ?");
$contar->execute([$manzana, $lote, $proyecto]);
$total = $contar->fetchColumn();
$contar->closeCursor();

if($total > 0) {
  $estatus = true;
  $mensaje = 'Datos encontrados';
  $disp = $con->prepare("SELECT COUNT(*) FROM detalle_orden WHERE manzana = ? AND lote = ? AND id_proyecto = ?");
  $disp->execute([$manzana, $lote, $proyecto]);
  $total_disp = $disp->fetchColumn();
  $disp->closeCursor();

  if($total_disp>0){
    $estatus = false;
    $orden_id =0;
    $result_detalle_orden=[];
    $mensaje = 'Este terreno ya esta vendido';
    $disp = $con->prepare("SELECT orden_id, pagado, restante, fecha_vencimiento FROM detalle_orden WHERE manzana = ? AND lote = ? AND id_proyecto = ?");
    $disp->execute([$manzana, $lote, $proyecto]);
    $result_detalle_orden= $disp->fetchAll();
    $disp->closeCursor();
    foreach ($result_detalle_orden as $key => $value) {
      $orden_id = $value['orden_id'];
      $pagado_terreno = $value['pagado'];
      $restante_terreno = $value['restante'];
      $fecha_vencimiento = $value['fecha_vencimiento'];
    }

    $disp = $con->prepare("SELECT cliente_etiqueta FROM ordenes WHERE id = ?");
    $disp->execute([$orden_id]);
    $cliente_nombre = $disp->fetchColumn();
    $disp->closeCursor();
  }else{
    $cliente_nombre = '';
    $pagado_terreno = '';
    $restante_terreno = '';
    $fecha_vencimiento = '';
  }

  $consulta = $con->prepare("SELECT * FROM terrenos WHERE manzana = ? AND lote = ? AND proyecto = ?");
  $consulta->execute([$manzana, $lote, $proyecto]);
  
  // Obtenemos el resultado de la consulta
  $resultado = $consulta->fetchAll(PDO::FETCH_ASSOC);
  
  // Iteramos sobre el resultado y agregamos cada fila al array
  foreach ($resultado as $fila) {
        $datos = $fila;
        
    }
    $response = array("estatus" => $estatus, "resultado" => $datos, "mensaje" => $mensaje, 'cliente' => $cliente_nombre, 'fecha_vencimiento'=>$fecha_vencimiento, 'restante'=>$restante_terreno, 'pagado'=>$pagado_terreno);
}else{
  $response = array("estatus" => false, "resultado" => $datos, "post"=> $_post, "mensaje" => "Sin datos encontrados", 'query' => $contar);

}

 
// Devolvemos los datos en formato JSON
echo json_encode($response, JSON_UNESCAPED_UNICODE);
