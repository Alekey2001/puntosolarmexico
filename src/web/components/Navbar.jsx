import NavigationShell from './NavigationShell.jsx';

// Navegación de las páginas auxiliares; cada vista comercial inyecta su propio menú.
const links = [['Inicio', '/']];

export default function Navbar() {
  return <NavigationShell links={links} />;
}
