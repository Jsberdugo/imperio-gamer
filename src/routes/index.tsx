import { createBrowserRouter } from "react-router-dom";
import { Home } from "../pages/Home";
import { Catalog } from "../pages/Catalog";
import { ProductDetail } from "../pages/ProductDetail";
import { Receipt } from "../pages/Receipt";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { Profile } from "../pages/Profile";
import { PurchaseHistory } from "../pages/PurchaseHistory";
import { BalanceHistory } from "../pages/BalanceHistory";
import { Recharge } from "../pages/Recharge";
import { RecargasDirectas } from "../pages/RecargasDirectas";
import { RecuperarClave } from "../pages/RecuperarClave";
import { Novedades } from "../pages/Novedades";
import { Statistics } from "../pages/Statistics";
import { Wholesale } from "../pages/Wholesale";
import { AuthCallback } from "../pages/AuthCallback";
import { Root } from "./Root";
import { RutaPrivada } from "./RutaPrivada";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "catalog", Component: Catalog },
      { path: "comprar/:slug", Component: ProductDetail },
      { path: "receipt", Component: Receipt },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      // La ruta la fija el backend: arma el enlace del correo como
      // `${FRONTEND_URL}/recuperar-clave?token=...`. No renombrarla.
      { path: "recuperar-clave", Component: RecuperarClave },
      // La fija el backend: Google vuelve a `<origen>/auth/callback?token=...`.
      { path: "auth/callback", Component: AuthCallback },
      { path: "novedades", Component: Novedades },
      { path: "mayorista", Component: Wholesale },
      // Pantallas de cliente: sin sesión van a /login?returnTo=...
      {
        Component: RutaPrivada,
        children: [
          { path: "profile", Component: Profile },
          { path: "history", Component: PurchaseHistory },
          { path: "balance", Component: BalanceHistory },
          { path: "estadisticas", Component: Statistics },
          { path: "recharge", Component: Recharge },
          { path: "recargas", Component: RecargasDirectas },
        ],
      },
    ],
  },
]);
