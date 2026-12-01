import NavigationShell from '../NavigationShell.jsx';

const links = [
  ['En Familia', '#inicio'],
  ['Transformaciones', '#transformacion'],
  ['Impacto', '#impacto'],
  ['Contacto', '#contacto'],
];

export default function NavbarResidencial() {
  return <NavigationShell links={links} residential />;
}
