<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

// Requiere sesión y rol autorizado; ajusta los roles a tu aplicación.
if (empty($_SESSION['id']) || !in_array((int)($_SESSION['rol'] ?? 0), [1, 3], true)) {
    respond(401, ['ok' => false, 'mensaje' => 'Sesión expirada o acceso no autorizado.']);
}

// Ajustar esta ruta a tu conexión real: debe proporcionar $con como PDO.
require_once __DIR__ . '/database/conexion.php';
if (!isset($con) || !($con instanceof PDO)) respond(500, ['ok' => false, 'mensaje' => 'Conexión PDO no disponible.']);
$con->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

function positiveInt(mixed $value): int {
    return filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) ?: 0;
}
function strField(array $data, string $key, int $max, bool $required = false): string {
    $value = trim((string)($data[$key] ?? ''));
    if ($required && $value === '') throw new InvalidArgumentException("El campo {$key} es obligatorio.");
    if (mb_strlen($value) > $max) throw new InvalidArgumentException("El campo {$key} supera {$max} caracteres.");
    return $value;
}
function intField(array $data, string $key, int $min, int $max): int {
    $value = filter_var($data[$key] ?? null, FILTER_VALIDATE_INT);
    if ($value === false || $value < $min || $value > $max) throw new InvalidArgumentException("Valor inválido en {$key}.");
    return $value;
}
function fetchRecord(PDO $db, string $table, int $id): array {
    $st = $db->prepare("SELECT * FROM {$table} WHERE id = ?");
    $st->execute([$id]);
    return $st->fetch(PDO::FETCH_ASSOC) ?: [];
}
function authorizedRelated(PDO $db, string $table, int $childId, int $missionaryId): bool {
    $st = $db->prepare("SELECT COUNT(*) FROM {$table} WHERE id = ? AND misionero_id = ?");
    $st->execute([$childId, $missionaryId]);
    return (int)$st->fetchColumn() > 0;
}
function syncPeople(PDO $db, string $table, int $missionaryId, array $rows, array $fields): void {
    if (count($rows) > 40) throw new InvalidArgumentException('Demasiados registros familiares.');
    $seen = [];
    foreach ($rows as $row) {
        if (!is_array($row)) throw new InvalidArgumentException('Formato de familiar inválido.');
        $id = positiveInt($row['id'] ?? 0);
        if ($id && isset($seen[$id])) throw new InvalidArgumentException('ID familiar repetido.');
        if ($id) $seen[$id] = true;
        if ($id && !authorizedRelated($db, $table, $id, $missionaryId)) throw new InvalidArgumentException('El familiar no pertenece al misionero.');
        if ($id && !empty($row['_eliminar'])) {
            $st = $db->prepare("UPDATE {$table} SET estatus = 0 WHERE id = ? AND misionero_id = ?");
            $st->execute([$id, $missionaryId]);
            continue;
        }
        if (!$id && !empty($row['_eliminar'])) continue;
        $values = [];
        foreach ($fields as $name => $kind) {
            if ($kind === 'edad') $values[$name] = intField($row, $name, 0, 120);
            elseif ($kind === 'shoe') {
                $val = (string)($row[$name] ?? '');
                if ($val !== '' && (!is_numeric($val) || (float)$val < 0 || (float)$val > 60)) throw new InvalidArgumentException('Número de calzado inválido.');
                $values[$name] = $val === '' ? null : $val;
            }
            elseif ($kind === 'flag') $values[$name] = (int)!empty($row[$name]);
            else $values[$name] = strField($row, $name, $kind, $name === 'nombre');
        }
        if (isset($values['calzado_talla_mx'], $values['calzado_talla_usa']) && $values['calzado_talla_mx'] && $values['calzado_talla_usa']) {
            throw new InvalidArgumentException('Selecciona un solo sistema de calzado.');
        }
        if ($id) {
            $assignments = implode(', ', array_map(fn($key) => "{$key} = ?", array_keys($values)));
            $st = $db->prepare("UPDATE {$table} SET {$assignments}, estatus = 1 WHERE id = ? AND misionero_id = ?");
            $st->execute([...array_values($values), $id, $missionaryId]);
        } else {
            $columns = ['misionero_id', ...array_keys($values), 'fecha_registro', 'hora_registro', 'estatus'];
            $placeholders = implode(', ', array_fill(0, count($columns), '?'));
            $st = $db->prepare('INSERT INTO ' . $table . ' (' . implode(', ', $columns) . ") VALUES ({$placeholders})");
            $st->execute([$missionaryId, ...array_values($values), date('Y-m-d'), date('h:i:s a'), 1]);
        }
    }
}

