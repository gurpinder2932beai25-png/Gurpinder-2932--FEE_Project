import { memo } from "react";
import DesktopIcon from "./DesktopIcon.jsx";

function Desktop({ appList, onOpenApp }) {
  return (
    <nav className="desktop__icons" aria-label="Applications">
      {appList.map((app) => (
        <DesktopIcon key={app.id} app={app} onOpen={onOpenApp} />
      ))}
    </nav>
  );
}

export default memo(Desktop);
