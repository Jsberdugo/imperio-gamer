// src/hooks/useBanners.ts
//
// Los banners de imagen activos del carrusel del home, en el orden del panel.
//
// Silencioso a propósito: el carrusel es un extra. Si la petición falla, o no hay
// banners, la lista queda vacía y el carrusel no se monta.
import { useEffect, useState } from "react";

import { getActiveImageBanners, type Banner } from "../lib/banners";

export function useBanners(): Banner[] {
  const [banners, setBanners] = useState<Banner[]>([]);

  useEffect(() => {
    let vivo = true;
    getActiveImageBanners()
      .then((b) => {
        if (vivo) setBanners(b);
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  return banners;
}
