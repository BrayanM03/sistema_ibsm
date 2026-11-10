<?php
/**
 * Endpoint JSON del dashboard de la conferencia.
 *   ?accion=resumen&anio=2026&alcance=activos|confirmados
 *   ?accion=detalle&tipo=<tipo>&anio=2026&alcance=...&id=<posada>
 * Cada número del resumen sale de la misma consulta que la lista de detalle,
 * así el conteo y la lista siempre coinciden.
 */
session_start();
header('Content-Type: application/json; charset=utf-8');

function responder($codigo, $datos)
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if (empty($_SESSION['id']) || ($_SESSION['rol'] ?? '') != 1) {
    responder(403, ['error' => 'Sin acceso.']);
}

include "database/conexion.php";
$pdo = $con;  // alias para no cambiar el código heredado
/* ---- Parámetros (todo se valida; los valores se interpolan ya saneados) ---- */
const ANIO_PREDETERMINADO = 2026;
$anio = (int) filter_var($_GET['anio'] ?? ANIO_PREDETERMINADO, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 2000, 'max_range' => 2100, 'default' => ANIO_PREDETERMINADO],
]);
$alcance = (($_GET['alcance'] ?? '') === 'confirmados') ? 'confirmados' : 'activos';
$accion  = $_GET['accion'] ?? 'resumen';
$tipo    = preg_replace('/[^a-z_]/', '', (string) ($_GET['tipo'] ?? ''));
$id      = (int) ($_GET['id'] ?? 0);

/* ---- Piezas de SQL ---- */
$Y      = "LEFT(rm.fecha_registro, 4) = '$anio'";                 // conferencia = año de registro
$ACT    = "COALESCE(rm.estatus, 1) <> 0";                         // estatus 0 = cancelado
$S      = "$Y AND $ACT" . ($alcance === 'confirmados' ? " AND rm.confirmacion = 1" : "");
$HOTEL  = "CAST(NULLIF(TRIM(rm.hotel), '') AS UNSIGNED)";          // rm.hotel guarda posadas.id como texto

$FAM = "SELECT rm.id, rm.nombre, rm.nombre_iglesia, rm.numero_telefono, rm.hotel,
          (SELECT COUNT(*) FROM registro_esposas x       WHERE x.misionero_id = rm.id AND x.estatus = 1) AS n_esp,
          (SELECT COUNT(*) FROM registro_hijos x         WHERE x.misionero_id = rm.id AND x.estatus = 1) AS n_hij,
          (SELECT COUNT(*) FROM registro_acompanantes x  WHERE x.misionero_id = rm.id AND x.estatus = 1) AS n_aco
        FROM registro_misioneros rm WHERE $S";

$FAM_DET = "CONCAT_WS(', ',
              IF(f.n_esp > 0, 'Esposa', NULL),
              IF(f.n_hij > 0, CONCAT(f.n_hij, IF(f.n_hij = 1, ' hijo', ' hijos')), NULL),
              IF(f.n_aco > 0, CONCAT(f.n_aco, IF(f.n_aco = 1, ' acompañante', ' acompañantes')), NULL))";

$COMBOS = [  // esposa, hijos, acompañantes
    'solo' => [0, 0, 0], 'esposa' => [1, 0, 0], 'hijos' => [0, 1, 0], 'acomp' => [0, 0, 1],
    'esposa_hijos' => [1, 1, 0], 'esposa_acomp' => [1, 0, 1], 'hijos_acomp' => [0, 1, 1], 'todos' => [1, 1, 1],
];

/* Lista de misioneros con el filtro dado */
function listaMisioneros($donde, $detalle = 'rm.cargo')
{
    return "SELECT rm.nombre AS persona, $detalle AS detalle, NULL AS misionero,
                   rm.nombre_iglesia AS iglesia, rm.numero_telefono AS telefono
            FROM registro_misioneros rm WHERE $donde";
}

