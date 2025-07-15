<?php
include "../database/conexion.php";

$id = $_POST['id_participante'];
$voto = $_POST['voto']; // puede venir como true o false en string

try {
    if (!isset($id) || !is_numeric($id)) {
        throw new Exception("ID inválido.");
    }

    // Validamos si el voto es positivo
    $voto_es_positivo = ($voto === "true" || $voto === true || $voto == 1);

    if ($voto_es_positivo) {
        $query = "UPDATE participantes SET votos = votos + 1 WHERE id = ?";
        $stmt = $con->prepare($query);
        $stmt->execute([$id]);

        echo json_encode([
            "estatus" => true,
            "mensaje" => "✅ ¡Voto registrado!"
        ]);
    } else {
        echo json_encode([
            "estatus" => true,
            "mensaje" => "❌ Voto negativo recibido"
        ]);
    }

} catch (Exception $e) {
    echo json_encode([
        "estatus" => false,
        "mensaje" => "Error: " . $e->getMessage()
    ]);
}
