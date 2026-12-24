import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Serve only the isolated development renderer. No real profile, Hub, or Firebase.
const modules = new Map();
for (const path of ["services/seasonPreview", "services/popupUIService", "services/facilitatorService", "utils/popupSeason", "utils/arcadeSeason"]) {
  modules.set("/" + path, stripTypeScriptTypes(readFileSync(path + ".ts","utf8"), {mode:"transform"}));
}
const html = readFileSync("entrypoints/popup/index.html", "utf8").split("<body>")[1].split("</body>")[0].replace(/<script[^>]*><\/script>/g,"");

/** Exercise the real popup DOM and renderer with a minimal browser localization adapter. */
async function checkSeasonTimeline() {
  globalThis.browser = {i18n: {getMessage: () => ""}};
  const { mountSeasonPreview } = await import("/services/seasonPreview");
  await mountSeasonPreview();
  const panel = document.getElementById("popup-arcade-season-panel");
  const history = document.querySelector("#arcade-dev-season-preview input");
  for (const [scenario, points, hidden] of [
    ["2026","120",true],["gap-2026","120",true],["2027-s1","31",false],
    ["gap-2027-s1","31",false],["2027-s2","0",false],["offline","—",true],["2027-s1","31",false],
  ]) {
    document.querySelector('[data-scenario="' + scenario + '"]').click();
    while (history.disabled) await new Promise(resolve => setTimeout(resolve,10));
    if (document.getElementById("arcade-points").textContent.trim() !== points || panel.hidden !== hidden) {
      throw new Error("Wrong score or history visibility for " + scenario);
    }
  }
  history.click();
  while (history.disabled) await new Promise(resolve => setTimeout(resolve,10));
  if (!panel.hidden || document.getElementById("arcade-facilitator-points")) throw new Error("Unexpected history or live bonus");
}

for (const browserName of ["google-chrome", "firefox"]) {
  const result = Promise.withResolvers();
  const server = createServer((request,response) => {
    const path = request.url;
    if (path === "/") {
      response.setHeader("Content-Type","text/html; charset=utf-8");
      response.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; img-src data:; style-src 'unsafe-inline'");
      response.end('<!doctype html><body>' + html + '<script type="module">(' + checkSeasonTimeline.toString() + ')().then(() => fetch("/pass")).catch(error => fetch("/fail",{method:"POST",body:String(error)}))</script></body>');
    } else if (modules.has(path)) {
      response.setHeader("Content-Type","text/javascript; charset=utf-8");
      response.end(modules.get(path));
    } else {
      if (path === "/pass") result.resolve();
      if (path === "/fail") request.on("data", chunk => result.reject(new Error(chunk.toString())));
      response.writeHead(204).end();
    }
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  const profile = mkdtempSync(join(tmpdir(),"arcade-preview-"));
  const args = browserName === "firefox" ? ["-headless","-no-remote","-profile",profile] : ["--headless","--disable-background-networking","--user-data-dir=" + profile];
  const child = spawn(browserName,[...args,"http://127.0.0.1:" + server.address().port + "/"],{stdio:"ignore"});
  child.on("error",result.reject);
  child.on("exit",code => result.reject(new Error(browserName + " exited: " + code)));
  const timeout = setTimeout(() => result.reject(new Error(browserName + " timed out")),30000);
  try {
    await result.promise;
    console.log(browserName + " passed season transitions and recovery");
  } finally {
    clearTimeout(timeout);
    child.kill();
    server.close();
    server.closeAllConnections();
  }
}