/* Lista de familiares (esposas, hijos, acompañantes) con el filtro dado */
function listaFamiliares($tabla, $donde, $S, $detalle)
{
    return "SELECT t.nombre AS persona, $detalle AS detalle, rm.nombre AS misionero,
                   rm.nombre_iglesia AS iglesia, rm.numero_telefono AS telefono
            FROM $tabla JOIN registro_misioneros rm ON rm.id = t.misionero_id
            WHERE t.estatus = 1 AND $donde AND $S";
}

function sqlDetalle($tipo, $id)
{
    global $Y, $ACT, $S, $FAM, $FAM_DET, $COMBOS, $HOTEL;
    $edad = "CONCAT(t.edad, ' años')";

    switch ($tipo) {
        case 'alcance':     return listaMisioneros($S);
        case 'activos':     return listaMisioneros("$Y AND $ACT");
        case 'confirmados': return listaMisioneros("$Y AND $ACT AND rm.confirmacion = 1");
        case 'pendientes':  return listaMisioneros("$Y AND $ACT AND rm.confirmacion <> 1");
        case 'cancelados':  return listaMisioneros("$Y AND COALESCE(rm.estatus, 1) = 0");

        case 'ninos':        return listaFamiliares('registro_hijos t', 't.edad <= 11', $S, $edad);
        case 'jovenes':      return listaFamiliares('registro_hijos t', 't.edad > 11', $S, $edad);
        case 'esposas':      return listaFamiliares('registro_esposas t', '1 = 1', $S, $edad);
        case 'acompanantes': return listaFamiliares('registro_acompanantes t', '1 = 1', $S, $edad);

        case 'esposas_sin_talla':
            return listaFamiliares('registro_esposas t', "(t.talla_vestido IS NULL OR TRIM(t.talla_vestido) = '')", $S, $edad);
        case 'hijos_sin_calzado':
            return listaFamiliares('registro_hijos t', '(t.numero_calzado IS NULL OR t.numero_calzado = 0)', $S, $edad);
        case 'misioneros_sin_camisa':
            return listaMisioneros("$S AND (rm.talla_camisa IS NULL OR TRIM(rm.talla_camisa) IN ('', '0', '0.00'))");

        case 'sin_hotel':
            return listaMisioneros("$S AND NOT EXISTS (SELECT 1 FROM posadas p WHERE p.estatus = 1 AND p.id = $HOTEL)");
        case 'hotel':
            return listaMisioneros("$S AND $HOTEL = " . (int) $id);
    }
    if (isset($COMBOS[$tipo])) {
        [$e, $h, $a] = $COMBOS[$tipo];
        return "SELECT f.nombre AS persona, COALESCE(NULLIF($FAM_DET, ''), 'Viene solo') AS detalle, NULL AS misionero,
                       f.nombre_iglesia AS iglesia, f.numero_telefono AS telefono
                FROM ($FAM) f
                WHERE (f.n_esp > 0) = $e AND (f.n_hij > 0) = $h AND (f.n_aco > 0) = $a";
    }
    return null;
}

