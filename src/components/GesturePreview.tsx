'use client';

import { useAtomValue } from 'jotai';
import { gestureAtom } from '@/store/gestureAtom';

export const GesturePreview = () => {
  const gesture = useAtomValue(gestureAtom);

  // Объект, в котором ключ — имя жеста, а значение — путь к картинке
  const gestureToImage: Record<string, string> = {
    // Open_Palm: '/gestures/open-palm.png',
    // Closed_Fist: '/gestures/fist.png',
    Thumb_Up: '/gestures/thumb-up.png',
    Victory: '/gestures/victory.png',
    Thumb_Down: '/gestures/thumb-down.png',
    None: '/gestures/none.png',
    Pointing_Up: '/gestures/pointing-up.png',

    // добавляй сюда новые жесты
  };
  const imageSrc = gestureToImage[gesture];

  if (imageSrc) {
    return (
      <div className="w-48 h-48 bg-none flex items-center justify-center rounded overflow-hidden mx-auto">
        <img
          src={imageSrc}
          alt={gesture}
          className="w-full h-full object-contain "
        />
      </div>
    );
  }

  return (
    <div className="w-48 h-48 bg-none text-white flex items-center justify-center rounded  mx-auto">
      <img
        src="/gestures/none.png"
        alt={'/gestures/none.png'}
        className="w-full h-full object-contain"
      />
    </div>
  );
};