$action = $_GET['action'] ?? '';
try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'search') {
        $q = trim((string)($_GET['q'] ?? ''));
        if (mb_strlen($q) < 2 || mb_strlen($q) > 100) respond(200, ['ok' => true, 'data' => []]);
        $year = (int)($_GET['year'] ?? 2026);
        if ($year < 2024 || $year > 2100) respond(422, ['ok' => false, 'mensaje' => 'Año inválido.']);
        $sql = "SELECT id, nombre, nombre_iglesia, fecha_registro, confirmacion
                FROM registro_misioneros
                WHERE estatus = 1 AND fecha_registro >= ? AND fecha_registro < ?
                  AND (nombre LIKE ? OR CAST(id AS CHAR) LIKE ?)
                ORDER BY nombre ASC LIMIT 30";
        $st = $con->prepare($sql);
        $like = '%' . $q . '%';
        $st->execute(["{$year}-01-01", ($year + 1) . '-01-01', $like, $like]);
        respond(200, ['ok' => true, 'data' => $st->fetchAll(PDO::FETCH_ASSOC)]);
    }
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'get') {
        $id = positiveInt($_GET['id'] ?? null);
        if (!$id) respond(422, ['ok' => false, 'mensaje' => 'Folio inválido.']);
        $m = fetchRecord($con, 'registro_misioneros', $id);
        if (!$m || (int)$m['estatus'] !== 1) respond(404, ['ok' => false, 'mensaje' => 'No se encontró el misionero activo.']);
        $family = [];
        foreach (['registro_esposas' => 'esposas', 'registro_hijos' => 'hijos', 'registro_acompanantes' => 'acompanantes'] as $table => $key) {
            $st = $con->prepare("SELECT * FROM {$table} WHERE misionero_id = ? AND estatus = 1 ORDER BY id");
            $st->execute([$id]);
            $family[$key] = $st->fetchAll(PDO::FETCH_ASSOC);
        }
        $st = $con->query('SELECT id, nombre FROM posadas WHERE estatus = 1 ORDER BY nombre');
        respond(200, ['ok' => true, 'data' => ['misionero' => $m, ...$family, 'posadas' => $st->fetchAll(PDO::FETCH_ASSOC)]]);
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'save') {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (empty($_SESSION['csrf_misioneros']) || !hash_equals($_SESSION['csrf_misioneros'], $token)) respond(403, ['ok' => false, 'mensaje' => 'Token CSRF inválido.']);
        $data = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($data)) throw new InvalidArgumentException('JSON inválido.');
        $id = positiveInt($data['id'] ?? null);
        if (!$id) throw new InvalidArgumentException('Folio inválido.');
        $m = $data['misionero'] ?? [];
        if (!is_array($m)) throw new InvalidArgumentException('Datos inválidos.');
        $values = [
            'nombre' => strField($m, 'nombre', 200, true),
            'edad' => intField($m, 'edad', 0, 120),
            'alergias' => strField($m, 'alergias', 250),
            'numero_telefono' => strField($m, 'numero_telefono', 80),
            'telefono_2' => strField($m, 'telefono_2', 20),
            'cargo' => strField($m, 'cargo', 100),
            'correo' => strField($m, 'correo', 100),
            'medio_transporte' => strField($m, 'medio_transporte', 100),
            'talla_camisa' => strField($m, 'talla_camisa', 50),
            'nombre_iglesia' => strField($m, 'nombre_iglesia', 350),
            'direccion_iglesia' => strField($m, 'direccion_iglesia', 500),
            'acompanantes' => strField($m, 'acompanantes', 200),
            'acompanantes_extra' => strField($m, 'acompanantes_extra', 30),
            'dias_visita' => strField($m, 'dias_visita', 60),
            'patologias' => strField($m, 'patologias', 250),
            'primera_vez' => strField($m, 'primera_vez', 5),
            'soporte_llegada' => strField($m, 'soporte_llegada', 3),
            'hotel' => strField($m, 'hotel', 60),
            'comentarios' => strField($m, 'comentarios', 500),
            'confirmacion' => intField($m, 'confirmacion', 0, 2)
        ];
        if ($values['correo'] !== '' && !filter_var($values['correo'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Correo inválido.');
        foreach (['esposas', 'hijos', 'acompanantes'] as $key) {
            if (!isset($data[$key]) || !is_array($data[$key])) throw new InvalidArgumentException("Falta {$key}.");
        }
        $con->beginTransaction();
        $st = $con->prepare('SELECT id FROM registro_misioneros WHERE id = ? AND estatus = 1 FOR UPDATE');
        $st->execute([$id]);
        if (!$st->fetchColumn()) throw new InvalidArgumentException('Misionero no encontrado o inactivo.');
        $assignments = implode(', ', array_map(fn($key) => "{$key} = ?", array_keys($values)));
        $st = $con->prepare("UPDATE registro_misioneros SET {$assignments} WHERE id = ? AND estatus = 1");
        $st->execute([...array_values($values), $id]);
        // Una esposa activa según el modelo actual; no permitir múltiples activas.
        if (count(array_filter($data['esposas'], fn($r) => empty($r['_eliminar']))) > 1) throw new InvalidArgumentException('Solo se permite una esposa activa.');
        syncPeople($con, 'registro_esposas', $id, $data['esposas'], ['nombre'=>200, 'edad'=>'edad', 'alergias'=>250, 'talla_vestido'=>50]);
        syncPeople($con, 'registro_hijos', $id, $data['hijos'], ['nombre'=>200, 'edad'=>'edad', 'numero_calzado'=>'shoe', 'calzado_talla_mx'=>'flag', 'calzado_talla_usa'=>'flag']);
        syncPeople($con, 'registro_acompanantes', $id, $data['acompanantes'], ['nombre'=>200, 'edad'=>'edad']);
        $con->commit();
        respond(200, ['ok' => true, 'mensaje' => 'Registro y familia actualizados correctamente.']);
    }
    respond(405, ['ok' => false, 'mensaje' => 'Acción no permitida.']);
} catch (InvalidArgumentException | JsonException $e) {
    if ($con->inTransaction()) $con->rollBack();
    respond(422, ['ok' => false, 'mensaje' => $e->getMessage()]);
} catch (Throwable $e) {
    if ($con->inTransaction()) $con->rollBack();
    error_log('misioneros-api: ' . $e->getMessage());
    respond(500, ['ok' => false, 'mensaje' => 'Error interno al procesar la operación.']);
}
