
import React from 'react';
import WindowsSimulator from '../components/simulators/WindowsSimulator';

const WindowsPage: React.FC = () => {
  return (
    <div className="w-full h-screen bg-black">
      <WindowsSimulator />
    </div>
  );
};

export default WindowsPage;
