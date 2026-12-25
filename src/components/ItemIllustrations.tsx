import React, { useState } from 'react';
import type { TrueFalseQuestion } from '../types/game';

export const ROUND1_3D_IMAGE_MAP: Record<string, string> = {
  hw_keyboard: '/src/assets/images/3d/hw_keyboard.png',
  hw_mouse: '/src/assets/images/3d/hw_mouse.png',
  hw_monitor: '/src/assets/images/3d/hw_monitor.png',
  hw_case: '/src/assets/images/3d/hw_case.png',
  hw_drive: '/src/assets/images/3d/hw_drive.png',
  hw_printer: '/src/assets/images/3d/hw_printer.png',
  hw_speaker: '/src/assets/images/3d/hw_speaker.png',
  hw_lens: '/src/assets/images/3d/hw_lens.png',
  sw_game: '/src/assets/images/3d/sw_game.png',
  sw_slides: '/src/assets/images/3d/sw_slides.png',
  sw_typing: '/src/assets/images/3d/sw_typing.png',
  sw_video: '/src/assets/images/3d/sw_video.png',
  sw_camera_app: '/src/assets/images/3d/sw_camera_app.png',
  sw_dictionary: '/src/assets/images/3d/sw_dictionary.png',
  sw_clock_app: '/src/assets/images/3d/sw_clock_app.png',
};

export const ROUND2_MASCOT_3D = '/src/assets/images/3d/r2_connect_mascot.png';

export const ROUND3_3D_SCENE_MAP: Record<TrueFalseQuestion['sceneKey'], string> = {
  water_keyboard: '/src/assets/images/3d/scene_water_keyboard.jpg',
  hold_power: '/src/assets/images/3d/scene_hold_power.jpg',
  shutdown_menu: '/src/assets/images/3d/scene_shutdown_menu.jpg',
  wet_cloth: '/src/assets/images/3d/scene_wet_cloth.jpg',
  install_unknown: '/src/assets/images/3d/scene_install_unknown.jpg',
  dry_place: '/src/assets/images/3d/scene_dry_place.jpg',
};

/**
 * Glossy Pixar-style 3D cartoon artwork for all 15 Round 1 items
 */
export const ItemIllustration: React.FC<{
  itemId: string;
  className?: string;
  alt?: string;
}> = ({ itemId, className = 'w-full h-full', alt = '' }) => {
  const [failed, setFailed] = useState(false);
  const src = ROUND1_3D_IMAGE_MAP[itemId];

  if (!src || failed) {
    return (
      <div
        className={`rounded-xl bg-gradient-to-br from-sky-200 to-sky-400 flex items-center justify-center text-white font-display font-extrabold text-sm ${className}`}
        aria-hidden="true"
      >
        PC
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      draggable={false}
      className={`object-contain select-none pointer-events-none drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)] ${className}`}
    />
  );
};

/**
 * Vivid Pixar-style 3D cartoon scene illustrations for Round 3 (Tay đua văn minh)
 */
export const ScenarioIllustration: React.FC<{
  sceneKey: TrueFalseQuestion['sceneKey'];
  className?: string;
  alt?: string;
}> = ({ sceneKey, className = 'w-full h-full', alt = 'Minh họa tình huống sử dụng máy tính' }) => {
  const [failed, setFailed] = useState(false);
  const src = ROUND3_3D_SCENE_MAP[sceneKey];

  if (!src || failed) {
    return (
      <div
        className={`rounded-2xl bg-gradient-to-br from-emerald-100 to-sky-200 flex items-center justify-center text-sky-900 font-bold text-sm p-4 text-center ${className}`}
      >
        {alt}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      draggable={false}
      className={`object-cover select-none ${className}`}
    />
  );
};
