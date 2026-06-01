let mapGLPromise = null;

export function loadMapGL() {
  if (window.mapgl) {
    return Promise.resolve(window.mapgl);
  }

  if (!mapGLPromise) {
    mapGLPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[data-mapgl="2gis"]');

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(window.mapgl), {
          once: true,
        });
        existingScript.addEventListener("error", reject, { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://mapgl.2gis.com/api/js/v1";
      script.async = true;
      script.defer = true;
      script.dataset.mapgl = "2gis";

      script.onload = () => {
        if (window.mapgl) {
          resolve(window.mapgl);
        } else {
          reject(new Error("MapGL загрузился, но window.mapgl не найден"));
        }
      };

      script.onerror = () => {
        reject(new Error("Не удалось загрузить MapGL 2ГИС"));
      };

      document.head.appendChild(script);
    });
  }

  return mapGLPromise;
}
