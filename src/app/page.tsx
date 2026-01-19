import { CameraView } from '@/components/CameraView';
import { GesturePreview } from '@/components/GesturePreview';

export default function Home() {
  return (
    <div className="flex md:flex-row flex-col justify-center gap-6">
      <div className="md:w-160 max-w-160">
        <CameraView />
      </div>
      <div className="md:w-160 max-w-160 ">
        <GesturePreview />
      </div>
    </div>
  );
}
