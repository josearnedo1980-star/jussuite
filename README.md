# JUS Suite — Ecosistema Jurídico Digital

Plataforma web estática modular diseñada para asistir en la gestión de planillas fiscales, seguimiento procesal y capacitación operativa en el ámbito del **Poder Judicial de Tucumán**.

## Módulos Integrados

- **JUS Suite (Hub Central):** Portal unificado de acceso y sistema de diseño compartido (`design-system/tokens.css`, `jus-ui.css`, `hub.css`).
- **JusFiscal:** Liquidador automatizado de planillas fiscales, tasas de justicia y decretos listos para incorporar al Sistema de Administración de Expedientes (SAE), con módulos específicos para *Cobros y Apremios*, *Documentos y Locaciones* y *Fuero del Trabajo*, además de biblioteca normativa y casos testigo.
- **JusProcesal:** Asistente conceptual y simulador de despacho para análisis de escritos, proyección de proveídos y relevamiento operativo por fuero.
- **JusTutor:** Plataforma de capacitación interna y micro-cápsulas audiovisuales sobre uso del SAE, productividad de oficina, estructura del Poder Judicial y atención accesible (LSA).

## Arquitectura Técnica

- **100% Web Estática (HTML5, CSS3, JavaScript Vanilla):** Funciona directamente en el navegador sin requerir instalación local ni acceso o modificación sobre las bases de datos del SAE.
- **Sistema de Diseño Unificado:** Control centralizado de paleta, tipografía y componentes *glassmorphism* mediante variables CSS en `design-system/tokens.css`.
- **Rutas Relativas:** Compatible tanto con ejecución local como con despliegue en GitHub Pages o servidores internos.

## Autoría y Propiedad Intelectual

- **Autor:** José Manuel Arnedo — OGA de Cobros y Apremios, Poder Judicial de Tucumán.
- **Registro Oficial:** Módulo *JUSFISCAL* inscripto en la Dirección Nacional del Derecho de Autor (DNDA) bajo Legajo N° `RL-2026-112495759-APN-DNDA#MJ` (Ley N° 11.723).