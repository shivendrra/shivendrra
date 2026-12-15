import React, { useEffect } from 'react';
import Lander from '../components/Lander';
import SwitchSection from '../components/SwitchSection';
import PageDirectory from '../components/PageDirectory';
import Footer from '../components/Footer';

const HomePage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Lander />
      <SwitchSection />
      <PageDirectory />
      <Footer />
    </>
  );
};

export default HomePage;