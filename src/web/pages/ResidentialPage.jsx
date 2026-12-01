import Layout from '../components/Layout.jsx';
import ResidentialNavbar from '../components/residential/ResidentialNavbar.jsx';
import ResidentialHero from '../components/residential/ResidentialHero.jsx';
import { ResidentialTransformations, ResidentialEngineering } from '../components/residential/ResidentialTransformations.jsx';
import ResidentialImpact from '../components/residential/ResidentialImpact.jsx';
import ResidentialTestimonials from '../components/residential/ResidentialTestimonials.jsx';
import ResidentialContact from '../components/residential/ResidentialContact.jsx';
import useResidentialReveal from '../hooks/useResidentialReveal.js';

export default function ResidentialPage() {
  const revealRef = useResidentialReveal();
  return <Layout navbar={<ResidentialNavbar />}><div ref={revealRef} className="residential-page"><ResidentialHero /><ResidentialTransformations /><ResidentialEngineering /><ResidentialImpact /><ResidentialTestimonials /><ResidentialContact /></div></Layout>;
}
