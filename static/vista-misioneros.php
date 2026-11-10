<?php
// Incluir solo después de autenticar al usuario.
if (session_status() !== PHP_SESSION_ACTIVE) session_start();


if (empty($_SESSION['id']) || !in_array((int)($_SESSION['rol'] ?? 0), [1, 3], true)) {
    http_response_code(403);
    exit('Acceso restringido.');
}
if (empty($_SESSION['csrf_misioneros'])) $_SESSION['csrf_misioneros'] = bin2hex(random_bytes(32));
?>
<style>
  .ibsm-shell {max-width: 1280px;margin:auto}
  .ibsm-result {cursor:pointer;transition:background .15s}
  .ibsm-result:hover,.ibsm-result:focus {background:#fff8e5}
  .ibsm-hero {border-left:5px solid #f59e0b}
  .ibsm-family {border:1px solid #e5e7eb;border-radius:12px;padding:1rem;margin-bottom:.75rem;background:#fcfcfd}
  .ibsm-label {font-size:.8rem;font-weight:600;margin-bottom:.35rem;color:#475569}
  .ibsm-input {border-radius:8px}
  .ibsm-section-head {display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap}
  .ibsm-savebar {position:sticky;bottom:12px;z-index:20;border:1px solid #e5e7eb;box-shadow:0 10px 28px #0002;border-radius:12px;background:#fff;padding:12px}
  .ibsm-empty {border:1px dashed #cbd5e1;border-radius:14px;padding:3rem 1rem;text-align:center;color:#64748b;background:#fff}
  @media(max-width:767px) {.ibsm-savebar .btn {width:100%}.ibsm-family {padding:.75rem}}
</style>
<div class="container-fluid p-0 ibsm-shell" id="ibsmEditor" data-api="servidor/misioneros-api.php" data-csrf="<?= htmlspecialchars($_SESSION['csrf_misioneros'], ENT_QUOTES, 'UTF-8') ?>">
  <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
    <div><h1 class="h3 mb-1">Gestión de misioneros</h1><div class="text-muted">XXXV Conferencia Misionera · 2026</div></div>
    <span class="badge bg-warning text-dark fs-6">IBSM Matamoros</span>
  </div>
  <div class="card mb-4">
    <div class="card-body">
      <label for="ibsmSearch" class="form-label fw-bold">Buscar por nombre o folio</label>
      <div class="row g-2">
        <div class="col-12 col-md-9"><input type="search" class="form-control form-control-lg" id="ibsmSearch" placeholder="Ej. Juan Pérez o 750" autocomplete="off" aria-describedby="ibsmHint"></div>
        <div class="col-12 col-md-3"><button type="button" id="ibsmSearchBtn" class="btn btn-primary btn-lg w-100"><i class="align-middle" data-feather="search"></i> Buscar</button></div>
      </div>
      <div id="ibsmHint" class="form-text">Se muestran hasta 30 coincidencias de misioneros activos inscritos en 2026.</div>
      <div id="ibsmSearchStatus" class="small mt-2 text-muted" role="status" aria-live="polite"></div>
      <div id="ibsmResults" class="list-group mt-2"></div>
    </div>
  </div>
  <div id="ibsmEmpty" class="ibsm-empty"><h4>Selecciona un misionero</h4><p class="mb-0">Busca su nombre o folio para consultar y editar sus datos y los de su familia.</p></div>
  <div id="ibsmDetails" hidden>
    <div class="card ibsm-hero mb-3"><div class="card-body d-flex justify-content-between align-items-center flex-wrap gap-2">
      <div><span class="text-muted small" id="ibsmFolio"></span><h3 class="h4 mb-1" id="ibsmNombre"></h3><span id="ibsmIglesia" class="text-muted"></span></div>
      <span id="ibsmEstado" class="badge bg-secondary"></span>
    </div></div>
    <form id="ibsmForm" novalidate>
      <div class="card mb-3"><div class="card-header"><h5 class="card-title mb-0">Datos del misionero</h5></div><div class="card-body"><div class="row g-3" id="ibsmMisioneroFields"></div></div></div>
      <div class="card mb-3"><div class="card-header"><div class="ibsm-section-head"><h5 class="card-title mb-0">Esposa</h5><button id="ibsmAddEsposa" type="button" class="btn btn-outline-primary btn-sm">+ Agregar esposa</button></div></div><div class="card-body" id="ibsmEsposas"></div></div>
      <div class="card mb-3"><div class="card-header"><div class="ibsm-section-head"><h5 class="card-title mb-0">Hijos</h5><button id="ibsmAddHijo" type="button" class="btn btn-outline-primary btn-sm">+ Agregar hijo/a</button></div></div><div class="card-body" id="ibsmHijos"></div></div>
      <div class="card mb-3"><div class="card-header"><div class="ibsm-section-head"><h5 class="card-title mb-0">Acompañantes</h5><button id="ibsmAddAc" type="button" class="btn btn-outline-primary btn-sm">+ Agregar acompañante</button></div></div><div class="card-body" id="ibsmAcompanantes"></div></div>
      <div class="ibsm-savebar d-flex align-items-center justify-content-between flex-wrap gap-2"><span class="small text-muted" id="ibsmSaveStatus">Los cambios no se guardan hasta presionar Guardar.</span><button type="submit" id="ibsmSave" class="btn btn-success btn-lg">Guardar cambios</button></div>
    </form>
  </div>
</div>
<script src="js/editor-misioneros.js" defer></script>
