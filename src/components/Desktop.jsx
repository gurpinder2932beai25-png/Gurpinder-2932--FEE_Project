<<<<<<< HEAD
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
=======
export default function Desktop({ appList, onOpenApp }) {
  return (
    <div className="desktop__icons">
      {appList.map((app) => (
        <button
          key={app.id}
          type="button"
          className="desktop__icon"
          onDoubleClick={() => onOpenApp(app.id)}
        >
          <span className="desktop__icon-emoji" aria-hidden="true">
            {app.icon}
          </span>
          <span className="desktop__icon-label">{app.name}</span>
        </button>
      ))}
    </div>
  );
}
>>>>>>> Nebula-OS/main
