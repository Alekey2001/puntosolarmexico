import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import WhatsAppButton from './WhatsAppButton.jsx';
import SolarScrollOrbit from './SolarScrollOrbit.jsx';

export default function Layout({ children, navbar = <Navbar /> }) {

  return (
    <>
      {navbar}
      <main id="contenido" tabIndex={-1} className="font-sans text-primary">
        {children}
      </main>
      <SolarScrollOrbit />
      <Footer />
      <WhatsAppButton />
    </>
  );
}
