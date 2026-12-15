import React from 'react';
import Videos from './Videos';

const SwitchSection: React.FC = () => {
  return (
    <section className="py-20 px-6 md:px-8">
      <div className="max-w-5xl mx-auto">
        <Videos />
      </div>
    </section>
  );
};

export default SwitchSection;
