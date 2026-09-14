import { useParams } from "react-router-dom";
import SettingsPage from "./SettingsPage";

export default function SettingsPageWrapper() {
  const { id } = useParams();
  return <SettingsPage workspaceId={id} />;
}
