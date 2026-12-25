/* ==========================================================================
   Neurodinamia y Movilización Neural — Lógica principal (JavaScript vanilla)
   Sin frameworks ni dependencias externas. Compatible con hosting estático.
   ========================================================================== */

'use strict';

(function () {
  /* ------------------------------------------------------------------------
     Utilidades generales
     ------------------------------------------------------------------------ */

  /**
   * Crea un elemento HTML con atributos y contenido seguro (sin innerHTML).
   */
  function crearElemento(etiqueta, opciones) {
    var el = document.createElement(etiqueta);
    if (!opciones) return el;

    if (opciones.className) el.className = opciones.className;
    if (opciones.text !== undefined) el.textContent = opciones.text;

    if (opciones.attrs) {
      Object.keys(opciones.attrs).forEach(function (clave) {
        if (opciones.attrs[clave] !== undefined && opciones.attrs[clave] !== null) {
          el.setAttribute(clave, opciones.attrs[clave]);
        }
      });
    }

    return el;
  }

  /**
   * Actualiza el año actual en el pie de página.
   */
  function inicializarAnioFooter() {
    var anio = new Date().getFullYear();
    var nodos = document.querySelectorAll('[data-anio-actual]');
    nodos.forEach(function (nodo) {
      nodo.textContent = String(anio);
    });
  }

  /* ------------------------------------------------------------------------
     Menú de navegación móvil accesible
     ------------------------------------------------------------------------ */
  function inicializarMenuMovil() {
    var boton = document.querySelector('[data-menu-toggle]');
    var nav = document.getElementById('nav-principal');
    if (!boton || !nav) return;

    function cerrarMenu() {
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir menú de navegación');
      nav.classList.remove('abierto');
    }

    boton.addEventListener('click', function () {
      var abierto = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', String(!abierto));
      boton.setAttribute('aria-label', abierto ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
      nav.classList.toggle('abierto', !abierto);
    });

    // Cerrar al hacer clic en un enlace
    nav.querySelectorAll('a').forEach(function (enlace) {
      enlace.addEventListener('click', cerrarMenu);
    });

    // Cerrar con tecla Escape
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && nav.classList.contains('abierto')) {
        cerrarMenu();
        boton.focus();
      }
    });

    // Restablecer al pasar a escritorio
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && nav.classList.contains('abierto')) {
        cerrarMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Selector de idioma (estructura preparada para ES | PT | EN)
     ------------------------------------------------------------------------ */
  function inicializarSelectorIdioma() {
    var botones = document.querySelectorAll('[data-lang]');
    if (!botones.length) return;

    var aviso = crearElemento('div', {
      className: 'idioma-aviso',
      attrs: {
        role: 'status',
        'aria-live': 'polite',
        hidden: ''
      }
    });
    document.body.appendChild(aviso);

    var temporizador = null;
    var nombres = {
      es: 'Español',
      pt: 'Português',
      en: 'English'
    };

    function mostrarAviso(mensaje) {
      aviso.textContent = mensaje;
      aviso.removeAttribute('hidden');
      if (temporizador) window.clearTimeout(temporizador);
      temporizador = window.setTimeout(function () {
        aviso.setAttribute('hidden', '');
      }, 3600);
    }

    botones.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        if (lang === 'es') {
          mostrarAviso('Estás visualizando el sitio en español.');
          return;
        }
        mostrarAviso(
          'Versión en ' + (nombres[lang] || lang.toUpperCase()) +
          ' en preparación. Actualmente todo el contenido está disponible en español.'
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     Acordeón FAQ accesible en curso.html
     ------------------------------------------------------------------------ */
  function inicializarAcordeon() {
    var botones = document.querySelectorAll('.acordeon__boton');
    if (!botones.length) return;

    botones.forEach(function (boton) {
      boton.addEventListener('click', function () {
        var idPanel = boton.getAttribute('aria-controls');
        var panel = document.getElementById(idPanel);
        if (!panel) return;

        var expandido = boton.getAttribute('aria-expanded') === 'true';
        boton.setAttribute('aria-expanded', String(!expandido));

        if (expandido) {
          panel.setAttribute('hidden', '');
        } else {
          panel.removeAttribute('hidden');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Formulario de lista de espera (curso.html) — validación local
     ------------------------------------------------------------------------ */
  function inicializarFormularioListaEspera() {
    var form = document.getElementById('form-lista-espera');
    if (!form) return;

    var estadoEl = document.getElementById('estado-lista-espera');

    form.addEventListener('submit', function (evento) {
      evento.preventDefault();

      var inputNombre = form.querySelector('#nombre');
      var inputCorreo = form.querySelector('#correo');
      var errorNombre = form.querySelector('#error-nombre');
      var errorCorreo = form.querySelector('#error-correo');

      var valido = true;
      var nombre = inputNombre.value.trim();
      var correo = inputCorreo.value.trim();

      if (errorNombre) errorNombre.textContent = '';
      if (errorCorreo) errorCorreo.textContent = '';
      inputNombre.removeAttribute('aria-invalid');
      inputCorreo.removeAttribute('aria-invalid');

      if (nombre.length < 2) {
        valido = false;
        if (errorNombre) errorNombre.textContent = 'Ingresa tu nombre y apellido.';
        inputNombre.setAttribute('aria-invalid', 'true');
      }

      var patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!patronCorreo.test(correo)) {
        valido = false;
        if (errorCorreo) errorCorreo.textContent = 'Ingresa un correo electrónico válido.';
        inputCorreo.setAttribute('aria-invalid', 'true');
      }

      if (!valido) {
        if (estadoEl) estadoEl.innerHTML = '';
        var primerInvalido = form.querySelector('[aria-invalid="true"]');
        if (primerInvalido) primerInvalido.focus();
        return;
      }

      if (estadoEl) {
        estadoEl.innerHTML = '';
        var ok = crearElemento('div', {
          className: 'aviso aviso--success',
          attrs: { role: 'status' }
        });
        var cuerpo = document.createElement('div');
        cuerpo.appendChild(crearElemento('p', {
          className: 'aviso__titulo',
          text: 'Interés registrado en modo demostración'
        }));
        cuerpo.appendChild(crearElemento('p', {
          text: 'Gracias, ' + nombre + '. Validamos tu correo (' + correo + '), pero este sitio estático aún no envía datos a un servidor externo. Puedes conectar este formulario más adelante a Netlify Forms, Formspree o tu plataforma de correo.'
        }));
        ok.appendChild(cuerpo);
        estadoEl.appendChild(ok);
      }

      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Inicialización al cargar el DOM
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    inicializarAnioFooter();
    inicializarMenuMovil();
    inicializarSelectorIdioma();
    inicializarAcordeon();
    inicializarFormularioListaEspera();
  });
})();
