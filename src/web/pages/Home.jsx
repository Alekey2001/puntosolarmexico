import ScrollReveal from '../components/ScrollReveal.jsx';
import Hero from '../components/Hero.jsx';
import CertificationsBanner from '../components/CertificationsBanner.jsx';
import LeadFormSection from '../components/LeadFormSection.jsx';
import EnergyEfficiency from '../components/EnergyEfficiency.jsx';
import ImpactStats from '../components/ImpactStats.jsx';
import SpecializedLines from '../components/SpecializedLines.jsx';
import ServicesOverview from '../components/ServicesOverview.jsx';
import FAQSection from '../components/FAQSection.jsx';
import Layout from '../components/Layout.jsx';
import NavbarPrincipal from '../components/NavbarPrincipal.jsx';
import Soluciones from '../components/Soluciones.jsx';
import SolarCycleSteps from '../components/SolarCycleSteps.jsx';

export default function Home() {
  return (
    <Layout navbar={<NavbarPrincipal />}>
      <Hero />
      <SolarCycleSteps />
      <ScrollReveal><CertificationsBanner /></ScrollReveal>
      <ScrollReveal><LeadFormSection /></ScrollReveal>
      <EnergyEfficiency />
      <ScrollReveal><ImpactStats /></ScrollReveal>
      <ScrollReveal><SpecializedLines /></ScrollReveal>
      <ServicesOverview />
      <ScrollReveal><Soluciones /></ScrollReveal>
      <ScrollReveal><FAQSection /></ScrollReveal>
    </Layout>
  );
}
