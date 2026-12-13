import { AppProviders } from "./app.context";
import { AppRoutes } from "./app.routes";

export default function App() {
  return (
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  );
}
