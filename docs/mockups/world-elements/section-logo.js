// Section: the logo, the smiling head of the robot, at several sizes, and the icon of a browser tab.

// The logo, and the icon of the tab, the robot seen from above: the file of the application.
const logoFile = () => element("logo");
const tabIconFile = () => "../../web/static/favicon.svg";

const LOGO_GROUNDS = [["On a light page", "#f4f6f8", "#222935"], ["On a dark page", "#1b1d20", "#e9ecef"]];

SECTIONS.push(["Logo", () => `
  <p>The head of the robot with happy eyes and a smile, alone: simple, and no taller than itself, so that the name stays on the line of the text beside it (decided in step 3a). Shown 96, 48, 32 and 16 px high.</p>
  <p>The icon of a browser tab is the robot as it stands on the map, its eyes toward the top, drawn a second time for 16 pixels, where the outline of the drawing of the map is half a pixel wide: each edge on a pixel, the outline one pixel wide (decided on 2026-12-23). Shown last, 32 and 16 px high.</p>
  <div class="page-row">${LOGO_GROUNDS.map(([title, ground]) => `
    <div class="page-slot"><span>${title}</span>
      <div style="background:${ground};padding:20px;border-radius:8px">
        <div class="page-row" style="gap:16px;align-items:flex-end">${[96, 48, 32, 16].map(size => `<img src="${logoFile()}" height="${size}" alt="">`).join("")}${[32, 16].map(size => `<img src="${tabIconFile()}" height="${size}" alt="" style="margin-left:${size === 32 ? 24 : 0}px">`).join("")}</div>
      </div></div>`).join("")}
  </div>`]);
