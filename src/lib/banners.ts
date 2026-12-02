import { publicClient, type ApiOk } from "./http";

export type BannerType = "IMAGE" | "TEXT";

export type Banner = {
  id: string;
  dispo: boolean;
  type: BannerType;

  titulo: string;
  descripcion: string;
  imagen?: string | null;

  productGroupId?: string | null;

  /** Enlace externo. Es texto libre del panel: quien lo abre debe validar http(s). */
  url?: string | null;

  /** Posición que fijó el panel (ascendente). Un backend viejo no la manda. */
  orden?: number | null;

  createdAt: string;
  updatedAt: string;
};

const norm = (s?: string | null) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

/**
 * Respeta el `orden` del panel: ascendente. Los que no lo traen conservan el orden en
 * que llegaron y quedan después de los que sí lo traen (el sort es estable).
 */
function ordenarPorOrden(banners: Banner[]): Banner[] {
  const clave = (b: Banner) =>
    typeof b.orden === "number" && Number.isFinite(b.orden)
      ? b.orden
      : Number.POSITIVE_INFINITY;

  return banners
    .map((banner, i) => ({ banner, i }))
    .sort((a, b) => {
      const ka = clave(a.banner);
      const kb = clave(b.banner);
      if (ka === kb) return a.i - b.i;
      return ka - kb;
    })
    .map((x) => x.banner);
}

async function getActiveBannersBase(): Promise<Banner[]> {
  const { data } = await publicClient.get<ApiOk<Banner[]>>("/banners/activos");
  const cuerpo = data as unknown as { data?: Banner[] } | Banner[];
  const raw = Array.isArray(cuerpo) ? cuerpo : cuerpo?.data;
  return ordenarPorOrden(Array.isArray(raw) ? raw : []);
}

// Para hero/carruseles de imagen
export async function getActiveImageBanners(): Promise<Banner[]> {
  const banners = await getActiveBannersBase();
  return banners.filter((b) => b.type === "IMAGE" && !!b.imagen);
}

// Para announcement bar
export async function getActiveTextBanners(): Promise<Banner[]> {
  const banners = await getActiveBannersBase();
  return banners.filter(
    (b) =>
      b.type === "TEXT" &&
      (norm(b.titulo).length > 0 || norm(b.descripcion).length > 0)
  );
}

// Si en alguna parte sigues usando el nombre viejo
export async function getActiveBanners(): Promise<Banner[]> {
  return getActiveImageBanners();
}
