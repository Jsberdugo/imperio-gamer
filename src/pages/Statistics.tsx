import { useNavigate } from "react-router-dom";
import { StatisticsView } from "@/features/statistics/StatisticsView";

export function Statistics() {
  const navigate = useNavigate();
  return <StatisticsView onBackToCatalog={() => navigate("/")} />;
}
