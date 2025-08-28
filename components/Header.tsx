import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 px-4 sm:px-6 lg:px-8 text-center border-b border-gray-700">
      <h1 className="text-4xl font-extrabold text-white tracking-tight">
        Ambursa<span className="text-cyan-400">LogoHub</span>
      </h1>
      <p className="mt-2 text-lg text-gray-400">
        Generate production-ready logos in seconds.
      </p>
    </header>
  );
};

export default Header;