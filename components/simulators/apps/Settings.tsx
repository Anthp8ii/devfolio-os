import React from 'react';

export const WALLPAPERS = [
    { name: 'Ubuntu Default', url: 'https://storage.googleapis.com/anthp8portfolio/ubuntu-wallpaper.jpg' },
    { name: 'Windows Default', url: 'https://storage.googleapis.com/anthp8portfolio/windows-wallpaper.jpg' },
    { name: 'Kali Linux', url: 'https://storage.googleapis.com/anthp8portfolio/kali-linux-wallpaper.jpg' },
    { name: 'Abstract Blue', url: 'https://picsum.photos/seed/wallpaper1/1920/1080' },
    { name: 'Mountain Sunset', url: 'https://picsum.photos/seed/wallpaper2/1920/1080' },
];

interface SettingsAppProps {
  onSelectWallpaper: (url: string) => void;
  currentWallpaper: string;
}

const SettingsApp: React.FC<SettingsAppProps> = ({ onSelectWallpaper, currentWallpaper }) => {
  return (
    <div className="p-4 bg-slate-800/50 text-white h-full overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Appearance Settings</h2>
      <h3 className="text-lg font-semibold mb-2">Change Background</h3>
      <div className="grid grid-cols-2 gap-4">
        {WALLPAPERS.map((wallpaper) => (
          <button
            key={wallpaper.name}
            onClick={() => onSelectWallpaper(wallpaper.url)}
            className={`relative rounded-md overflow-hidden border-2 ${
              currentWallpaper === wallpaper.url ? 'border-blue-500' : 'border-transparent'
            } transition-all duration-200 transform hover:scale-105`}
          >
            <img src={wallpaper.url} alt={wallpaper.name} className="w-full h-24 object-cover" />
            <div className="absolute inset-0 bg-black/30 flex items-end p-2">
              <p className="text-xs font-semibold">{wallpaper.name}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SettingsApp;