try {
    /* ---------- Detalle ---------- */
    if ($accion === 'detalle') {
        $sql = sqlDetalle($tipo, $id);
        if ($sql === null) {
            responder(400, ['error' => 'Tipo de lista no válido.']);
        }
        $filas = $pdo->query("SELECT * FROM ($sql) d ORDER BY d.persona LIMIT 5000")->fetchAll();
        responder(200, ['filas' => $filas]);
    }

    /* ---------- Resumen ---------- */
    $cnt = function ($sql) use ($pdo) {
        return (int) $pdo->query("SELECT COUNT(*) FROM ($sql) c")->fetchColumn();
    };

    $claves = ['alcance', 'activos', 'confirmados', 'pendientes', 'cancelados', 'ninos', 'jovenes', 'esposas',
               'acompanantes', 'esposas_sin_talla', 'hijos_sin_calzado', 'misioneros_sin_camisa', 'sin_hotel'];
    $n = [];
    foreach ($claves as $c) {
        $n[$c] = $cnt(sqlDetalle($c, 0));
    }

    // Combinaciones: una sola consulta agrupada (bits: esposa=4, hijos=2, acompañantes=1)
    $porBits = $pdo->query(
        "SELECT (f.n_esp > 0) * 4 + (f.n_hij > 0) * 2 + (f.n_aco > 0) AS k, COUNT(*) AS n FROM ($FAM) f GROUP BY k"
    )->fetchAll(PDO::FETCH_KEY_PAIR);
    $combos = [];
    foreach ($COMBOS as $nombre => [$e, $h, $a]) {
        $combos[$nombre] = (int) ($porBits[$e * 4 + $h * 2 + $a] ?? 0);
    }

    // Hospedaje por posada
    $posadas = $pdo->query(
        "SELECT p.id, p.nombre, p.encargado, p.tipo, COUNT(f.id) AS misioneros,
                COALESCE(SUM(1 + f.n_esp + f.n_hij + f.n_aco), 0) AS personas
         FROM posadas p
         LEFT JOIN ($FAM) f ON CAST(NULLIF(TRIM(f.hotel), '') AS UNSIGNED) = p.id
         WHERE p.estatus = 1
         GROUP BY p.id, p.nombre, p.encargado, p.tipo
         ORDER BY p.tipo, p.nombre"
    )->fetchAll();
    foreach ($posadas as &$p) {
        $p['id'] = (int) $p['id'];
        $p['misioneros'] = (int) $p['misioneros'];
        $p['personas'] = (int) $p['personas'];
    }
    unset($p);

    $sinHotelPersonas = (int) $pdo->query(
        "SELECT COALESCE(SUM(1 + f.n_esp + f.n_hij + f.n_aco), 0) FROM ($FAM) f
         WHERE NOT EXISTS (SELECT 1 FROM posadas p WHERE p.estatus = 1
                           AND p.id = CAST(NULLIF(TRIM(f.hotel), '') AS UNSIGNED))"
    )->fetchColumn();

    // Años con registros (+ el año pedido y el siguiente para poder abrir la próxima conferencia)
    $anios = $pdo->query(
        "SELECT DISTINCT LEFT(fecha_registro, 4) FROM registro_misioneros WHERE fecha_registro REGEXP '^[0-9]{4}'"
    )->fetchAll(PDO::FETCH_COLUMN);
    $anios = array_map('intval', $anios);
    $anios[] = $anio;
    $anios[] = (int) date('Y') + 1;
    $anios = array_values(array_unique($anios));
    rsort($anios);

    responder(200, [
        'anio' => $anio,
        'alcance' => $alcance,
        'anios' => $anios,
        'misioneros' => [
            'vigentes' => $n['activos'], 'confirmados' => $n['confirmados'],
            'pendientes' => $n['pendientes'], 'cancelados' => $n['cancelados'],
        ],
        'personas' => [
            'misioneros' => $n['alcance'], 'esposas' => $n['esposas'], 'ninos' => $n['ninos'],
            'jovenes' => $n['jovenes'], 'acompanantes' => $n['acompanantes'],
            'total' => $n['alcance'] + $n['esposas'] + $n['ninos'] + $n['jovenes'] + $n['acompanantes'],
        ],
        'faltantes' => [
            'esposas_sin_talla' => $n['esposas_sin_talla'],
            'hijos_sin_calzado' => $n['hijos_sin_calzado'],
            'misioneros_sin_camisa' => $n['misioneros_sin_camisa'],
        ],
        'combos' => $combos,
        'hospedaje' => [
            'posadas' => $posadas,
            'sin_hotel' => ['misioneros' => $n['sin_hotel'], 'personas' => $sinHotelPersonas],
        ],
    ]);
} catch (PDOException $e) {
    error_log('dashboard: ' . $e->getMessage());
    responder(500, ['error' => 'Error al consultar la base de datos.']);
}