<?php
session_start();
include '../database/conexion.php';

// Verificar si hay archivos subidos y datos del formulario
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['files'])) {
    try {
        // Iniciar la transacción
        $con->beginTransaction();
        $titulo = $_POST['titulo'];
        $descripcion = $_POST['descripcion'];
        $fecha = date('Y-m-d');
        $hora = date('h:i: a');
        $id_maestro = $_SESSION['id'];
        // Insertar el documento en la tabla 'documentos'
        $stmt = $conn->prepare("INSERT INTO documentos (titulo, descripcion, fecha, hora, maestro_id) VALUES (?,?,?,?,?)");
        $stmt->execute([$titulo, $descripcion, $fecha, $hora]);

        // Obtener el ID del documento insertado
        $id_documento = $conn->lastInsertId();

        // Ruta base para guardar los archivos
        $base_path = './static/docs/' . $id_documento . '/';
        
        // Crear directorio si no existe
        if (!is_dir($base_path)) {
            mkdir($base_path, 0777, true);
        }

        // Recorrer todos los archivos subidos
        foreach ($_FILES['files']['tmp_name'] as $index => $tmp_name) {
            $file_name = $_FILES['files']['name'][$index];
            $file_tmp = $_FILES['files']['tmp_name'][$index];
            $file_ext = pathinfo($file_name, PATHINFO_EXTENSION);

            // Insertar un registro en detalle_documentos para cada archivo
            $stmt = $conn->prepare("INSERT INTO detalle_documentos (id_documento, ruta_archivo) VALUES (:id_documento, :ruta_archivo)");
            $ruta_archivo = $base_path . 'file_' . uniqid() . '.' . $file_ext;
            $stmt->bindParam(':id_documento', $id_documento);
            $stmt->bindParam(':ruta_archivo', $ruta_archivo);
            $stmt->execute();

            // Obtener el ID del detalle_documentos insertado
            $id_detalle = $conn->lastInsertId();

            // Mover el archivo a su ubicación final
            $destino_final = $base_path . 'file_' . $id_detalle . '.' . $file_ext;
            move_uploaded_file($file_tmp, $destino_final);

            // Actualizar la ruta con el nombre correcto del archivo
            $stmt = $conn->prepare("UPDATE detalle_documentos SET ruta_archivo = :ruta_archivo WHERE id_detalle = :id_detalle");
            $stmt->bindParam(':ruta_archivo', $destino_final);
            $stmt->bindParam(':id_detalle', $id_detalle);
            $stmt->execute();
        }

        // Confirmar la transacción
        $conn->commit();

        echo "Documentos y archivos subidos con éxito.";

    } catch (Exception $e) {
        // En caso de error, deshacer la transacción
        $conn->rollBack();
        echo "Error al subir archivos: " . $e->getMessage();
    }
} else {
    echo "No se han subido archivos.";
}
?>