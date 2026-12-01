import NavigationShell from './NavigationShell.jsx';

const links = [
  ['Calcular', '#cotizacion'],
  ['Energía Solar', '#soluciones'],
  ['Contacto', '#cotizador'],
  ['Preguntas y Respuestas', '#preguntas-frecuentes'],
];

export default function NavbarPrincipal() {
  return <NavigationShell links={links} logoHref="#inicio" />;
}
