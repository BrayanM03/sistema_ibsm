(function ($) {
    'use strict';

    /* ---- Configuración ---- */
    var URL_DATOS = '../servidor/dashboard.php';
    var ANIO_PREDETERMINADO = 2026; // conferencia que se abre por defecto

    var estado = { anio: ANIO_PREDETERMINADO, alcance: 'activos' };
    var nf = new Intl.NumberFormat('es-MX');
    var tablaDetalle = null;
    var ultimoFoco = null;

    var TITULOS = {
        activos: 'Misioneros vigentes',
        confirmados: 'Misioneros confirmados',
        pendientes: 'Misioneros sin confirmar',
        cancelados: 'Misioneros cancelados',
        ninos: 'Niños (0 a 11 años)',
        jovenes: 'Jóvenes (12 años o más)',
        esposas: 'Esposas',
        acompanantes: 'Acompañantes',
        esposas_sin_talla: 'Esposas sin talla de vestido',
        hijos_sin_calzado: 'Hijos sin número de calzado',
        misioneros_sin_camisa: 'Misioneros sin talla de camisa',
        sin_hotel: 'Misioneros sin hospedaje'
    };

    var COMBOS = [
        ['solo', 'Viene solo', 'Sin esposa, hijos ni acompañantes'],
        ['esposa', 'Solo con esposa', ''],
        ['hijos', 'Solo con hijos', ''],
        ['acomp', 'Solo con acompañantes', ''],
        ['esposa_hijos', 'Con esposa e hijos', ''],
        ['esposa_acomp', 'Con esposa y acompañantes', ''],
        ['hijos_acomp', 'Con hijos y acompañantes', ''],
        ['todos', 'Con esposa, hijos y acompañantes', '']
    ];
    COMBOS.forEach(function (c) { TITULOS[c[0]] = 'Misioneros: ' + c[1].toLowerCase(); });

    var LENGUAJE = {
        search: 'Buscar:', lengthMenu: 'Mostrar _MENU_', info: '_START_ a _END_ de _TOTAL_',
        infoEmpty: 'Sin resultados', infoFiltered: '(de _MAX_)', zeroRecords: 'Nada coincide con la búsqueda',
        emptyTable: 'No hay personas en esta lista',
        paginate: { first: '«', last: '»', next: '›', previous: '‹' }
    };

    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function num(n) { return nf.format(n || 0); }
    function pct(parte, total) { return total ? Math.round(parte * 100 / total) + '%' : '0%'; }

    /* ---- Carga ---- */
    function cargar() {
        var $dash = $('#dash').addClass('cargando');
        $('#dash-error').prop('hidden', true);
        $.getJSON(URL_DATOS, { accion: 'resumen', anio: estado.anio, alcance: estado.alcance })
            .done(pintar)
            .fail(function (xhr) {
                var msg = (xhr.responseJSON && xhr.responseJSON.error) || 'No se pudo cargar el dashboard. Intenta actualizar.';
                $('#dash-error').text(msg).prop('hidden', false);
            })
            .always(function () { $dash.removeClass('cargando'); });
    }

    function pintar(d) {
        // Selector de años
        var $a = $('#f-anio').empty();
        d.anios.forEach(function (a) { $a.append($('<option>').val(a).text(a)); });
        $a.val(d.anio);
        $('#f-alcance').val(d.alcance);
        $('#dash-anio-titulo').text(d.anio);

        var m = d.misioneros, p = d.personas, f = d.faltantes;
        var totalReg = m.vigentes + m.cancelados;
        $('#dash-vacio').prop('hidden', totalReg > 0);
        $('#dash-cuerpo').prop('hidden', totalReg === 0);

        // Números simples
        var simples = {
            vigentes: m.vigentes, confirmados: m.confirmados, pendientes: m.pendientes, cancelados: m.cancelados,
            personas_total: p.total, ninos: p.ninos, jovenes: p.jovenes, esposas: p.esposas, acompanantes: p.acompanantes
        };
        Object.keys(simples).forEach(function (k) { $('[data-k="' + k + '"]').text(num(simples[k])); });

        // Barra de estado (proporcional al total de registros del año)
        $('#barra-estado').html(
            [['confirmados', 'ok', m.confirmados, 'Confirmados'],
             ['pendientes', 'pend', m.pendientes, 'Sin confirmar'],
             ['cancelados', 'cancel', m.cancelados, 'Cancelados']].map(function (s) {
                return '<button type="button" class="s-' + s[1] + '" data-tipo="' + s[0] + '" style="flex:' + s[2] + ' 1 0"' +
                       (s[2] ? '' : ' hidden') + ' title="' + s[3] + ': ' + s[2] + ' (' + pct(s[2], totalReg) + ')" aria-label="' + s[3] + ': ' + s[2] + '"></button>';
            }).join('')
        );

        // Datos por completar
        Object.keys(f).forEach(function (k) {
            var $b = $('[data-tipo="' + k + '"][data-faltante]');
            var n = f[k];
            $b.toggleClass('completo', n === 0).attr('aria-disabled', n === 0 ? 'true' : null);
            $b.find('b').text(n === 0 ? 'Completo' : num(n));
        });

        // Combinaciones
        var base = p.misioneros;
        var max = Math.max.apply(null, COMBOS.map(function (c) { return d.combos[c[0]]; }).concat(1));
        $('#lista-combos').html(COMBOS.map(function (c) {
            var n = d.combos[c[0]];
            return '<li><button type="button" data-tipo="' + c[0] + '"' + (n ? '' : ' disabled') + '>' +
                '<span class="lbl">' + esc(c[1]) + '</span>' +
                '<span class="pista"><i style="width:' + (n * 100 / max) + '%"></i></span>' +
                '<span class="val"><b>' + num(n) + '</b>' + pct(n, base) + '</span></button></li>';
        }).join(''));

        // Hospedaje
        var h = d.hospedaje, sin = h.sin_hotel;
        var conHotel = base - sin.misioneros;
        $('#hosp-resumen').text(num(conHotel) + ' de ' + num(base) + ' misioneros ya tienen hospedaje asignado.');
        var maxH = Math.max.apply(null, h.posadas.map(function (x) { return x.misioneros; }).concat(sin.misioneros, 1));
        var tarjetas = ['<button type="button" class="dash-posada sin" data-tipo="sin_hotel"' + (sin.misioneros ? '' : ' disabled') + '>' +
            '<span class="top"><span class="nom">Sin hospedaje</span><span class="tipo">Pendiente</span></span>' +
            '<span class="enc">Misioneros sin posada asignada</span>' +
            '<span class="cifras"><b>' + num(sin.misioneros) + '</b> misioneros · ' + num(sin.personas) + ' personas</span>' +
            '<span class="pista"><i style="width:' + (sin.misioneros * 100 / maxH) + '%"></i></span></button>'];
        h.posadas.forEach(function (x) {
            tarjetas.push('<button type="button" class="dash-posada" data-tipo="hotel" data-id="' + x.id + '" data-titulo="' + esc(x.nombre) + '"' + (x.misioneros ? '' : ' disabled') + '>' +
                '<span class="top"><span class="nom">' + esc(x.nombre) + '</span><span class="tipo">' + esc(x.tipo) + '</span></span>' +
                '<span class="enc">Encargado: ' + esc(x.encargado) + '</span>' +
                '<span class="cifras"><b>' + num(x.misioneros) + '</b> misioneros · ' + num(x.personas) + ' personas</span>' +
                '<span class="pista"><i style="width:' + (x.misioneros * 100 / maxH) + '%"></i></span></button>');
        });
        $('#lista-hospedaje').html(tarjetas.join(''));
    }

    /* ---- Detalle ---- */
    function abrir(tipo, id, titulo) {
        ultimoFoco = document.activeElement;
        $('#modal-titulo').text(titulo || TITULOS[tipo] || 'Detalle');
        $('#modal-sub').text('Cargando…');
        mostrarModal();

        $.getJSON(URL_DATOS, { accion: 'detalle', tipo: tipo, id: id || 0, anio: estado.anio, alcance: estado.alcance })
            .done(function (r) {
                $('#modal-sub').text(num(r.filas.length) + (r.filas.length === 1 ? ' persona' : ' personas') + ' · conferencia ' + estado.anio);
                tabla(r.filas, titulo || TITULOS[tipo] || 'Detalle');
            })
            .fail(function (xhr) {
                $('#modal-sub').text((xhr.responseJSON && xhr.responseJSON.error) || 'No se pudo cargar la lista.');
                tabla([], '');
            });
    }

    function tabla(filas, nombreArchivo) {
        if (tablaDetalle) { tablaDetalle.destroy(); }
        var hayMisionero = filas.some(function (r) { return r.misionero; });
        var opciones = {
            data: filas,
            columns: [
                { data: 'persona', render: esc },
                { data: 'detalle', defaultContent: '', render: esc },
                { data: 'misionero', defaultContent: '', visible: hayMisionero, render: esc },
                { data: 'iglesia', defaultContent: '', render: esc },
                { data: 'telefono', defaultContent: '', render: esc }
            ],
            pageLength: 25,
            language: LENGUAJE,
            order: [[0, 'asc']]
        };
        if ($.fn.dataTable.Buttons) {
            opciones.dom = 'Bfrtip';
            opciones.buttons = [{ extend: 'excelHtml5', text: 'Descargar Excel', title: nombreArchivo, className: 'dash-btn' }];
        }
        tablaDetalle = $('#tabla-detalle').DataTable(opciones);
    }

    function mostrarModal() {
        $('#dash-modal').prop('hidden', false);
        $('.dash-modal-caja').trigger('focus');
        $('body').css('overflow', 'hidden');
    }
    function cerrarModal() {
        $('#dash-modal').prop('hidden', true);
        $('body').css('overflow', '');
        if (ultimoFoco && ultimoFoco.focus) { ultimoFoco.focus(); }
    }

    /* ---- Eventos ---- */
    $(function () {
        $('#f-anio').on('change', function () { estado.anio = parseInt(this.value, 10); cargar(); });
        $('#f-alcance').on('change', function () { estado.alcance = this.value; cargar(); });
        $('#f-recargar').on('click', cargar);

        $(document).on('click', '#dash [data-tipo]', function () {
            var $b = $(this);
            if ($b.prop('disabled') || $b.hasClass('completo')) { return; }
            abrir($b.data('tipo'), $b.data('id'), $b.data('titulo') ? 'Hospedaje: ' + $b.data('titulo') : null);
        });

        $('#modal-cerrar').on('click', cerrarModal);
        $('#dash-modal').on('mousedown', function (e) { if (e.target === this) { cerrarModal(); } });
        $(document).on('keydown', function (e) { if (e.key === 'Escape' && !$('#dash-modal').prop('hidden')) { cerrarModal(); } });

        cargar();
    });
})(window.jQuery);