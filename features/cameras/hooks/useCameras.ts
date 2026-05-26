import { useApp } from '@/context/AppContext';

/**
 * Domain hook — Cameras.
 */
export const useCameras = () => {
  const ctx = useApp();
  return {
    cameras: ctx.cameras,
    addCamera: ctx.addCamera,
    updateCamera: ctx.updateCamera,
    deleteCamera: ctx.deleteCamera,
    importCameras: ctx.importCameras,
  };
};
