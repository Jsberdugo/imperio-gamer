import { RouterProvider } from "react-router-dom";
import { router } from "./routes/index";
import MaintenanceGate from "./components/MaintenanceGate";

export default function App() {
  return (
    <MaintenanceGate>
      <RouterProvider router={router} />
    </MaintenanceGate>
  );
}
