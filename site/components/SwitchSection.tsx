import React from 'react';
import Videos from './Videos';

const SwitchSection: React.FC = () => {
  return (
    <section className="py-20 px-6 md:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h2 className="text-3xl sm:text-4xl font-normal italic text-zinc-800">
            cool videos
          </h2>
        </div>
        <Videos />
      </div>
    </section>
  );
};

export default SwitchSection;
