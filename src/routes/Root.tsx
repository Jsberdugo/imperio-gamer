import { Layout } from "../components/layout/Layout";
import { SesionProvider } from "../context/SesionProvider";

export function Root() {
  return (
    <SesionProvider>
      <Layout />
    </SesionProvider>
  );
}
